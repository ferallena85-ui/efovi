import { revalidatePath } from "next/cache";
import { isAdminSession } from "../../../lib/admin-auth";
import { adminCms } from "../../../lib/supabase-cms";
import { normalizeSection } from "../../../lib/site-cms";

export async function GET(){
  if(!await isAdminSession())return Response.json({error:"No autorizado"},{status:401});
  const db=adminCms();
  const [sections,courses,resources]=await Promise.all([
    db.from("cms_home_sections").select("*").order("sort_order"),
    db.from("cms_courses").select("id,title,slug,status,visible,show_on_home,home_sort_order").in("status",["published","coming_soon"]).eq("visible",true),
    db.from("cms_resources").select("id,title,slug,status,visible,show_on_home,home_sort_order").eq("status","published").eq("visible",true).is("deleted_at",null),
  ]);
  const error=sections.error||courses.error||resources.error;
  if(error)return Response.json({error:error.message},{status:503});
  return Response.json({sections:(sections.data??[]).map(normalizeSection),courses:courses.data??[],resources:resources.data??[]});
}

export async function PUT(request:Request){
  if(!await isAdminSession())return Response.json({error:"No autorizado"},{status:401});
  const body=await request.json().catch(()=>null) as {sections?:unknown[]}|null;
  if(!Array.isArray(body?.sections))return Response.json({error:"Datos inválidos."},{status:400});
  const sections=body.sections.map(normalizeSection);
  if(sections.some((section)=>!section.id||!section.section_key))return Response.json({error:"Una o más secciones no tienen una identidad válida."},{status:400});
  const db=adminCms();
  for(const section of sections){
    const {error}=await db.from("cms_home_sections").update({label:section.label,visible:section.visible,sort_order:section.sort_order,title:section.title,subtitle:section.subtitle,description:section.description,selection_mode:section.selection_mode,max_items:section.max_items,selected_ids:section.selected_ids,settings:section.settings,updated_at:new Date().toISOString()}).eq("id",section.id).eq("section_key",section.section_key);
    if(error)return Response.json({error:`No se pudo guardar ${section.label}: ${error.message}`},{status:503});
  }
  for(const [key,table] of [["courses","cms_courses"],["resources","cms_resources"]] as const){
    const section=sections.find((item)=>item.section_key===key);
    if(section?.selection_mode!=="manual")continue;
    const cleared=await db.from(table).update({show_on_home:false});
    if(cleared.error)return Response.json({error:`No se pudo sincronizar ${section.label}: ${cleared.error.message}`},{status:503});
    for(const [index,id] of section.selected_ids.entries()){
      const updated=await db.from(table).update({show_on_home:true,home_sort_order:index+1}).eq("id",id);
      if(updated.error)return Response.json({error:`No se pudo sincronizar ${section.label}: ${updated.error.message}`},{status:503});
    }
  }
  const saved=await db.from("cms_home_sections").select("*").order("sort_order");
  if(saved.error)return Response.json({error:`Los cambios se guardaron, pero no pudieron verificarse: ${saved.error.message}`},{status:503});
  revalidatePath("/");
  return Response.json({sections:(saved.data??[]).map(normalizeSection)});
}
