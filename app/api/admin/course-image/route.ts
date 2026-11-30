import { isAdminSession } from "../../../lib/admin-auth";
import { adminCms } from "../../../lib/supabase-cms";

const storageUnavailable = (detail: string) => Response.json({
  error: "No se pudo conectar con el almacenamiento de imágenes.",
  ...(process.env.NODE_ENV === "development" ? { detail } : {}),
}, { status: 503 });

export async function POST(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return Response.json({ error: "El formulario de imagen no es válido." }, { status: 400 });
  }
  if (!(file instanceof File)) return Response.json({ error: "Seleccioná una imagen." }, { status: 400 });
  if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) return Response.json({ error: "Usá JPG, PNG, WebP o AVIF de hasta 5 MB." }, { status: 400 });
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `covers/${crypto.randomUUID()}.${ext}`;
  try {
    const client = adminCms();
    const { error } = await client.storage.from("courses").upload(path, file, { contentType: file.type });
    if (error) return storageUnavailable(error.message);
    return Response.json({ url: client.storage.from("courses").getPublicUrl(path).data.publicUrl, path });
  } catch (error) {
    return storageUnavailable(error instanceof Error ? error.message : "Error desconocido");
  }
}

export async function DELETE(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const path = new URL(request.url).searchParams.get("path");
  if (!path?.startsWith("covers/")) return Response.json({ error: "Ruta inválida" }, { status: 400 });
  try {
    const { error } = await adminCms().storage.from("courses").remove([path]);
    return error ? storageUnavailable(error.message) : Response.json({ ok: true });
  } catch (error) {
    return storageUnavailable(error instanceof Error ? error.message : "Error desconocido");
  }
}
