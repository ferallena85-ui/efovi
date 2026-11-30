import { authenticatedStudent } from "../../lib/student-auth";
import { adminCms } from "../../lib/supabase-cms";
import { normalizeGoogleMeetUrl } from "../../lib/google-meet";
import { createClient } from "@supabase/supabase-js";
import { getMembershipSettings,hasEfoviMembership } from "../../lib/membership";

const select = "id,teacher_id,user_id,requester_name,modality,starts_at,ends_at,status,status_note,meeting_provider,meeting_url,meeting_access_enabled,student_hidden_at,rejected_at,reschedule_count,updated_at,teacher:cms_teachers(name,slug)";

function safeRow(row: Record<string, unknown>) {
  const canJoin = row.status === "confirmed" && row.modality === "virtual" && row.meeting_access_enabled === true;
  return { ...row, meeting_url: canJoin ? normalizeGoogleMeetUrl(row.meeting_url) : null };
}

export async function GET(request: Request) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ error: "No autorizado" }, { status: 401 });
  const db = adminCms();
  const [own, teacher, settings] = await Promise.all([
    db.from("consultation_requests").select(select).eq("user_id", user.id).order("starts_at", { ascending: false }),
    db.from("cms_teachers").select("id").eq("auth_user_id", user.id).is("deleted_at", null).maybeSingle(),
    db.from("consultation_settings").select("appointment_confirmed_message").eq("id", true).maybeSingle(),
  ]);
  if (own.error || teacher.error || settings.error) return Response.json({ error: own.error?.message ?? teacher.error?.message ?? settings.error?.message }, { status: 503 });
  let managed: Record<string, unknown>[] = [];
  if (teacher.data) {
    const result = await db.from("consultation_requests").select(select).eq("teacher_id", teacher.data.id).order("starts_at", { ascending: false });
    if (result.error) return Response.json({ error: result.error.message }, { status: 503 });
    managed = (result.data ?? []).map((row) => safeRow(row));
  }
  const localDay=new Date().toLocaleDateString("en-CA",{timeZone:"America/Argentina/Buenos_Aires"}),todayStart=new Date(`${localDay}T00:00:00-03:00`),rejectLimit=Date.now()-7*86400000;
  const visible=(own.data??[]).filter(row=>!row.student_hidden_at&&new Date(row.ends_at)>=todayStart&&(row.status!=="rejected"||new Date(row.rejected_at??row.updated_at??0).getTime()>=rejectLimit));
  const ids=visible.map(row=>row.id),reschedules=ids.length?await db.from("consultation_reschedule_requests").select("id,consultation_id,original_starts_at,requested_starts_at,requested_ends_at,status,response_note").in("consultation_id",ids).order("created_at",{ascending:false}):{data:[],error:null};
  return Response.json({ consultations: visible.map((row) => ({...safeRow(row),reschedule:(reschedules.data??[]).find(item=>item.consultation_id===row.id)??null})), managed, confirmedMessage: settings.data?.appointment_confirmed_message ?? "Tu turno fue confirmado por el profesional." });
}

