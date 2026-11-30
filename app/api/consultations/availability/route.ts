import { adminCms } from "../../../lib/supabase-cms";
import { authenticatedStudent } from "../../../lib/student-auth";
import { getMembershipSettings, hasEfoviMembership } from "../../../lib/membership";

const ymdIn=(date:Date,timezone:string)=>new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
const weekdayFor=(ymd:string)=>new Date(`${ymd}T12:00:00-03:00`).getUTCDay();

export async function GET(request:Request){
  const url=new URL(request.url),teacherId=url.searchParams.get("teacher")??"",modality=url.searchParams.get("modality")??"virtual",db=adminCms();
  if(!["virtual","presencial"].includes(modality))return Response.json({error:"La modalidad indicada no es válida.",code:"INVALID_MODALITY"},{status:400});
  const teacher=await db.from("cms_teachers").select("id,name,consultations_enabled,consultation_modalities,agenda_timezone,minimum_notice_hours,virtual_duration_minutes,in_person_duration_minutes,virtual_fee_ars,in_person_fee_ars,professional_access_active,professional_suspended_at").eq("id",teacherId).eq("active",true).eq("status","published").is("deleted_at",null).maybeSingle();
  if(teacher.error)return Response.json({error:"No pudimos consultar la configuración profesional.",code:"TEACHER_LOOKUP_FAILED"},{status:503});
  if(!teacher.data||!teacher.data.consultations_enabled||!teacher.data.professional_access_active||teacher.data.professional_suspended_at)return Response.json({error:"Este profesional no tiene habilitada la recepción de consultas.",code:"CONSULTATIONS_DISABLED"},{status:404});
  if(!teacher.data.consultation_modalities?.includes(modality))return Response.json({error:`La modalidad ${modality==="virtual"?"online":"presencial"} no está habilitada por el profesional.`,code:"MODALITY_DISABLED"},{status:409});
  const timezone=teacher.data.agenda_timezone||"America/Argentina/Buenos_Aires",today=ymdIn(new Date(),timezone);
  const horizon=new Date(Date.now()+46*86400000).toISOString();
  const [weekly,exceptions,generated,busy,reschedules]=await Promise.all([
    db.from("teacher_weekly_availability").select("weekday,start_time,end_time").eq("teacher_id",teacherId).eq("modality",modality).eq("active",true),
    db.from("teacher_availability_exceptions").select("exception_date,exception_type,start_time,end_time,modality").eq("teacher_id",teacherId).gte("exception_date",today),
    db.from("teacher_availability_slots").select("starts_at,ends_at").eq("teacher_id",teacherId).eq("modality",modality).eq("active",true).gte("starts_at",new Date().toISOString()).lt("starts_at",horizon),
    db.from("consultation_requests").select("starts_at,ends_at").eq("teacher_id",teacherId).in("status",["pending","confirmed"]).gte("starts_at",new Date().toISOString()),
    db.from("consultation_reschedule_requests").select("requested_starts_at,requested_ends_at").eq("teacher_id",teacherId).eq("status","pending").gte("requested_starts_at",new Date().toISOString()),
  ]);
  if(weekly.error||exceptions.error||generated.error||busy.error||reschedules.error){console.error("public_availability_load_failed",{teacher:teacherId.slice(0,8),weekly:weekly.error?.message,exceptions:exceptions.error?.message,generated:generated.error?.message,busy:busy.error?.message,reschedules:reschedules.error?.message});return Response.json({error:"No pudimos leer la agenda. Intentá nuevamente.",code:"AVAILABILITY_READ_FAILED"},{status:503});}
  const duration=modality==="virtual"?teacher.data.virtual_duration_minutes:teacher.data.in_person_duration_minutes,notice=teacher.data.minimum_notice_hours*3600000,slots:string[]=[];
  for(let day=0;day<45;day++){
    const ymd=ymdIn(new Date(Date.now()+day*86400000+12*3600000),timezone),weekday=weekdayFor(ymd);
    const dayExceptions=(exceptions.data??[]).filter(item=>item.exception_date===ymd&&(!item.modality||item.modality===modality));
    if(dayExceptions.some(item=>item.exception_type==="blocked"&&!item.start_time))continue;
    const ranges=[
      ...(weekly.data??[]).filter(item=>item.weekday===weekday).map(item=>({start_time:item.start_time,end_time:item.end_time})),
      ...dayExceptions.filter(item=>item.exception_type==="available"&&item.start_time&&item.end_time).map(item=>({start_time:item.start_time!,end_time:item.end_time!})),
    ];
    for(const range of ranges){
      const[startHour,startMinute]=range.start_time.split(":").map(Number),[endHour,endMinute]=range.end_time.split(":").map(Number);
      for(let minutes=startHour*60+startMinute;minutes+duration<=endHour*60+endMinute;minutes+=duration){
        const blocked=dayExceptions.some(item=>item.exception_type==="blocked"&&item.start_time&&item.end_time&&minutes>=Number(item.start_time.slice(0,2))*60+Number(item.start_time.slice(3,5))&&minutes<Number(item.end_time.slice(0,2))*60+Number(item.end_time.slice(3,5)));
        if(blocked)continue;
        const iso=new Date(`${ymd}T${String(Math.floor(minutes/60)).padStart(2,"0")}:${String(minutes%60).padStart(2,"0")}:00-03:00`).toISOString(),end=new Date(new Date(iso).getTime()+duration*60000);
        if(new Date(iso).getTime()<Date.now()+notice)continue;
        if((busy.data??[]).some(item=>new Date(item.starts_at)<end&&new Date(item.ends_at)>new Date(iso))||(reschedules.data??[]).some(item=>new Date(item.requested_starts_at)<end&&new Date(item.requested_ends_at)>new Date(iso)))continue;
        if(!slots.includes(iso))slots.push(iso);
      }
    }
  }
  for(const item of generated.data??[]){const start=new Date(item.starts_at),end=new Date(item.ends_at),ymd=ymdIn(start,timezone),clock=new Intl.DateTimeFormat("en-GB",{timeZone:timezone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(start).split(":").map(Number),minutes=clock[0]*60+clock[1],dayExceptions=(exceptions.data??[]).filter(value=>value.exception_date===ymd&&(!value.modality||value.modality===modality)),blocked=dayExceptions.some(value=>value.exception_type==="blocked"&&(!value.start_time||minutes>=Number(value.start_time.slice(0,2))*60+Number(value.start_time.slice(3,5))&&minutes<Number(value.end_time!.slice(0,2))*60+Number(value.end_time!.slice(3,5))));if(!blocked&&start.getTime()>=Date.now()+notice&&!(busy.data??[]).some(value=>new Date(value.starts_at)<end&&new Date(value.ends_at)>start)&&!(reschedules.data??[]).some(value=>new Date(value.requested_starts_at)<end&&new Date(value.requested_ends_at)>start)&&!slots.includes(item.starts_at))slots.push(item.starts_at)}
  const standardFee=Number(modality==="virtual"?teacher.data.virtual_fee_ars:teacher.data.in_person_fee_ars),user=await authenticatedStudent(request),settings=await getMembershipSettings(),member=user?await hasEfoviMembership(user.id):false,discountPercent=member?settings.consultation_discount_percent:0,discountAmount=member?Math.round(standardFee*discountPercent)/100:0,fee=Math.max(0,standardFee-discountAmount);
  return Response.json({teacher:{id:teacher.data.id,name:teacher.data.name,modality,fee:Number.isFinite(fee)?fee:null,standardFee:Number.isFinite(standardFee)?standardFee:null,discountPercent,duration,timezone,member},slots:slots.sort().slice(0,240),message:slots.length?null:"La modalidad está habilitada, pero todavía no hay horarios libres configurados."});
}
