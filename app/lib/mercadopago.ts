import "server-only";
import { MercadoPagoConfig, Order, WebhookSignatureValidator } from "mercadopago";
import { adminCms } from "./supabase-cms";

export type InternalPaymentStatus = "pending" | "approved" | "rejected" | "cancelled" | "refunded";

function required(name: "MERCADOPAGO_ACCESS_TOKEN" | "MERCADOPAGO_WEBHOOK_SECRET") {
  const value = process.env[name];
  if (!value || value === "[SENSITIVE]") throw new Error(`Falta configurar ${name}.`);
  return value;
}

export function mercadoPagoOrders() {
  return new Order(new MercadoPagoConfig({ accessToken: required("MERCADOPAGO_ACCESS_TOKEN"), options: { timeout: 10000 } }));
}

export function isMercadoPagoTestMode() {
  const publicKey = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY ?? "";
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN ?? "";
  return publicKey.toUpperCase().startsWith("TEST") || accessToken.toUpperCase().startsWith("TEST");
}

export function mercadoPagoPayerEmail(realEmail: string | undefined) {
  return isMercadoPagoTestMode() ? "test@testuser.com" : realEmail;
}

export function validateMercadoPagoOrderWebhook(request: Request, dataId: string) {
  WebhookSignatureValidator.validate({
    xSignature: request.headers.get("x-signature"),
    xRequestId: request.headers.get("x-request-id"),
    // Mercado Pago exige normalizar el identificador al validar webhooks de Orders.
    dataId: dataId.toLowerCase(),
    secret: required("MERCADOPAGO_WEBHOOK_SECRET"),
    toleranceSeconds: 300,
  });
}

type MercadoPagoOrder = Awaited<ReturnType<Order["get"]>>;

function mapOrderStatus(order: MercadoPagoOrder): InternalPaymentStatus {
  const status = String(order.status ?? "").toLowerCase();
  const detail = String(order.status_detail ?? "").toLowerCase();
  const payment = order.transactions?.payments?.[0];
  const paymentStatus = String(payment?.status ?? "").toLowerCase();
  if (status === "refunded" || paymentStatus === "refunded" || Number(payment?.refunded_amount ?? 0) > 0) return "refunded";
  if (status === "cancelled" || status === "expired") return "cancelled";
  if (status === "processed" && detail === "accredited") return "approved";
  if (status === "failed" || status === "rejected" || paymentStatus === "rejected") return "rejected";
  return "pending";
}

export async function reconcileMercadoPagoOrder(order: MercadoPagoOrder) {
  const orderId = order.id ?? "";
  const externalReference = order.external_reference ?? "";
  if (!orderId || !externalReference) throw new Error("Order de Mercado Pago sin identificadores de conciliación.");
  const db = adminCms();
  const local = await db.from("payments").select("id,user_id,course_id,amount,currency,status,provider_payment_id,metadata").eq("external_reference", externalReference).eq("provider", "mercadopago").maybeSingle();
  if (local.error || !local.data) throw new Error("La order recibida no pertenece a EFOVI.");
  const remoteAmount = Number(order.total_amount ?? 0);
  const remoteCurrency = order.currency ?? "";
  if (Math.abs(Number(local.data.amount) - remoteAmount) > 0.001 || local.data.currency !== remoteCurrency) throw new Error("El importe o la moneda de la order no coinciden.");
  if (local.data.provider_payment_id && local.data.provider_payment_id !== orderId) throw new Error("Referencia de order inconsistente.");
  const transaction = order.transactions?.payments?.[0];
  const transactionId = transaction?.id ?? null;
  const status = mapOrderStatus(order);
  const now = new Date().toISOString();
  const metadata = typeof local.data.metadata === "object" && local.data.metadata ? local.data.metadata : {};
  const update = await db.from("payments").update({
    // La columna conserva el ID del recurso principal del proveedor: la Order.
    provider_payment_id: orderId,
    payment_method: transaction?.payment_method?.id ?? null,
    status,
    status_detail: [order.status, order.status_detail, transaction?.status, transaction?.status_detail].filter(Boolean).join(" · ") || null,
    approved_at: status === "approved" ? (order.last_updated_date ?? now) : null,
    updated_at: now,
    metadata: {
      ...metadata,
      mercadopago_order_id: orderId,
      mercadopago_payment_id: transactionId,
      mercadopago_order_status: order.status ?? null,
      mercadopago_order_status_detail: order.status_detail ?? null,
      mercadopago_payment_status: transaction?.status ?? null,
      mercadopago_payment_status_detail: transaction?.status_detail ?? null,
    },
  }).eq("id", local.data.id);
  if (update.error) throw update.error;
  if (status === "approved" && local.data.course_id && local.data.user_id) {
    const enrollment = await db.from("student_course_enrollments").upsert({
      user_id: local.data.user_id, course_id: local.data.course_id, status: "active", source: "purchase",
      payment_id: local.data.id, enrolled_at: now,
    }, { onConflict: "user_id,course_id" });
    if (enrollment.error) throw enrollment.error;
  } else if ((status === "refunded" || status === "cancelled") && local.data.course_id && local.data.user_id) {
    await db.from("student_course_enrollments").update({ status: "revoked" }).eq("user_id", local.data.user_id).eq("course_id", local.data.course_id).eq("payment_id", local.data.id).eq("source", "purchase");
  }
  return { id: local.data.id, status, courseId: local.data.course_id, orderId, transactionId };
}
