import { signInWithIdentity } from "../../../lib/identity-login";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const identity = typeof body?.identity === "string" ? body.identity.trim().slice(0, 254) : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!identity || !password) return Response.json({ error: "Completá usuario/email y contraseña." }, { status: 400 });
  const { data, error } = await signInWithIdentity(identity, password);
  if (error || !data.session) return Response.json({ error: error?.message.toLowerCase().includes("confirm") ? "Confirmá tu email antes de ingresar." : "Usuario/email o contraseña incorrectos." }, { status: 401 });
  return Response.json({ session: { access_token: data.session.access_token, refresh_token: data.session.refresh_token } });
}
