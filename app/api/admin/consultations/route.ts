import { getAdminSession } from "../../../lib/admin-auth";
import { normalizeGoogleMeetUrl } from "../../../lib/google-meet";
import { adminCms } from "../../../lib/supabase-cms";

const select = "id,teacher_id,user_id,requester_name,requester_email,modality,starts_at,ends_at,status,status_note,meeting_provider,meeting_url,meeting_access_enabled,teacher:cms_teachers(name,slug)";

export async function GET(request:Request) {
  if (!await getAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const db=adminCms(),teacher=new URL(request.url).searchParams.get("teacher");let query=db.from("consultation_requests").select(select).order("starts_at", { ascending: false });if(teacher)query=query.eq("teacher_id",teacher);const [result,settings]=await Promise.all([query,db.from("consultation_settings").select("request_confirmation_message,appointment_confirmed_message").eq("id",true).single()]);
  return result.error||settings.error ? Response.json({ error: result.error?.message??settings.error?.message }, { status: 503 }) : Response.json({ consultations: result.data ?? [],settings:settings.data });
}

export async function PATCH(request: Request) {
  if (!await getAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null) as { type?:string;id?: string; status?: string; meetingUrl?: string; meetingAccessEnabled?:boolean;statusNote?: string;requestConfirmationMessage?:string;appointmentConfirmedMessage?:string } | null;
  if(body?.type==="settings"){
    const requestMessage=body.requestConfirmationMessage?.trim(),confirmedMessage=body.appointmentConfirmedMessage?.trim();
    if(!requestMessage||!confirmedMessage)return Response.json({error:"Completá ambos mensajes de confirmación."},{status:400});
    const saved=await adminCms().from("consultation_settings").update({request_confirmation_message:requestMessage,appointment_confirmed_message:confirmedMessage,updated_at:new Date().toISOString()}).eq("id",true);
    return saved.error?Response.json({error:saved.error.message},{status:503}):Response.json({ok:true});
  }
  if (!body?.id) return Response.json({ error: "Falta la reserva." }, { status: 400 });
  const db = adminCms();
  const current = await db.from("consultation_requests").select("id,modality,status,meeting_url,meeting_access_enabled").eq("id", body.id).maybeSingle();
  if (current.error || !current.data) return Response.json({ error: "Reserva no encontrada." }, { status: 404 });
  const status = body.status ?? current.data.status;
  if (!["pending", "confirmed", "rejected", "cancelled", "completed"].includes(status)) return Response.json({ error: "Estado inválido." }, { status: 400 });
  const meetingUrl = normalizeGoogleMeetUrl(body.meetingUrl);
  if (body.meetingUrl?.trim() && !meetingUrl) return Response.json({ error: "El enlace debe ser una URL HTTPS válida de meet.google.com." }, { status: 400 });
  if (current.data.modality === "presencial" && body.meetingUrl?.trim()) return Response.json({ error: "Las consultas presenciales no utilizan Google Meet." }, { status: 400 });
  const changes: Record<string, unknown> = { status, status_note: body.statusNote?.trim() ?? "", updated_at: new Date().toISOString() };
  if (current.data.modality === "virtual") {
    const resultingUrl=body.meetingUrl===undefined?normalizeGoogleMeetUrl(current.data.meeting_url):meetingUrl;
    const accessEnabled=body.meetingAccessEnabled===undefined?current.data.meeting_access_enabled:body.meetingAccessEnabled===true;
    if(accessEnabled&&(status!=="confirmed"||!resultingUrl))return Response.json({error:"Confirmá el turno y guardá un enlace válido antes de habilitar el acceso."},{status:409});
    changes.meeting_url = resultingUrl;
    changes.meeting_provider = resultingUrl ? "google_meet" : null;
    changes.meeting_access_enabled = status==="confirmed"?accessEnabled:false;
  }
  if (status === "confirmed") changes.confirmed_at = new Date().toISOString();
  if (status === "cancelled") changes.cancelled_at = new Date().toISOString();
  if (status === "completed") changes.completed_at = new Date().toISOString();
  const result = await db.from("consultation_requests").update(changes).eq("id", body.id).select(select).single();
  return result.error ? Response.json({ error: result.error.message }, { status: 503 }) : Response.json(result.data);
}

