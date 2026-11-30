import { adminCms } from "../../../lib/supabase-cms";

type GuestRequest={teacherId?:string;name?:string;email?:string;modality?:string;startsAt?:string;reason?:string;consent?:boolean;website?:string};
const clock=(value:string|null)=>value?Number(value.slice(0,2))*60+Number(value.slice(3,5)):null;

async function sendGuestConfirmation(input:{to:string;teacher:string;startsAt:string;modality:string}){
 const key=process.env.RESEND_API_KEY,from=process.env.RESEND_FROM_EMAIL;
 if(!key||!from)return{sent:false,error:"Resend API no configurada para notificaciones de consultas."};
 const when=new Date(input.startsAt).toLocaleString("es-AR",{timeZone:"America/Argentina/Buenos_Aires",dateStyle:"long",timeStyle:"short"});
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{authorization:`Bearer ${key}`,"content-type":"application/json"},body:JSON.stringify({from,to:[input.to],subject:"Recibimos tu solicitud de consulta en EFOVI",html:`<h1>Solicitud recibida</h1><p>Profesional: <strong>${input.teacher}</strong></p><p>Fecha y horario: ${when}</p><p>Modalidad: ${input.modality==="virtual"?"Online":"Presencial"}</p><p>Estado: solicitud pendiente.</p><p>Enviar la solicitud no significa que el turno esté confirmado.</p><p>EFOVI — Escuela de Formación para la Vida</p>`})});
 if(response.ok)return{sent:true,error:null};const error=await response.text();return{sent:false,error:`Resend ${response.status}: ${error.slice(0,300)}`};
}

export async function POST(request:Request){
 const body=await request.json().catch(()=>null) as GuestRequest|null;
 if(!body||body.website)return Response.json({error:"No pudimos procesar la solicitud."},{status:400});
 const teacherId=String(body.teacherId??""),name=String(body.name??"").trim(),email=String(body.email??"").trim().toLowerCase(),modality=String(body.modality??""),reason=String(body.reason??"").trim(),startsAt=new Date(String(body.startsAt??""));
 if(!teacherId||name.length<3||!/^\S+@\S+\.\S+$/.test(email)||!["virtual","presencial"].includes(modality)||Number.isNaN(startsAt.getTime())||body.consent!==true)return Response.json({error:"Revisá los datos obligatorios de la solicitud."},{status:400});
 const db=adminCms(),teacher=await db.from("cms_teachers").select("id,name,consultations_enabled,consultation_modalities,professional_access_active,professional_suspended_at,agenda_timezone,minimum_notice_hours,pending_expiry_minutes,virtual_duration_minutes,in_person_duration_minutes,virtual_fee_ars,in_person_fee_ars").eq("id",teacherId).eq("active",true).eq("status","published").is("deleted_at",null).maybeSingle();
 if(teacher.error)return Response.json({error:"No pudimos validar al profesional."},{status:503});
 if(!teacher.data||!teacher.data.consultations_enabled||!teacher.data.professional_access_active||teacher.data.professional_suspended_at||!teacher.data.consultation_modalities?.includes(modality))return Response.json({error:"El profesional no recibe solicitudes en esa modalidad."},{status:409});
 const recent=await db.from("consultation_requests").select("id",{count:"exact",head:true}).eq("teacher_id",teacherId).ilike("requester_email",email).gte("created_at",new Date(Date.now()-60*60*1000).toISOString());
 if(recent.error)return Response.json({error:"No pudimos validar temporalmente la solicitud."},{status:503});
 if((recent.count??0)>=3)return Response.json({error:"Alcanzaste el límite temporal de solicitudes. Intentá nuevamente más tarde."},{status:429});
 const timezone=teacher.data.agenda_timezone||"America/Argentina/Buenos_Aires",parts=new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(startsAt),part=(type:string)=>parts.find(item=>item.type===type)?.value??"";
 const ymd=`${part("year")}-${part("month")}-${part("day")}`,minutes=Number(part("hour"))*60+Number(part("minute")),weekday=new Date(`${ymd}T12:00:00-03:00`).getUTCDay(),defaultDuration=modality==="virtual"?teacher.data.virtual_duration_minutes:teacher.data.in_person_duration_minutes;
 if(startsAt.getTime()<Date.now()+teacher.data.minimum_notice_hours*3600000)return Response.json({error:"Ese horario ya no está disponible."},{status:409});
 const [weekly,exceptions,generated]=await Promise.all([db.from("teacher_weekly_availability").select("start_time,end_time").eq("teacher_id",teacherId).eq("modality",modality).eq("weekday",weekday).eq("active",true),db.from("teacher_availability_exceptions").select("exception_type,start_time,end_time,modality").eq("teacher_id",teacherId).eq("exception_date",ymd),db.from("teacher_availability_slots").select("ends_at").eq("teacher_id",teacherId).eq("modality",modality).eq("starts_at",startsAt.toISOString()).eq("active",true).maybeSingle()]);
 if(weekly.error||exceptions.error||generated.error)return Response.json({error:"No pudimos verificar la agenda."},{status:503});
 const end=generated.data?new Date(generated.data.ends_at):new Date(startsAt.getTime()+defaultDuration*60000),duration=Math.round((end.getTime()-startsAt.getTime())/60000);
 const dayExceptions=(exceptions.data??[]).filter(item=>!item.modality||item.modality===modality),blocked=dayExceptions.some(item=>item.exception_type==="blocked"&&(!item.start_time||(minutes>=(clock(item.start_time)??0)&&minutes<(clock(item.end_time)??1440))));
 const ranges=[...(weekly.data??[]),...dayExceptions.filter(item=>item.exception_type==="available"&&item.start_time&&item.end_time)];
 const allowed=!blocked&&(Boolean(generated.data)||ranges.some(range=>minutes>=(clock(range.start_time)??-1)&&minutes+duration<=(clock(range.end_time)??-1)&&(minutes-(clock(range.start_time)??0))%duration===0));
 if(!allowed)return Response.json({error:"Ese horario ya no está disponible."},{status:409});
 const fee=Number(modality==="virtual"?teacher.data.virtual_fee_ars:teacher.data.in_person_fee_ars),created=await db.from("consultation_requests").insert({teacher_id:teacherId,user_id:null,requester_name:name,requester_email:email,modality,starts_at:startsAt.toISOString(),ends_at:end.toISOString(),reason,consent_at:new Date().toISOString(),status:"pending",expires_at:null,room_key:crypto.randomUUID().replaceAll("-",""),quoted_fee_ars:fee,standard_fee_ars:fee,membership_discount_percent:0,discount_amount_ars:0,final_fee_ars:fee}).select("id").single();
 if(created.error){console.warn("guest_consultation_insert_failed",{teacher:teacherId.slice(0,8),code:created.error.code});return Response.json({error:created.error.code==="23P01"?"Ese horario acaba de ser reservado. Elegí otro.":"No pudimos guardar la solicitud."},{status:created.error.code==="23P01"?409:503});}
 const mail=await sendGuestConfirmation({to:email,teacher:teacher.data.name,startsAt:startsAt.toISOString(),modality});
 if(!mail.sent)console.warn("guest_consultation_email_failed",{reservation:created.data.id,error:mail.error});
 const settings=await db.from("consultation_settings").select("request_confirmation_message").eq("id",true).maybeSingle();
 return Response.json({ok:true,id:created.data.id,emailSent:mail.sent,confirmationMessage:settings.data?.request_confirmation_message??"Tu solicitud de consulta fue enviada correctamente."},{status:201});
}
