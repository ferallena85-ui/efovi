"use client";
import Link from "next/link";
import { useState } from "react";
import { studentSupabase } from "../lib/student-supabase";
import { authRedirect } from "../lib/site-url";

function recoveryError(code?: string, message?: string) {
  const value = `${code ?? ""} ${message ?? ""}`.toLowerCase();
  if (value.includes("rate limit") || value.includes("rate_limit")) return "Se alcanzó temporalmente el límite de envío de emails. Esperá unos minutos antes de volver a intentarlo.";
  if (value.includes("redirect") || value.includes("configuration") || value.includes("config")) return "La recuperación no está configurada correctamente. Contactá al administrador de EFOVI.";
  if (value.includes("email") || value.includes("send") || value.includes("smtp")) return "Supabase no pudo enviar el email de recuperación. Intentá nuevamente más tarde.";
  return "No pudimos enviar el enlace de recuperación. Intentá nuevamente más tarde.";
}

export function RecoveryForm() {
  const [email,setEmail]=useState(""),[sent,setSent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  async function submit(event:React.FormEvent){
    event.preventDefault();setBusy(true);setError("");setSent(false);
    const redirectTo=authRedirect("/auth/update-password");
    const result=await studentSupabase().auth.resetPasswordForEmail(email.trim().toLowerCase(),{redirectTo});
    setBusy(false);
    if(result.error){setError(recoveryError(result.error.code,result.error.message));return}
    setSent(true);
  }
  return <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl"><h1 className="text-3xl font-black text-violet-950">Recuperar contraseña</h1><p className="mt-3 text-slate-600">Te enviaremos un enlace seguro si existe una cuenta asociada.</p>{sent?<p className="mt-6 rounded-xl bg-violet-50 p-4 font-bold text-violet-900">Solicitud procesada. Revisá tu correo y la carpeta de spam para continuar.</p>:<><label className="mt-6 block font-bold">Email<input type="email" required value={email} onChange={(event)=>setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-violet-200 px-4 py-3"/></label><button disabled={busy} className="mt-5 w-full rounded-full bg-violet-800 px-5 py-3 font-black text-white disabled:opacity-50">{busy?"Enviando…":"Enviar enlace"}</button></>}{error?<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 font-bold text-red-800">{error}</p>:null}<Link href="/ingresar" className="mt-6 block text-center font-bold text-violet-800">Volver a ingresar</Link></form>;
}
