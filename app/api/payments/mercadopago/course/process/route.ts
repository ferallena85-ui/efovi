import { adminCms } from "../../../../../lib/supabase-cms";
import { authenticatedStudent } from "../../../../../lib/student-auth";
import { mercadoPagoPayerEmail, reconcileMercadoPagoOrder } from "../../../../../lib/mercadopago";
import { createHash } from "node:crypto";

type BrickData = { token?: string; payment_method_id?: string; installments?: number; payer?: { email?: string; identification?: { type?: string; number?: string } } };
type ProcessInput = { paymentId?: string; paymentType?: string; formData?: BrickData };

type MercadoPagoError = Error & {
  status?: unknown;
  error?: unknown;
  causes?: unknown;
  cause?: unknown;
  request_id?: unknown;
  requestId?: unknown;
  responseBody?: unknown;
  responseHeaders?: Record<string, string | null>;
};

function credentialState(value: string | undefined) {
  return value?.trim() && value !== "[SENSITIVE]" ? "configured" : "missing";
}

function safeCauses(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 10).map((item) => {
    if (!item || typeof item !== "object") return { message: String(item) };
    const cause = item as Record<string, unknown>;
    return {
      code: typeof cause.code === "string" ? cause.code : undefined,
      message: typeof cause.message === "string" ? cause.message : undefined,
      description: typeof cause.description === "string" ? cause.description : undefined,
    };
  });
}

function paymentAttemptIdempotencyKey(paymentId: string, paymentToken: string | undefined) {
  if (!paymentToken) return paymentId;
  const hash = createHash("sha256").update(`${paymentId}:${paymentToken}`).digest("hex").slice(0, 32).split("");
  hash[12] = "5";
  hash[16] = ((Number.parseInt(hash[16], 16) & 0x3) | 0x8).toString(16);
  const value = hash.join("");
  return `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`;
}

function sanitizeProviderValue(value: unknown, depth = 0): unknown {
  if (depth > 8) return "[MAX_DEPTH]";
  if (Array.isArray(value)) return value.slice(0, 25).map((item) => sanitizeProviderValue(item, depth + 1));
  if (!value || typeof value !== "object") return typeof value === "string" ? value.slice(0, 2000) : value;
  return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, item]) => [
    key,
    /authorization|access.?token|public.?key|card|token|secret|email|identification|document/i.test(key)
      ? "[REDACTED]"
      : sanitizeProviderValue(item, depth + 1),
  ]));
}

async function createMercadoPagoOrder(body: Record<string, unknown>, idempotencyKey: string) {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken || accessToken === "[SENSITIVE]") throw new Error("Falta configurar MERCADOPAGO_ACCESS_TOKEN.");
  const response = await fetch("https://api.mercadopago.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  const rawBody = await response.text();
  let parsedBody: unknown = {};
  try {
    parsedBody = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    parsedBody = { raw: rawBody.slice(0, 4000) };
  }
  if (!response.ok) {
    const providerBody = parsedBody && typeof parsedBody === "object" ? parsedBody as Record<string, unknown> : {};
    const error = new Error(
      typeof providerBody.message === "string" ? providerBody.message
        : typeof providerBody.error === "string" ? providerBody.error
          : `Mercado Pago respondió HTTP ${response.status}.`,
    ) as MercadoPagoError;
    error.status = response.status;
    error.error = typeof providerBody.error === "string" ? providerBody.error : null;
    error.causes = providerBody.causes ?? providerBody.cause ?? null;
    error.requestId = response.headers.get("x-request-id") ?? response.headers.get("x-correlation-id");
    error.responseBody = sanitizeProviderValue(parsedBody);
    error.responseHeaders = {
      "content-type": response.headers.get("content-type"),
      date: response.headers.get("date"),
      "retry-after": response.headers.get("retry-after"),
      "x-request-id": response.headers.get("x-request-id"),
      "x-correlation-id": response.headers.get("x-correlation-id"),
    };
    throw error;
  }
  return parsedBody;
}

