import "server-only";
import type { User } from "@supabase/supabase-js";
import { adminCms } from "./supabase-cms";
import { readProfessionalContext } from "./professional-session";

export const professionalPermissionKeys=["manage_appointments","manage_availability","manage_fees","manage_google_meet","edit_profile","create_resources","edit_own_resources","publish_resources","create_courses","publish_courses","create_parasha","edit_own_parasha","publish_parasha"] as const;
export type ProfessionalPermission=typeof professionalPermissionKeys[number];
const emptyPermissions=Object.fromEntries(professionalPermissionKeys.map(key=>[key,false])) as Record<ProfessionalPermission,boolean>;

type ProfessionalAccessCode="SESSION_MISSING"|"SESSION_INVALID"|"SESSION_CONTEXT_INVALID"|"AUTH_USER_LOOKUP_FAILED"|"ACCOUNT_DISABLED"|"PROFESSIONAL_LOOKUP_FAILED"|"PROFESSIONAL_NOT_LINKED"|"PROFESSIONAL_DISABLED"|"PROFESSIONAL_SUSPENDED"|"PERMISSIONS_LOOKUP_FAILED"|"PERMISSION_DENIED";
type ProfessionalAccessFailure={ok:false;status:401|403|500;code:ProfessionalAccessCode;message:string};
// Supabase infers the selected row dynamically from this ungenerated schema.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ProfessionalAccessSuccess={ok:true;user:User;teacher:Record<string,any>;permissions:Record<ProfessionalPermission,boolean>};
export type ProfessionalAccessResult=ProfessionalAccessFailure|ProfessionalAccessSuccess;
const teacherSelect="id,name,slug,image_url,image_path,image_alt,profession,specialty,description,presentation,bio,education,experience,areas,external_links,instagram_url,linkedin_url,website_url,video_url,auth_user_id,professional_access_active,professional_suspended_at,virtual_fee_ars,in_person_fee_ars,virtual_duration_minutes,in_person_duration_minutes,consultations_enabled,consultation_modalities,agenda_timezone";
const userHint=(id:string|undefined)=>id?`${id.slice(0,8)}…`:undefined;
function denied(status:ProfessionalAccessFailure["status"],code:ProfessionalAccessCode,message:string,userId?:string,detail?:string):ProfessionalAccessFailure{
 console.warn("professional_access_denied",{code,status,user:userHint(userId),detail});
 return{ok:false,status,code,message};
}

export async function authorizeProfessional(request:Request,permission?:ProfessionalPermission):Promise<ProfessionalAccessResult>{
 const header=request.headers.get("authorization")??"",token=header.startsWith("Bearer ")?header.slice(7).trim():"";
 if(!token)return denied(401,"SESSION_MISSING","No encontramos una sesión activa. Volvé a iniciar sesión.");
 const db=adminCms(),verified=await db.auth.getUser(token);
 if(verified.error||!verified.data.user)return denied(401,"SESSION_INVALID","La sesión venció o no pertenece a este entorno. Volvé a iniciar sesión.",undefined,verified.error?.message);
 const user=verified.data.user;
 if(readProfessionalContext(request)!==user.id)return denied(401,"SESSION_CONTEXT_INVALID","Esta no es una sesión profesional válida. Iniciá sesión desde el acceso profesional.",user.id);
 const authUser=await db.auth.admin.getUserById(user.id);
 if(authUser.error||!authUser.data.user)return denied(500,"AUTH_USER_LOOKUP_FAILED","No pudimos comprobar el estado de la cuenta.",user.id,authUser.error?.message);
 const bannedUntil=authUser.data.user.banned_until?new Date(authUser.data.user.banned_until).getTime():0;
 if(bannedUntil>Date.now())return denied(403,"ACCOUNT_DISABLED","La cuenta está deshabilitada.",user.id);
 const teacher=await db.from("cms_teachers").select(teacherSelect).eq("auth_user_id",user.id).is("deleted_at",null).maybeSingle();
 if(teacher.error)return denied(500,"PROFESSIONAL_LOOKUP_FAILED","No pudimos consultar la vinculación profesional.",user.id,teacher.error.message);
 if(!teacher.data)return denied(403,"PROFESSIONAL_NOT_LINKED","La cuenta autenticada no está vinculada a un perfil profesional.",user.id);
 if(!teacher.data.professional_access_active)return denied(403,"PROFESSIONAL_DISABLED","El acceso profesional está deshabilitado por el administrador.",user.id);
 if(teacher.data.professional_suspended_at)return denied(403,"PROFESSIONAL_SUSPENDED","El acceso profesional está suspendido.",user.id);
 const permissions=await db.from("professional_permissions").select("*").eq("teacher_id",teacher.data.id).maybeSingle();
 if(permissions.error)return denied(500,"PERMISSIONS_LOOKUP_FAILED","No pudimos consultar los permisos profesionales.",user.id,permissions.error.message);
 const effectivePermissions={...emptyPermissions,...(permissions.data??{})} as Record<ProfessionalPermission,boolean>;
 if(permission&&!effectivePermissions[permission])return denied(403,"PERMISSION_DENIED","No tenés permiso para utilizar esta herramienta.",user.id,permission);
 return{ok:true,user,teacher:teacher.data,permissions:effectivePermissions};
}

export async function authenticatedProfessional(request:Request,permission?:ProfessionalPermission){
 const result=await authorizeProfessional(request,permission);
 return result.ok?{user:result.user,teacher:result.teacher,permissions:result.permissions}:null;
}