export async function POST(request: Request) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ error: "Iniciá sesión para solicitar un turno." }, { status: 401 });

  const body = await request.json().catch(() => null) as {
    teacherId?: string; name?: string; email?: string; modality?: string;
    startsAt?: string; reason?: string; consent?: boolean;
  } | null;
  if (!body?.teacherId || !body.name || !body.email || !body.startsAt) {
    return Response.json({ error: "Completá los datos de la solicitud." }, { status: 400 });
  }

  const authorization = request.headers.get("authorization") ?? "";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    console.error("consultation_booking_configuration_missing");
    return Response.json({ error: "El servicio de reservas no está disponible temporalmente." }, { status: 503 });
  }

  const db = adminCms();
  const teacher = await db.from("cms_teachers")
    .select("virtual_fee_ars,in_person_fee_ars")
    .eq("id", body.teacherId)
    .maybeSingle();
  if (teacher.error) {
    console.error("consultation_teacher_lookup_failed", { code: teacher.error.code });
    return Response.json({ error: "No pudimos validar al profesional." }, { status: 503 });
  }
  if (!teacher.data) return Response.json({ error: "Profesional inexistente." }, { status: 404 });

  // This RPC uses auth.uid(). It must run with the validated student's bearer
  // token, not the service-role client, or PostgreSQL sees a null auth.uid().
  const userDb = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const created = await userDb.rpc("create_consultation_request", {
    p_teacher_id: body.teacherId,
    p_requester_name: body.name,
    p_requester_email: body.email,
    p_modality: body.modality,
    p_starts_at: body.startsAt,
    p_reason: body.reason ?? "",
    p_consent: body.consent === true,
  });
  if (created.error) {
    const message = created.error.message;
    console.warn("consultation_booking_rpc_failed", { code: created.error.code, reason: message });
    if (message.includes("AUTH_REQUIRED")) return Response.json({ error: "Tu sesión venció. Volvé a ingresar para solicitar el turno." }, { status: 401 });
    if (message.includes("SLOT_UNAVAILABLE") || message.includes("MINIMUM_NOTICE")) return Response.json({ error: "Ese horario ya no está disponible." }, { status: 409 });
    if (message.includes("TEACHER_UNAVAILABLE") || message.includes("MODALITY_UNAVAILABLE")) return Response.json({ error: "El profesional no recibe solicitudes en esa modalidad." }, { status: 409 });
    if (message.includes("CONSENT_REQUIRED")) return Response.json({ error: "Necesitamos tu consentimiento para gestionar la solicitud." }, { status: 400 });
    return Response.json({ error: "No pudimos guardar la solicitud." }, { status: 503 });
  }

  const standardFee = Number(body.modality === "virtual" ? teacher.data.virtual_fee_ars : teacher.data.in_person_fee_ars);
  const [member,plan]=await Promise.all([hasEfoviMembership(user.id),getMembershipSettings()]);
  const discountPercent=member?plan.consultation_discount_percent:0,discountAmount=Math.round(standardFee*discountPercent)/100,fee=Math.max(0,standardFee-discountAmount);
  const feeUpdate = await db.from("consultation_requests")
    .update({ quoted_fee_ars: fee,standard_fee_ars:standardFee,membership_discount_percent:discountPercent,discount_amount_ars:discountAmount,final_fee_ars:fee })
    .eq("id", created.data.id)
    .eq("user_id", user.id);
  if (feeUpdate.error) console.warn("consultation_fee_update_failed", { reservation: created.data.id, code: feeUpdate.error.code });
  const settings = await db.from("consultation_settings").select("request_confirmation_message").eq("id", true).maybeSingle();
  return Response.json({ ok: true, id: created.data.id, confirmationMessage: settings.data?.request_confirmation_message ?? "Tu solicitud de consulta fue enviada correctamente." }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null) as { id?: string; action?:string; startsAt?:string; meetingUrl?: string; meetingAccessEnabled?: boolean } | null;
  if (!body?.id) return Response.json({ error: "Falta la reserva." }, { status: 400 });
  const db = adminCms();
  if(body.action==="hide"){
    const result=await db.from("consultation_requests").update({student_hidden_at:new Date().toISOString()}).eq("id",body.id).eq("user_id",user.id).eq("status","rejected").select("id").maybeSingle();
    return result.error?Response.json({error:result.error.message},{status:503}):result.data?Response.json({ok:true}):Response.json({error:"La consulta no se puede ocultar."},{status:409});
  }
  if(body.action==="reschedule"){
    if(!body.startsAt)return Response.json({error:"Elegí un nuevo horario."},{status:400});
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;if(!url||!key)return Response.json({error:"Servicio no disponible."},{status:503});
    const client=createClient(url,key,{global:{headers:{Authorization:request.headers.get("authorization")??""}},auth:{persistSession:false,autoRefreshToken:false}}),result=await client.rpc("request_consultation_reschedule",{p_consultation_id:body.id,p_starts_at:body.startsAt});
    if(result.error){const message=result.error.message;return Response.json({error:message.includes("RESCHEDULE_LIMIT")?"Este turno ya fue reprogramado o tiene una solicitud pendiente.":message.includes("SLOT_UNAVAILABLE")?"Ese horario ya no está disponible.":"No pudimos solicitar la reprogramación."},{status:message.includes("NOT_FOUND")?404:409})}return Response.json({ok:true,reschedule:result.data},{status:201});
  }
  const meetingUrl = normalizeGoogleMeetUrl(body.meetingUrl);
  if (body.meetingUrl?.trim() && !meetingUrl) return Response.json({ error: "Ingresá una URL válida de https://meet.google.com (por ejemplo, abc-defg-hij)." }, { status: 400 });
  const teacher = await db.from("cms_teachers").select("id").eq("auth_user_id", user.id).is("deleted_at", null).maybeSingle();
  if (teacher.error || !teacher.data) return Response.json({ error: "No estás autorizado para gestionar esta reserva." }, { status: 403 });
  const reservation = await db.from("consultation_requests").select("id,modality,status,meeting_url").eq("id", body.id).eq("teacher_id", teacher.data.id).maybeSingle();
  if (reservation.error || !reservation.data) return Response.json({ error: "Reserva no encontrada." }, { status: 404 });
  if (reservation.data.modality !== "virtual") return Response.json({ error: "Las consultas presenciales no utilizan Google Meet." }, { status: 400 });
  const resultingUrl = body.meetingUrl === undefined ? normalizeGoogleMeetUrl(reservation.data.meeting_url) : meetingUrl;
  const enableAccess = body.meetingAccessEnabled === true;
  if (enableAccess && (reservation.data.status !== "confirmed" || !resultingUrl)) return Response.json({ error: "Confirmá el turno y guardá un enlace válido antes de habilitar el acceso." }, { status: 409 });
  const update = await db.from("consultation_requests").update({ meeting_url: resultingUrl, meeting_provider: resultingUrl ? "google_meet" : null, meeting_access_enabled: enableAccess, updated_at: new Date().toISOString() }).eq("id", body.id).select(select).single();
  return update.error ? Response.json({ error: update.error.message }, { status: 503 }) : Response.json(safeRow(update.data));
}

