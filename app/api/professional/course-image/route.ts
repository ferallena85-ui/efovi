import { authorizeProfessional } from "../../../lib/professional-auth";
import { adminCms } from "../../../lib/supabase-cms";

export async function POST(request: Request) {
  const access = await authorizeProfessional(request, "create_courses");
  if (!access.ok) return Response.json({ error: access.message }, { status: access.status });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) return Response.json({ error: "Usá una imagen de hasta 5 MB." }, { status: 400 });
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `covers/professional-${access.teacher.id}-${crypto.randomUUID()}.${ext}`;
  const db = adminCms();
  const upload = await db.storage.from("courses").upload(path, file, { contentType: file.type });
  if (upload.error) return Response.json({ error: upload.error.message }, { status: 503 });
  return Response.json({ path, url: db.storage.from("courses").getPublicUrl(path).data.publicUrl });
}
