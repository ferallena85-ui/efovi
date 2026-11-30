/* eslint-disable @next/next/no-html-link-for-pages */
"use client";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { studentSupabase } from "../../../lib/student-supabase";

const timezone="America/Argentina/Buenos_Aires";
const dateKey=(value:string)=>new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value));

export function BookingClient({teacher}:{teacher:{id:string;name:string;modalities:string[]}}) {
  const [modality,setModality]=useState(teacher.modalities[0]??"");
  const [slots,setSlots]=useState<string[]>([]),[meta,setMeta]=useState<{fee:number|null;standardFee:number|null;discountPercent:number;duration:number;member:boolean}|null>(null);
  const [selectedDate,setSelectedDate]=useState(""),[selected,setSelected]=useState("");
  const [firstName,setFirstName]=useState(""),[lastName,setLastName]=useState(""),[email,setEmail]=useState(""),[reason,setReason]=useState("");
  const [consent,setConsent]=useState(false),[message,setMessage]=useState(""),[loading,setLoading]=useState(false);
  const [signedIn,setSignedIn]=useState<boolean|null>(null),[continueGuest,setContinueGuest]=useState(false),[sending,setSending]=useState(false);
  const [submitted,setSubmitted]=useState<{message:string;registered:boolean}|null>(null);
  const availableDates=useMemo(()=>[...new Set(slots.map(dateKey))],[slots]);
  const daySlots=selectedDate?slots.filter(slot=>dateKey(slot)===selectedDate):[];
  const loginHref=typeof window==="undefined"?"/ingresar":`/ingresar?next=${encodeURIComponent(window.location.pathname)}`;
  async function token(){return(await studentSupabase().auth.getSession()).data.session?.access_token}
  async function load(){
    if(!modality){setMessage("El profesional todavía no habilitó una modalidad de atención.");return}
    setLoading(true);setMessage("");setSlots([]);setSelectedDate("");setSelected("");
    const accessToken=await token();setSignedIn(Boolean(accessToken));
    const response=await fetch(`/api/consultations/availability?teacher=${teacher.id}&modality=${modality}`,{headers:accessToken?{authorization:`Bearer ${accessToken}`}:{},cache:"no-store"});
    const json=await response.json().catch(()=>({error:"No pudimos leer la agenda."}));setLoading(false);
    if(!response.ok){setMeta(null);setMessage(json.error);return}
    setSlots(json.slots??[]);setMeta({fee:json.teacher.fee,standardFee:json.teacher.standardFee,discountPercent:json.teacher.discountPercent??0,duration:json.teacher.duration,member:json.teacher.member===true});setMessage(json.message??"");
    if(accessToken){const user=(await studentSupabase().auth.getUser()).data.user;setEmail(user?.email??"");setFirstName(String(user?.user_metadata?.first_name??""));setLastName(String(user?.user_metadata?.last_name??""));}
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect,react-hooks/exhaustive-deps
  useEffect(()=>{void load()},[modality]);
  async function submit(event:FormEvent){
    event.preventDefault();const accessToken=await token();setSending(true);setMessage("");
    const response=await fetch(accessToken?"/api/consultations":"/api/consultations/guest",{method:"POST",headers:{...(accessToken?{authorization:`Bearer ${accessToken}`}:{}),"content-type":"application/json"},body:JSON.stringify({teacherId:teacher.id,name:`${firstName} ${lastName}`.trim(),email,modality,startsAt:selected,reason,consent,website:""})});
    const json=await response.json();setSending(false);if(!response.ok){setMessage(json.error);return}
    setSubmitted({message:json.confirmationMessage??"Tu solicitud de consulta fue enviada correctamente.",registered:Boolean(accessToken)});
  }
  return <main className="min-h-screen bg-[#fbf9ff] px-4 py-16"><div className="mx-auto max-w-3xl">
    <p className="font-black uppercase tracking-widest text-violet-700">Encuentros individuales</p><h1 className="mt-2 text-4xl font-black text-violet-950">Solicitar un turno con {teacher.name}</h1>
    {submitted?<section className="mt-8 rounded-3xl border border-violet-100 bg-white p-7 text-center shadow-lg sm:p-10"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl font-black text-emerald-700">✓</div><h2 className="mt-5 text-3xl font-black text-violet-950">¡Gracias por tu solicitud!</h2><p className="mx-auto mt-4 max-w-2xl whitespace-pre-line text-lg leading-8 text-slate-700">{submitted.message}</p><p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600">En breve el profesional revisará tu solicitud. Estate atento a tu correo electrónico, donde recibirás novedades sobre la confirmación de tu turno.</p><p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600"><b>Si tenés una cuenta en EFOVI</b>, también podés consultar el estado desde <b>Mi espacio → Mis consultas</b>.</p><div className="mt-7 flex flex-wrap justify-center gap-3">{submitted.registered?<a href="/mi-espacio#mis-consultas" className="inline-flex min-h-11 items-center rounded-full bg-violet-800 px-6 font-black text-white">Ir a Mi espacio</a>:null}<a href="/" className="inline-flex min-h-11 items-center rounded-full border border-violet-300 px-6 font-black text-violet-900">Volver al inicio</a></div></section>:null}
    {!submitted&&<>
    {signedIn===false&&!continueGuest?<section className="mt-8 grid gap-4 sm:grid-cols-2"><article className="rounded-3xl bg-white p-6 shadow-lg"><h2 className="text-xl font-black text-violet-950">Ingresar o crear cuenta</h2><p className="mt-2 text-sm text-slate-600">Podrás consultar el estado del turno desde Mi espacio.</p><a href={loginHref} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-violet-800 px-5 font-black text-white">Ingresar o registrarme</a></article><article className="rounded-3xl bg-violet-50 p-6"><h2 className="text-xl font-black text-violet-950">Continuar sin cuenta</h2><p className="mt-2 text-sm text-slate-600">Solicitá el turno como visitante sin crear un usuario.</p><button type="button" onClick={()=>setContinueGuest(true)} className="mt-5 min-h-11 rounded-full border border-violet-700 px-5 font-black text-violet-800">Continuar como visitante</button></article></section>:null}
    {(signedIn===true||continueGuest)&&<form onSubmit={submit} className="mt-8 space-y-5 rounded-3xl bg-white p-6 shadow-lg sm:p-8">
      <fieldset><legend className="font-bold">Modalidad</legend><div className="mt-2 grid grid-cols-2 gap-2">{teacher.modalities.map(value=><button type="button" key={value} onClick={()=>setModality(value)} className={`rounded-full p-3 font-black ${modality===value?"bg-violet-800 text-white":"bg-violet-100 text-violet-900"}`}>{value==="virtual"?"Online":"Presencial"}</button>)}</div></fieldset>
      {meta?<div className="rounded-xl bg-violet-50 p-4 font-bold"><p>Duración: {meta.duration} minutos · {meta.fee==null?"Tarifa a confirmar":`Tarifa: ARS ${meta.fee.toLocaleString("es-AR")}`}</p>{meta.member&&meta.discountPercent>0?<p className="mt-1 text-sm text-emerald-700">Miembro EFOVI: {meta.discountPercent}% OFF{meta.standardFee!=null?` sobre ARS ${meta.standardFee.toLocaleString("es-AR")}`:""}</p>:<p className="mt-1 text-sm text-slate-600">Tarifa habitual</p>}</div>:null}
      {loading?<p className="text-sm font-bold text-violet-700">Consultando agenda…</p>:null}
      {availableDates.length?<fieldset><legend className="font-bold">Fecha disponible</legend><div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">{availableDates.map(date=><button type="button" key={date} onClick={()=>{setSelectedDate(date);setSelected("")}} className={`min-h-12 rounded-xl border p-2 text-sm font-bold ${selectedDate===date?"border-violet-800 bg-violet-800 text-white":"border-violet-200 bg-white text-violet-900"}`}>{new Date(`${date}T12:00:00-03:00`).toLocaleDateString("es-AR",{weekday:"short",day:"numeric",month:"short"})}</button>)}</div></fieldset>:null}
      {selectedDate?<fieldset><legend className="font-bold">Horario libre</legend><div className="mt-2 flex flex-wrap gap-2">{daySlots.map(slot=><button type="button" key={slot} onClick={()=>setSelected(slot)} className={`min-h-11 rounded-full border px-4 font-bold ${selected===slot?"border-violet-800 bg-violet-800 text-white":"border-violet-200 text-violet-900"}`}>{new Date(slot).toLocaleTimeString("es-AR",{timeZone:timezone,hour:"2-digit",minute:"2-digit"})}</button>)}</div></fieldset>:null}
      <input type="hidden" required value={selected}/>
      <div className="grid gap-4 sm:grid-cols-2"><label className="font-bold">Nombre<input required value={firstName} onChange={event=>setFirstName(event.target.value)} className="mt-1 w-full rounded-xl border p-3"/></label><label className="font-bold">Apellido<input required value={lastName} onChange={event=>setLastName(event.target.value)} className="mt-1 w-full rounded-xl border p-3"/></label></div>
      <label className="block font-bold">Correo<input required type="email" value={email} onChange={event=>setEmail(event.target.value)} className="mt-1 w-full rounded-xl border p-3"/></label><label className="block font-bold">Motivo de consulta<textarea value={reason} onChange={event=>setReason(event.target.value)} className="mt-1 min-h-24 w-full rounded-xl border p-3"/></label>
      <label className="flex gap-3 text-sm"><input required type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/> Acepto que EFOVI utilice estos datos para gestionar esta solicitud y su comunicación.</label>
      <button disabled={!selected||sending} className="min-h-12 w-full rounded-full bg-violet-800 font-black text-white disabled:cursor-not-allowed disabled:opacity-40">{sending?"Enviando solicitud...":"Enviar solicitud"}</button>{message?<p className="rounded-xl bg-violet-50 p-4 font-bold">{message}</p>:null}
    </form>}</>}
  </div></main>;
}
