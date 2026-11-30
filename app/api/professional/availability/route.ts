import { authenticatedProfessional } from "../../../lib/professional-auth";
import { adminCms } from "../../../lib/supabase-cms";

const TZ="America/Argentina/Buenos_Aires",DATE=/^\d{4}-\d{2}-\d{2}$/,TIME=/^([01]\d|2[0-3]):[0-5]\d$/;
const today=()=>new Date().toLocaleDateString("en-CA",{timeZone:TZ});
const iso=(date:string,time:string)=>new Date(`${date}T${time}:00-03:00`).toISOString();

async function reserved(teacher:string,start:string,end:string){const r=await adminCms().from("consultation_requests").select("id",{head:true,count:"exact"}).eq("teacher_id",teacher).in("status",["pending","confirmed"]).lt("starts_at",end).gt("ends_at",start);if(r.error)throw new Error(r.error.message);return(r.count??0)>0}

export async function GET(request:Request){
 const p=await authenticatedProfessional(request,"manage_availability");if(!p)return Response.json({error:"No autorizado"},{status:403});
 const db=adminCms(),now=new Date(),limit=new Date(now);limit.setFullYear(limit.getFullYear()+1);
 const [weekly,exceptions,slots,reservations]=await Promise.all([
  db.from("teacher_weekly_availability").select("*").eq("teacher_id",p.teacher.id).order("weekday"),
  db.from("teacher_availability_exceptions").select("*").eq("teacher_id",p.teacher.id).gte("exception_date",today()).order("exception_date"),
  db.from("teacher_availability_slots").select("*").eq("teacher_id",p.teacher.id).eq("active",true).gte("starts_at",now.toISOString()).lt("starts_at",limit.toISOString()).order("starts_at"),
  db.from("consultation_requests").select("id,requester_name,modality,starts_at,ends_at,status").eq("teacher_id",p.teacher.id).in("status",["pending","confirmed"]).gte("starts_at",now.toISOString()).order("starts_at")]);
 const error=weekly.error??exceptions.error??slots.error??reservations.error;
 return error?Response.json({error:error.message},{status:503}):Response.json({weekly:weekly.data??[],exceptions:exceptions.data??[],slots:slots.data??[],reservations:reservations.data??[]});
}

export async function POST(request:Request){
 const p=await authenticatedProfessional(request,"manage_availability");if(!p)return Response.json({error:"No autorizado"},{status:403});
 const body=await request.json().catch(()=>null) as Record<string,unknown>|null;if(!body)return Response.json({error:"Solicitud inválida."},{status:400});
 const kind=String(body.kind??"weekly"),db=adminCms(),teacher=p.teacher.id;
 if(kind==="range"){
  const from=String(body.fromDate??""),to=String(body.toDate??""),start=String(body.startTime??""),end=String(body.endTime??""),weekdays=Array.isArray(body.weekdays)?body.weekdays.map(Number):[],modalities=Array.isArray(body.modalities)?body.modalities.map(String):[],duration=Number(body.duration),pause=Number(body.breakMinutes??0);
  if(!DATE.test(from)||!DATE.test(to)||from>to||from<today()||!TIME.test(start)||!TIME.test(end)||start>=end||!weekdays.length||weekdays.some(v=>v<0||v>6)||!modalities.length||modalities.some(v=>!["virtual","presencial"].includes(v))||![30,45,60,90].includes(duration)||!Number.isInteger(pause)||pause<0||pause>180)return Response.json({error:"Revisá el rango, los días, la duración y las modalidades."},{status:400});
  const first=new Date(`${from}T12:00:00-03:00`),last=new Date(`${to}T12:00:00-03:00`);if((last.getTime()-first.getTime())/86400000>366)return Response.json({error:"El rango no puede superar 366 días."},{status:400});
  const rows:Array<Record<string,unknown>>=[],batch=crypto.randomUUID(),[sh,sm]=start.split(":").map(Number),[eh,em]=end.split(":").map(Number);
  for(let day=new Date(first);day<=last;day.setUTCDate(day.getUTCDate()+1)){if(!weekdays.includes(day.getUTCDay()))continue;const date=day.toISOString().slice(0,10);for(let minute=sh*60+sm;minute+duration<=eh*60+em;minute+=duration+pause){const clock=`${String(Math.floor(minute/60)).padStart(2,"0")}:${String(minute%60).padStart(2,"0")}`,starts=iso(date,clock),ends=new Date(new Date(starts).getTime()+duration*60000).toISOString();for(const modality of modalities)rows.push({teacher_id:teacher,modality,starts_at:starts,ends_at:ends,source:"range",batch_id:batch})}}
  if(!rows.length)return Response.json({error:"El rango no genera horarios."},{status:400});
  const r=await db.from("teacher_availability_slots").upsert(rows,{onConflict:"teacher_id,modality,starts_at",ignoreDuplicates:true}).select("id");return r.error?Response.json({error:r.error.message},{status:503}):Response.json({ok:true,created:r.data?.length??0,requested:rows.length},{status:201});
 }
 if(kind==="slot"){
  const date=String(body.date??""),start=String(body.startTime??""),end=String(body.endTime??""),modality=String(body.modality??"");if(!DATE.test(date)||date<today()||!TIME.test(start)||!TIME.test(end)||start>=end||!["virtual","presencial"].includes(modality))return Response.json({error:"Horario individual inválido."},{status:400});
  const r=await db.from("teacher_availability_slots").upsert({teacher_id:teacher,modality,starts_at:iso(date,start),ends_at:iso(date,end),source:"manual",note:String(body.note??"")},{onConflict:"teacher_id,modality,starts_at",ignoreDuplicates:true}).select("id").maybeSingle();return r.error?Response.json({error:r.error.message},{status:503}):Response.json({ok:true,created:Boolean(r.data)},{status:201});
 }
 const modality=String(body.modality??"");if(!["virtual","presencial"].includes(modality))return Response.json({error:"Modalidad inválida."},{status:400});
 if(kind==="exception"){const date=String(body.date??""),type=String(body.exceptionType??""),start=String(body.startTime??""),end=String(body.endTime??"");if(!DATE.test(date)||date<today()||!["available","blocked"].includes(type)||((start||end)&&(!TIME.test(start)||!TIME.test(end)||start>=end)))return Response.json({error:"Fecha o franja inválida."},{status:400});const r=await db.from("teacher_availability_exceptions").insert({teacher_id:teacher,modality,exception_date:date,exception_type:type,start_time:start||null,end_time:end||null,note:String(body.note??"")});return r.error?Response.json({error:r.error.message},{status:503}):Response.json({ok:true},{status:201})}
 const weekday=Number(body.weekday),start=String(body.startTime??""),end=String(body.endTime??"");if(!Number.isInteger(weekday)||weekday<0||weekday>6||!TIME.test(start)||!TIME.test(end)||start>=end)return Response.json({error:"Horario inválido."},{status:400});const r=await db.from("teacher_weekly_availability").insert({teacher_id:teacher,modality,weekday,start_time:start,end_time:end});return r.error?Response.json({error:r.error.message},{status:503}):Response.json({ok:true},{status:201});
}

