import { authenticatedProfessional } from "../../../lib/professional-auth";
import { normalizeResource } from "../../../lib/resource-cms";
import { adminCms } from "../../../lib/supabase-cms";

export async function GET(request:Request){
 const professional=await authenticatedProfessional(request,"create_resources");
 if(!professional)return Response.json({error:"No autorizado"},{status:403});
 const db=adminCms(),[resources,categories]=await Promise.all([
  db.from("cms_resources").select("*").eq("author_teacher_id",professional.teacher.id).is("deleted_at",null).order("updated_at",{ascending:false}),
  db.from("cms_section_categories").select("id,slug,name").eq("section_key","recursos").eq("active",true).order("display_order"),
 ]);
 return resources.error||categories.error?Response.json({error:resources.error?.message??categories.error?.message},{status:503}):Response.json({resources:(resources.data??[]).map(normalizeResource),categories:categories.data??[]});
}

export async function POST(request:Request){
 const professional=await authenticatedProfessional(request,"create_resources");
 if(!professional)return Response.json({error:"No autorizado"},{status:403});
 const value=normalizeResource(await request.json().catch(()=>null));
 if(!value.title||!value.slug)return Response.json({error:"Completá título y slug."},{status:400});
 const db=adminCms(),category=await db.from("cms_section_categories").select("id,slug,name").eq("section_key","recursos").eq("slug",value.category).eq("active",true).maybeSingle();
 if(!category.data)return Response.json({error:"Seleccioná una categoría activa."},{status:400});
 const existing=value.id?await db.from("cms_resources").select("author_teacher_id").eq("id",value.id).maybeSingle():null;
 if(existing?.data&&existing.data.author_teacher_id!==professional.teacher.id)return Response.json({error:"No podés editar recursos de otro profesional."},{status:403});
 if(value.id&&!professional.permissions.edit_own_resources)return Response.json({error:"No tenés permiso para editar recursos."},{status:403});
 const direct=Boolean(professional.permissions.publish_resources),requested=value.status==="published";
 const row={...value,id:value.id||crypto.randomUUID(),category_id:category.data.id,category_label:category.data.name,author_teacher_id:professional.teacher.id,status:requested&&direct?"published":"draft",visible:requested&&direct,review_status:requested&&!direct?"pending_review":direct?"approved":"draft",deleted_at:null,updated_at:new Date().toISOString()};
 delete row.created_at;
 const result=await db.from("cms_resources").upsert(row).select().single();
 if(result.error)return Response.json({error:result.error.message},{status:503});
 await db.from("professional_audit_log").insert({actor_user_id:professional.user.id,teacher_id:professional.teacher.id,action:requested&&direct?"resource_published":requested?"resource_submitted":"resource_saved",entity_type:"cms_resources",entity_id:row.id});
 return Response.json(normalizeResource(result.data));
}
