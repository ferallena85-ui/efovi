import { adminCms } from "../../../lib/supabase-cms";
import { authenticatedStudent } from "../../../lib/student-auth";

export async function GET(request: Request, context: RouteContext<"/api/payments/[id]">) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ error: "Sesión inválida." }, { status: 401 });
  const { id } = await context.params;
  const result = await adminCms().from("payments").select("id,status,status_detail,course_id,created_at,approved_at,cms_courses(slug,title)").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (result.error || !result.data) return Response.json({ error: "Pago no encontrado." }, { status: 404 });
  return Response.json(result.data);
}
