import { isAdminSession } from "../../../lib/admin-auth";
import { adminCms } from "../../../lib/supabase-cms";
import { normalizeNavigation } from "../../../lib/site-cms";
import { revalidatePath } from "next/cache";

export async function GET(){
  if(!await isAdminSession())return Response.json({error:"No autorizado"},{status:401});
  const {data,error}=await adminCms().from("cms_site_navigation").select("*").order("nav_order");
  return error?Response.json({error:error.message},{status:503}):Response.json({items:(data??[]).map(normalizeNavigation)});
}

export async function PUT(request:Request){
  if(!await isAdminSession())return Response.json({error:"No autorizado"},{status:401});
  const body=await request.json().catch(()=>null) as {items?:unknown[]}|null;
  if(!Array.isArray(body?.items))return Response.json({error:"Datos inválidos."},{status:400});
  const db=adminCms();
  for(const value of body.items){
    const item=normalizeNavigation(value);
    if(!item.id||!item.item_key||!item.label||!item.href)return Response.json({error:"Cada opción necesita identidad, nombre y ruta."},{status:400});
    const {error}=await db.from("cms_site_navigation").update({label:item.label,href:item.href,link_type:item.link_type,visible:item.visible,nav_order:item.nav_order,dropdown_enabled:false,updated_at:new Date().toISOString()}).eq("id",item.id);
    if(error)return Response.json({error:error.message},{status:503});
  }
  const {data,error}=await db.from("cms_site_navigation").select("*").order("nav_order");
  revalidatePath("/","layout");
  return error?Response.json({error:error.message},{status:503}):Response.json({items:(data??[]).map(normalizeNavigation)});
}

export async function PATCH(request:Request){
  if(!await isAdminSession())return Response.json({error:"No autorizado"},{status:401});
  const body=await request.json().catch(()=>null) as {item_key?:string;visible?:boolean}|null;
  if(!body?.item_key||typeof body.visible!=="boolean")return Response.json({error:"Datos inválidos."},{status:400});
  const {data,error}=await adminCms().from("cms_site_navigation").update({visible:body.visible,updated_at:new Date().toISOString()}).eq("item_key",body.item_key).select("*").single();
  if(!error)revalidatePath("/","layout");
  return error?Response.json({error:error.message},{status:503}):Response.json({item:normalizeNavigation(data)});
}
