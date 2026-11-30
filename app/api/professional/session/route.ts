import { createHash } from "node:crypto";
import { signInWithIdentity } from "../../../lib/identity-login";
import { adminCms } from "../../../lib/supabase-cms";
import { clearProfessionalCookieHeader,createProfessionalContext,professionalCookieHeader } from "../../../lib/professional-session";

const WINDOW_MS=15*60*1000;
const MAX_ATTEMPTS=5;

export async function POST(request:Request){
 const body=await request.json().catch(()=>null) as {identity?:string;password?:string}|null;
 const identity=body?.identity?.trim().slice(0,254)??"",password=body?.password??"";
 if(!identity||!password)return Response.json({error:"Completá usuario y contraseña."},{status:400});
 const db=adminCms(),now=Date.now();
 const forwarded=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()??"unknown";
 const identifierHash=createHash("sha256").update(`${identity.toLowerCase()}|${forwarded}`).digest("hex");
 const attempt=await db.from("professional_login_attempts").select("failed_count,window_started_at,locked_until").eq("identifier_hash",identifierHash).maybeSingle();
 if(attempt.data?.locked_until&&new Date(attempt.data.locked_until).getTime()>now)return Response.json({error:"No pudimos iniciar sesión. Intentá nuevamente más tarde."},{status:429});
 const login=await signInWithIdentity(identity,password);
 if(login.error||!login.data.session||!login.data.user){
  const started=attempt.data?.window_started_at?new Date(attempt.data.window_started_at).getTime():0;
  const inWindow=now-started<WINDOW_MS;
  const failed=inWindow?(attempt.data?.failed_count??0)+1:1;
  await db.from("professional_login_attempts").upsert({identifier_hash:identifierHash,failed_count:failed,window_started_at:inWindow?attempt.data?.window_started_at:new Date(now).toISOString(),locked_until:failed>=MAX_ATTEMPTS?new Date(now+WINDOW_MS).toISOString():null,updated_at:new Date(now).toISOString()});
  return Response.json({error:"Usuario o contraseña incorrectos."},{status:401});
 }
 const teacher=await db.from("cms_teachers").select("id,professional_access_active,professional_suspended_at,deleted_at").eq("auth_user_id",login.data.user.id).maybeSingle();
 if(teacher.error)return Response.json({error:"No pudimos validar el acceso profesional."},{status:503});
 if(!teacher.data||!teacher.data.professional_access_active||teacher.data.professional_suspended_at||teacher.data.deleted_at)return Response.json({error:"Esta cuenta no tiene acceso profesional activo."},{status:403});
 await db.from("professional_login_attempts").delete().eq("identifier_hash",identifierHash);
 return Response.json({session:{access_token:login.data.session.access_token,refresh_token:login.data.session.refresh_token}},{headers:{"Set-Cookie":professionalCookieHeader(createProfessionalContext(login.data.user.id)),"Cache-Control":"no-store"}})
}

export async function DELETE(){return Response.json({ok:true},{headers:{"Set-Cookie":clearProfessionalCookieHeader(),"Cache-Control":"no-store"}})}
