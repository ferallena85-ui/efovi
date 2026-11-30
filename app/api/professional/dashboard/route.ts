import { normalizeGoogleMeetUrl } from "../../../lib/google-meet";
import { authenticatedProfessional, authorizeProfessional } from "../../../lib/professional-auth";
import { adminCms } from "../../../lib/supabase-cms";

export async function GET(request:Request) {
  const access=await authorizeProfessional(request);
  if(!access.ok)return Response.json({error:access.message,code:access.code},{status:access.status});
  const professional={user:access.user,teacher:access.teacher,permissions:access.permissions};
  const db=adminCms();
  const [profile,appointments,availability,exceptions,reschedules]=await Promise.all([
    db.from("profiles").select("must_change_password,username").eq("id",professional.user.id).maybeSingle(),
    db.from("consultation_requests").select("id,user_id,requester_name,requester_email,reason,modality,starts_at,ends_at,status,status_note,meeting_url,meeting_access_enabled,quoted_fee_ars").eq("teacher_id",professional.teacher.id).order("starts_at",{ascending:false}),
    db.from("teacher_weekly_availability").select("*").eq("teacher_id",professional.teacher.id).order("weekday"),
    db.from("teacher_availability_exceptions").select("*").eq("teacher_id",professional.teacher.id).order("exception_date"),
    db.from("consultation_reschedule_requests").select("id,consultation_id,original_starts_at,original_ends_at,requested_starts_at,requested_ends_at,status,response_note,created_at").eq("teacher_id",professional.teacher.id).order("created_at",{ascending:false}),
  ]);
  const error=profile.error??appointments.error??availability.error??exceptions.error??reschedules.error;
  if(error){console.error("professional_dashboard_load_failed",{user:professional.user.id.slice(0,8),message:error.message});return Response.json({error:"No pudimos cargar los datos del panel profesional.",code:"DASHBOARD_LOAD_FAILED"},{status:500});}
  return Response.json({teacher:professional.teacher,accountEmail:professional.user.email??"",accountUsername:profile.data?.username??"",permissions:{...professional.permissions,__always:true},mustChangePassword:profile.data?.must_change_password===true,appointments:appointments.data??[],availability:availability.data??[],exceptions:exceptions.data??[],reschedules:reschedules.data??[]});
}

