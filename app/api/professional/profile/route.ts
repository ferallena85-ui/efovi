import { authenticatedProfessional } from "../../../lib/professional-auth";
import { adminCms } from "../../../lib/supabase-cms";

export async function GET(request:Request){
 const professional=await authenticatedProfessional(request,"edit_profile");
 if(!professional)return Response.json({error:"No autorizado"},{status:403});
 const result=await adminCms().from("cms_teachers").select("id,slug,name,profession,specialty,description,presentation,bio,education,experience,areas,external_links,instagram_url,linkedin_url,website_url,video_url,image_url,image_path,image_alt").eq("id",professional.teacher.id).single();
 return result.error?Response.json({error:result.error.message},{status:503}):Response.json({teacher:result.data});
}

export async function PATCH(request:Request){
 const professional=await authenticatedProfessional(request,"edit_profile");
 if(!professional)return Response.json({error:"No autorizado"},{status:403});
 const body=await request.json().catch(()=>null)as Record<string,unknown>|null;
 if(!body)return Response.json({error:"Datos inválidos"},{status:400});
 const email=String(body.email??professional.user.email??"").trim().toLowerCase();
 if(!/^\S+@\S+\.\S+$/.test(email))return Response.json({error:"Ingresá un correo válido."},{status:400});
 const name=String(body.name??"").trim(),slug=String(body.slug??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 if(!name||!slug)return Response.json({error:"El nombre y el slug son obligatorios."},{status:400});
 const db=adminCms(),duplicate=await db.from("cms_teachers").select("id").eq("slug",slug).neq("id",professional.teacher.id).is("deleted_at",null).maybeSingle();
 if(duplicate.error)return Response.json({error:duplicate.error.message},{status:503});
 if(duplicate.data)return Response.json({error:"Ya existe otro docente con ese slug."},{status:409});
 const links=Array.isArray(body.external_links)?body.external_links.filter(value=>value&&typeof value==="object").map(value=>{const item=value as Record<string,unknown>;return{label:String(item.label??"").trim(),url:String(item.url??"").trim()}}).filter(value=>value.label&&/^https:\/\//i.test(value.url)):[];
 if(email!==professional.user.email?.toLowerCase()){
  const authUpdate=await db.auth.admin.updateUserById(professional.user.id,{email,email_confirm:true});
  if(authUpdate.error)return Response.json({error:`No se pudo actualizar el correo de acceso: ${authUpdate.error.message}`},{status:409});
  const profileUpdate=await db.from("profiles").update({email,updated_at:new Date().toISOString()}).eq("id",professional.user.id);
  if(profileUpdate.error)return Response.json({error:`El correo de acceso cambió, pero no se pudo sincronizar el perfil: ${profileUpdate.error.message}`},{status:503});
 }
 const changes={
  name,slug,profession:String(body.profession??"").trim(),specialty:String(body.specialty??"").trim(),description:String(body.description??"").trim(),presentation:String(body.presentation??"").trim(),bio:String(body.bio??"").trim(),education:String(body.education??"").trim(),experience:String(body.experience??"").trim(),
  areas:Array.isArray(body.areas)?body.areas.filter(value=>typeof value==="string").map(value=>value.trim()).filter(Boolean):[],external_links:links,
  instagram_url:String(body.instagram_url??"").trim(),linkedin_url:String(body.linkedin_url??"").trim(),website_url:String(body.website_url??"").trim(),video_url:String(body.video_url??"").trim(),
  image_url:String(body.image_url??body.imageUrl??"").trim()||null,image_path:String(body.image_path??body.imagePath??"").trim()||null,image_alt:String(body.image_alt??"").trim(),updated_at:new Date().toISOString(),
 };
 const result=await db.from("cms_teachers").update(changes).eq("id",professional.teacher.id).select("id,slug,name,profession,specialty,description,presentation,bio,education,experience,areas,external_links,instagram_url,linkedin_url,website_url,video_url,image_url,image_path,image_alt").single();
 return result.error?Response.json({error:result.error.message},{status:503}):Response.json({teacher:result.data});
}