export async function POST(request: Request) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ error: "Sesión inválida." }, { status: 401 });
  const input = await request.json().catch(() => ({})) as ProcessInput;
  if (!input.paymentId || !input.formData?.payment_method_id || !input.formData.payer?.email) return Response.json({ error: "Datos de pago incompletos." }, { status: 400 });
  const db = adminCms();
  const local = await db.from("payments").select("id,user_id,course_id,amount,currency,status,external_reference,provider_payment_id").eq("id", input.paymentId).eq("user_id", user.id).eq("provider", "mercadopago").maybeSingle();
  if (local.error || !local.data) return Response.json({ error: "Pago no encontrado." }, { status: 404 });
  if (local.data.provider_payment_id) return Response.json({ error: "Este intento de pago ya fue procesado." }, { status: 409 });
  if (local.data.status !== "pending") return Response.json({ paymentId: local.data.id, status: local.data.status });
  const course = await db.from("cms_courses").select("slug,title,status,visible,currency,price_amount,price_usd,discount_percent").eq("id", local.data.course_id).maybeSingle();
  if (!course.data || course.data.status !== "published" || !course.data.visible) return Response.json({ error: "El curso ya no está disponible." }, { status: 409 });
  const currentBase = Number(course.data.price_amount ?? course.data.price_usd ?? 0);
  const currentAmount = Math.round((currentBase * (1 - Number(course.data.discount_percent ?? 0) / 100) + Number.EPSILON) * 100) / 100;
  if (currentAmount !== Number(local.data.amount) || String(course.data.currency || "ARS").toUpperCase() !== local.data.currency) return Response.json({ error: "El precio del curso cambió. Iniciá nuevamente la compra." }, { status: 409 });
  const idempotencyKey = paymentAttemptIdempotencyKey(local.data.id, input.formData.token);
  try {
    const amount = Number(local.data.amount).toFixed(2);
    const orderBody = {
        type: "online", processing_mode: "automatic", capture_mode: "automatic",
        total_amount: amount, currency: local.data.currency,
        payer: { email: mercadoPagoPayerEmail(user.email ?? input.formData.payer.email), identification: input.formData.payer.identification },
        description: `EFOVI · ${course.data.title}`, external_reference: local.data.external_reference,
        transactions: { payments: [{ amount, payment_method: {
          id: input.formData.payment_method_id,
          type: input.paymentType,
          token: input.formData.token,
          installments: Number(input.formData.installments ?? 1),
        } }] },
        config: { online: { callback_url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://efovi.vercel.app"}/api/mercadopago/webhook` } },
      };
    const order = await createMercadoPagoOrder(orderBody, idempotencyKey) as Parameters<typeof reconcileMercadoPagoOrder>[0];
    const reconciled = await reconcileMercadoPagoOrder(order);
    return Response.json({ paymentId: reconciled.id, status: reconciled.status, destination: `/cursos/${course.data.slug}/aula` });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "Mercado Pago no pudo procesar la operación.";
    const remote = cause as MercadoPagoError;
    const status = typeof remote?.status === "number" ? remote.status : null;
    const code = typeof remote?.error === "string" ? remote.error : null;
    const causes = safeCauses(remote?.causes ?? remote?.cause);
    const requestId =
      typeof remote?.request_id === "string" ? remote.request_id
        : typeof remote?.requestId === "string" ? remote.requestId
          : null;
    const diagnostic = {
      stage: "orders_create",
      endpoint: "POST /v1/orders",
      status,
      code,
      message,
      causes,
      requestId,
      responseBody: sanitizeProviderValue(remote?.responseBody ?? null),
      responseHeaders: remote?.responseHeaders ?? null,
      publicKeyState: credentialState(process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY),
      accessTokenState: credentialState(process.env.MERCADOPAGO_ACCESS_TOKEN),
      courseId: local.data.course_id,
      amount: Number(local.data.amount),
      currency: local.data.currency,
      paymentMethod: input.formData.payment_method_id,
      paymentType: input.paymentType ?? null,
      hasPaymentToken: Boolean(input.formData.token),
      installments: Number(input.formData.installments ?? 1),
      idempotencyKey,
    };
    console.error("[mercadopago:orders:create]", diagnostic);
    await db.from("payments").update({
      status_detail: JSON.stringify(diagnostic).slice(0, 4000),
      updated_at: new Date().toISOString(),
    }).eq("id", local.data.id);
    return Response.json({ error: message, provider: { status, code, causes, requestId } }, { status: 502 });
  }
}