export async function PATCH(request:Request) {
  const body=await request.json().catch(()=>null) as Record<string,unknown>|null;
  if(body?.type==="appointment") {
    const professional=await authenticatedProfessional(request,"manage_appointments");
    if(!professional)return Response.json({error:"No autorizado"},{status:403});
    const status=String(body.status??"");
    if(!["confirmed","rejected","cancelled","completed"].includes(status))return Response.json({error:"Estado inválido"},{status:400});
    const db=adminCms();
    const current=await db.from("consultation_requests").select("id,status").eq("id",String(body.id??"")).eq("teacher_id",professional.teacher.id).maybeSingle();
    if(!current.data)return Response.json({error:"Solicitud inexistente"},{status:404});
    const result=await db.from("consultation_requests").update({status,status_note:String(body.statusNote??""),meeting_access_enabled:status==="confirmed"?undefined:false,confirmed_at:status==="confirmed"?new Date().toISOString():undefined,rejected_at:status==="rejected"?new Date().toISOString():undefined,cancelled_at:status==="cancelled"?new Date().toISOString():undefined,completed_at:status==="completed"?new Date().toISOString():undefined,updated_at:new Date().toISOString()}).eq("id",current.data.id);
    if(result.error)return Response.json({error:result.error.message},{status:503});
    if(status==="cancelled"||status==="rejected")await db.from("consultation_reschedule_requests").update({status:"rejected",response_note:"El turno original fue cancelado o rechazado.",responded_at:new Date().toISOString()}).eq("consultation_id",current.data.id).eq("status","pending");
    await db.from("professional_audit_log").insert({actor_user_id:professional.user.id,teacher_id:professional.teacher.id,action:`appointment_${status}`,entity_type:"consultation_requests",entity_id:current.data.id,old_values:{status:current.data.status},new_values:{status}});
    return Response.json({ok:true});
  }
  if(body?.type==="reschedule"){
    const professional=await authenticatedProfessional(request,"manage_appointments");if(!professional)return Response.json({error:"No autorizado"},{status:403});
    const id=String(body.id??""),accept=body.accept===true,result=await adminCms().rpc("decide_consultation_reschedule",{p_id:id,p_teacher_id:professional.teacher.id,p_accept:accept,p_note:String(body.note??"")});
    return result.error?Response.json({error:result.error.message.includes("SLOT_UNAVAILABLE")?"El nuevo horario ya no está disponible.":result.error.message},{status:409}):Response.json({ok:true});
  }
  if(body?.type==="meeting") {
    const professional=await authenticatedProfessional(request,"manage_google_meet");
    if(!professional)return Response.json({error:"No autorizado"},{status:403});
    const id=String(body.id??"");
    const meetingUrl=normalizeGoogleMeetUrl(body.meetingUrl);
    if(String(body.meetingUrl??"").trim()&&!meetingUrl)return Response.json({error:"Ingresá una URL válida de https://meet.google.com."},{status:400});
    const current=await adminCms().from("consultation_requests").select("id,modality,status,meeting_url,meeting_access_enabled").eq("id",id).eq("teacher_id",professional.teacher.id).maybeSingle();
    if(!current.data)return Response.json({error:"Reserva inexistente."},{status:404});
    if(current.data.modality!=="virtual")return Response.json({error:"Las consultas presenciales no utilizan Google Meet."},{status:409});
    const resultingUrl=body.meetingUrl===undefined?normalizeGoogleMeetUrl(current.data.meeting_url):meetingUrl;
    const accessEnabled=body.accessEnabled===undefined?current.data.meeting_access_enabled:body.accessEnabled===true;
    if(accessEnabled&&(current.data.status!=="confirmed"||!resultingUrl))return Response.json({error:"Confirmá el turno y guardá un enlace válido antes de habilitar el acceso."},{status:409});
    const result=await adminCms().from("consultation_requests").update({meeting_url:resultingUrl,meeting_provider:resultingUrl?"google_meet":null,meeting_access_enabled:accessEnabled,updated_at:new Date().toISOString()}).eq("id",id);
    return result.error?Response.json({error:result.error.message},{status:503}):Response.json({ok:true});
  }
  if(body?.type==="fees") {
    const professional=await authenticatedProfessional(request,"manage_fees");
    if(!professional)return Response.json({error:"No autorizado"},{status:403});
    const virtualFee=body.virtualFee==null?null:Number(body.virtualFee),inPersonFee=body.inPersonFee==null?null:Number(body.inPersonFee);
    const virtualDuration=Number(body.virtualDuration),inPersonDuration=Number(body.inPersonDuration);
    const modalities=Array.isArray(body.modalities)?body.modalities.filter(value=>value==="virtual"||value==="presencial"):[];
    if((virtualFee!=null&&virtualFee<0)||(inPersonFee!=null&&inPersonFee<0))return Response.json({error:"Las tarifas no pueden ser negativas."},{status:400});
    if(!Number.isInteger(virtualDuration)||virtualDuration<15||virtualDuration>480||!Number.isInteger(inPersonDuration)||inPersonDuration<15||inPersonDuration>480)return Response.json({error:"La duración debe estar entre 15 y 480 minutos."},{status:400});
    const result=await adminCms().from("cms_teachers").update({consultation_modalities:modalities,virtual_fee_ars:virtualFee,in_person_fee_ars:inPersonFee,virtual_duration_minutes:virtualDuration,in_person_duration_minutes:inPersonDuration,updated_at:new Date().toISOString()}).eq("id",professional.teacher.id);
    return result.error?Response.json({error:result.error.message},{status:503}):Response.json({ok:true});
  }
  return Response.json({error:"Operación inválida"},{status:400});
}
