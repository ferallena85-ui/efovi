import { isAdminSession } from "../../../lib/admin-auth";
import { adminCms } from "../../../lib/supabase-cms";

export async function PUT(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }
  try {
    const { data, error } = await adminCms().from("course_page_settings").upsert({ ...body, id: true, updated_at: new Date().toISOString() }).select().single();
    return error
      ? Response.json({ error: "No se pudo guardar la página de Cursos.", ...(process.env.NODE_ENV === "development" ? { detail: error.message } : {}) }, { status: 503 })
      : Response.json(data);
  } catch (error) {
    return Response.json({ error: "No se pudo conectar con el servicio de cursos.", ...(process.env.NODE_ENV === "development" ? { detail: error instanceof Error ? error.message : "Error desconocido" } : {}) }, { status: 503 });
  }
}
