import { isAdminSession } from "../../../lib/admin-auth";
import { adminCms } from "../../../lib/supabase-cms";
import { normalizeParasha } from "../../../lib/parasha-cms";

export async function POST(request: Request) {
  if (!await isAdminSession()) return Response.json({error:"No autorizado"},{status:401});
  const body = await request.json().catch(() => null);
  if (typeof body?.id !== "string") return Response.json({error:"Falta el artículo."},{status:400});
  const db = adminCms();
  const original = await db.from("cms_parasha").select("*").eq("id",body.id).is("deleted_at",null).maybeSingle();
  if (original.error) return Response.json({error:original.error.message},{status:503});
  if (!original.data) return Response.json({error:"Artículo no encontrado."},{status:404});
  const {id,created_at,updated_at,reviewed_at,submitted_at, ...rest} = original.data;
  void id; void created_at; void updated_at; void reviewed_at; void submitted_at;
  const suffix = crypto.randomUUID().replaceAll("-", "");
  const row = {...rest,id:crypto.randomUUID(),slug:`${original.data.slug}-copia-${suffix}`,title:`${original.data.title} (copia)`,status:"draft",published_at:null,deleted_at:null,review_status:"not_required",review_note:null,submitted_at:null,reviewed_at:null};
  const {data,error}=await db.from("cms_parasha").insert(row).select().single();
  return error ? Response.json({error:error.message},{status:503}) : Response.json(normalizeParasha(data));
}
