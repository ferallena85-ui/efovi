import { createClient } from "@supabase/supabase-js";
import { authRedirect } from "../../../lib/site-url";
import { adminCms } from "../../../lib/supabase-cms";

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

function clean(value: unknown, max = 120) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

type SignupProfile = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  province: string;
  city: string;
};

function logSignupFailure(stage: string, error: unknown, userId?: string) {
  const authError = error as { status?: number; code?: string; message?: string };
  console.error("[auth.signup]", {
    stage,
    userId,
    status: authError?.status,
    code: authError?.code,
    message: authError?.message ?? String(error),
  });
}

function signupError(error: { status?: number; code?: string; message?: string }) {
  const searchable = `${error.code ?? ""} ${error.message ?? ""}`.toLowerCase();
  if (error.status === 429 || /rate.?limit|over_email_send_rate_limit/.test(searchable)) {
    return { status: 429, message: "Supabase alcanzó temporalmente el límite de emails. Esperá unos minutos antes de volver a intentarlo." };
  }
  if (/already|registered|exists|user_already_exists/.test(searchable)) {
    return { status: 409, message: "Ya existe una cuenta asociada a este email. Podés iniciar sesión o recuperar tu contraseña." };
  }
  if (/password|weak_password/.test(searchable)) {
    return { status: 400, message: "La contraseña no cumple los requisitos de seguridad. Usá al menos 8 caracteres." };
  }
  if (/invalid.*email|email.*invalid/.test(searchable)) {
    return { status: 400, message: "Ingresá una dirección de email válida." };
  }
  if (/signup.*disabled|signups.*disabled/.test(searchable)) {
    return { status: 503, message: "El registro está temporalmente deshabilitado." };
  }
  if (/smtp|send.*email|email.*send/.test(searchable)) {
    return { status: 503, message: "No pudimos enviar el email de confirmación. Intentá nuevamente más tarde." };
  }
  return { status: 500, message: "No pudimos crear la cuenta. Intentá nuevamente más tarde." };
}

async function ensureSignupRecords(userId: string, profile: SignupProfile) {
  const admin = adminCms();
  const profileResult = await admin.from("profiles").upsert(
    { id: userId, ...profile, updated_at: new Date().toISOString() },
    { onConflict: "id" },
  );
  if (profileResult.error) throw profileResult.error;

}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Solicitud inválida." }, { status: 400 });

  const firstName = clean(body.firstName, 80);
  const lastName = clean(body.lastName, 80);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 40);
  const country = clean(body.country, 80);
  const province = clean(body.province, 100);
  const city = clean(body.city, 100);
  const password = typeof body.password === "string" ? body.password : "";
  const confirmation = typeof body.confirm === "string" ? body.confirm : "";

  if (!firstName || !lastName || !country || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Completá nombre, apellido, email válido y país." }, { status: 400 });
  }
  if (password.length < 8) {
    return Response.json({ error: "La contraseña debe tener al menos 8 caracteres." }, { status: 400 });
  }
  if (password !== confirmation) {
    return Response.json({ error: "Las contraseñas no coinciden." }, { status: 400 });
  }
  if (body.terms !== true) {
    return Response.json({ error: "Debés aceptar los términos y condiciones." }, { status: 400 });
  }
  const client = createClient(
    env("NEXT_PUBLIC_SUPABASE_URL"),
    env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: authRedirect("/auth/confirm"),
      data: { first_name: firstName, last_name: lastName, phone, country, province, city },
    },
  });

  if (error) {
    logSignupFailure("supabase_auth_signup", error);
    const mapped = signupError(error);
    return Response.json({ error: mapped.message }, { status: mapped.status });
  }
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return Response.json(
      { error: "Ya existe una cuenta asociada a este email. Podés iniciar sesión o recuperar tu contraseña." },
      { status: 409 },
    );
  }
  if (!data.user) {
    logSignupFailure("missing_auth_user", new Error("Supabase returned no user and no error"));
    return Response.json({ error: "No pudimos completar la creación de la cuenta. Intentá nuevamente más tarde." }, { status: 500 });
  }

  try {
    await ensureSignupRecords(data.user.id, { first_name: firstName, last_name: lastName, email, phone, country, province, city });
  } catch (recordError) {
    logSignupFailure("profile", recordError, data.user.id);
    return Response.json(
      { error: "La cuenta fue creada, pero no pudimos completar tu perfil. Intentá iniciar sesión; si el problema continúa, contactanos." },
      { status: 503 },
    );
  }

  return Response.json({
    userId: data.user.id,
    needsConfirmation: !data.session,
    session: data.session
      ? { access_token: data.session.access_token, refresh_token: data.session.refresh_token }
      : null,
  });
}
