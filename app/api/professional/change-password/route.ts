import { adminCms, publicCms } from "../../../lib/supabase-cms";
import { readProfessionalContext } from "../../../lib/professional-session";

function accessToken(request:Request){const header=request.headers.get("authorization")??"";return header.startsWith("Bearer ")?header.slice(7):""}
function validPassword(password:string){return password.length>=10&&/[A-Z]/.test(password)&&/[a-z]/.test(password)&&/[0-9]/.test(password)}

export async function POST(request:Request){
 const body=await request.json().catch(()=>null) as {mode?:"initial"|"change";password?:string;currentPassword?:string;newPassword?:string;confirmPassword?:string}|null;
 const regular=body?.mode==="change";
 const password=regular?String(body?.newPassword??""):String(body?.password??"");
 if(!validPassword(password))return Response.json({error:"La contraseña debe tener al menos 10 caracteres, una mayúscula, una minúscula y un número.",code:"PASSWORD_REQUIREMENTS"},{status:400});
 if(regular&&password!==String(body?.confirmPassword??""))return Response.json({error:"La confirmación no coincide con la nueva contraseña.",code:"PASSWORD_MISMATCH"},{status:400});
 const token=accessToken(request);
 if(!token)return Response.json({error:"Tu sesión venció. Volvé a iniciar sesión.",code:"SESSION_EXPIRED"},{status:401});
 const db=adminCms(),auth=await db.auth.getUser(token);
 if(auth.error||!auth.data.user)return Response.json({error:"Tu sesión venció. Volvé a iniciar sesión.",code:"SESSION_EXPIRED"},{status:401});
 const user=auth.data.user;
 if(readProfessionalContext(request)!==user.id)return Response.json({error:"Esta no es una sesión profesional válida. Iniciá sesión desde el acceso profesional.",code:"SESSION_CONTEXT_INVALID"},{status:401});
 const teacher=await db.from("cms_teachers").select("id,professional_access_active,professional_suspended_at,deleted_at").eq("auth_user_id",user.id).maybeSingle();
 if(teacher.error){console.error("professional password change: teacher lookup",teacher.error.message);return Response.json({error:"No pudimos validar la vinculación profesional.",code:"LINK_LOOKUP_FAILED"},{status:503})}
 if(!teacher.data)return Response.json({error:"Esta cuenta no está vinculada a un perfil profesional.",code:"PROFESSIONAL_NOT_LINKED"},{status:403});
 if(!teacher.data.professional_access_active||teacher.data.professional_suspended_at||teacher.data.deleted_at)return Response.json({error:"El acceso profesional está deshabilitado por el administrador.",code:"PROFESSIONAL_DISABLED"},{status:403});
 const profile=await db.from("profiles").select("id,must_change_password").eq("id",user.id).maybeSingle();
 if(profile.error||!profile.data)return Response.json({error:"La cuenta profesional no tiene un perfil válido.",code:"PROFILE_MISSING"},{status:409});
 if(!regular&&!profile.data.must_change_password)return Response.json({error:"Utilizá Mi cuenta para cambiar tu contraseña.",code:"INITIAL_CHANGE_NOT_REQUIRED"},{status:409});
 const email=user.email;
 if(!email)return Response.json({error:"La cuenta no tiene un correo asociado.",code:"EMAIL_MISSING"},{status:409});
 if(regular){
  const currentPassword=String(body?.currentPassword??"");
  if(!currentPassword)return Response.json({error:"Ingresá tu contraseña actual.",code:"CURRENT_PASSWORD_REQUIRED"},{status:400});
  const verified=await publicCms().auth.signInWithPassword({email,password:currentPassword});
  if(verified.error||!verified.data.user)return Response.json({error:"La contraseña actual no es correcta.",code:"CURRENT_PASSWORD_INVALID"},{status:401});
  if(currentPassword===password)return Response.json({error:"La nueva contraseña debe ser diferente de la actual.",code:"PASSWORD_UNCHANGED"},{status:400});
 }
 const updated=await db.auth.admin.updateUserById(user.id,{password});
 if(updated.error){console.error("professional password change: auth update",updated.error.message);return Response.json({error:"No pudimos actualizar la contraseña. Revisá los requisitos e intentá nuevamente.",code:"AUTH_UPDATE_FAILED"},{status:503})}
 const completed=await db.from("profiles").update({must_change_password:false,updated_at:new Date().toISOString()}).eq("id",user.id).select("id").maybeSingle();
 if(completed.error||!completed.data)return Response.json({error:"La contraseña fue actualizada, pero no pudimos completar la habilitación. Volvé a ingresar con la nueva contraseña.",code:"COMPLETION_FAILED",passwordUpdated:true},{status:503});
 const signedIn=await publicCms().auth.signInWithPassword({email,password});
 if(signedIn.error||!signedIn.data.session)return Response.json({error:"La contraseña fue actualizada. Volvé a ingresar con tu nueva contraseña.",code:"SESSION_RENEWAL_FAILED",passwordUpdated:true},{status:503});
 await db.from("professional_audit_log").insert({actor_user_id:user.id,teacher_id:teacher.data.id,action:regular?"password_changed":"initial_password_changed",entity_type:"auth_user",entity_id:user.id});
 return Response.json({ok:true,session:signedIn.data.session});
}