export async function PATCH(request:Request){
 const p=await authenticatedProfessional(request,"manage_availability");if(!p)return Response.json({error:"No autorizado"},{status:403});const body=await request.json().catch(()=>null) as Record<string,unknown>|null,id=String(body?.id??""),kind=String(body?.kind??"weekly"),teacher=p.teacher.id;if(!id)return Response.json({error:"Falta el horario."},{status:400});
 if(kind==="slot"){const db=adminCms(),current=await db.from("teacher_availability_slots").select("starts_at,ends_at").eq("id",id).eq("teacher_id",teacher).maybeSingle();if(current.error||!current.data)return Response.json({error:"Horario no encontrado."},{status:404});if(await reserved(teacher,current.data.starts_at,current.data.ends_at))return Response.json({error:"No podés modificar un horario con una solicitud pendiente o confirmada."},{status:409});const date=String(body?.date??""),start=String(body?.startTime??""),end=String(body?.endTime??""),modality=String(body?.modality??"");if(!DATE.test(date)||!TIME.test(start)||!TIME.test(end)||start>=end||!["virtual","presencial"].includes(modality))return Response.json({error:"Horario inválido."},{status:400});const r=await db.from("teacher_availability_slots").update({modality,starts_at:iso(date,start),ends_at:iso(date,end),note:String(body?.note??""),updated_at:new Date().toISOString()}).eq("id",id).eq("teacher_id",teacher);return r.error?Response.json({error:r.error.message},{status:503}):Response.json({ok:true})}
 const table=kind==="exception"?"teacher_availability_exceptions":"teacher_weekly_availability",changes=kind==="exception"?{exception_date:String(body?.date??""),exception_type:String(body?.exceptionType??""),modality:String(body?.modality??""),start_time:String(body?.startTime??"")||null,end_time:String(body?.endTime??"")||null,note:String(body?.note??""),updated_at:new Date().toISOString()}:{weekday:Number(body?.weekday),modality:String(body?.modality??""),start_time:String(body?.startTime??""),end_time:String(body?.endTime??""),updated_at:new Date().toISOString()};const r=await adminCms().from(table).update(changes).eq("id",id).eq("teacher_id",teacher);return r.error?Response.json({error:r.error.message},{status:503}):Response.json({ok:true});
}

export async function DELETE(request:Request){
 const p=await authenticatedProfessional(request,"manage_availability");if(!p)return Response.json({error:"No autorizado"},{status:403});const url=new URL(request.url),id=url.searchParams.get("id"),kind=url.searchParams.get("kind")??"weekly",teacher=p.teacher.id;if(!id)return Response.json({error:"Falta horario"},{status:400});const db=adminCms(),table=kind==="slot"?"teacher_availability_slots":kind==="exception"?"teacher_availability_exceptions":"teacher_weekly_availability";if(kind==="slot"){const current=await db.from(table).select("starts_at,ends_at").eq("id",id).eq("teacher_id",teacher).maybeSingle();if(current.data&&await reserved(teacher,current.data.starts_at,current.data.ends_at))return Response.json({error:"No podés eliminar un horario con una solicitud pendiente o confirmada."},{status:409})}const r=await db.from(table).delete().eq("id",id).eq("teacher_id",teacher);return r.error?Response.json({error:r.error.message},{status:503}):Response.json({ok:true});
}
