import { authenticatedStudent } from "../../../lib/student-auth";
import { adminCms } from "../../../lib/supabase-cms";

export async function GET(request: Request) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ valid: false, error: "Sesión inválida o cuenta inexistente." }, { status: 401 });
  const { data: profile, error } = await adminCms().from("profiles").select("id,first_name,last_name,email,role").eq("id", user.id).maybeSingle();
  if (error || !profile) return Response.json({ valid: false, error: "La cuenta ya no está activa." }, { status: 401 });
  return Response.json({ valid: true, user: { id: user.id, email: user.email }, profile });
}
