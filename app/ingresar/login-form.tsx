"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { studentSupabase } from "../lib/student-supabase";
import { enrollFreeCourse } from "../lib/course-enrollment-client";

export function LoginForm({ enroll, next }: { enroll?: string; next?: string }) {
  const router = useRouter();
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identity, password }) });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.session) { setBusy(false); setError(body.error || "Usuario/email o contraseña incorrectos."); return; }
    const session = await studentSupabase().auth.setSession(body.session);
    setBusy(false);
    if (session.error) { setError("No se pudo iniciar la sesión."); return; }
    if (enroll) {
      try {
        await enrollFreeCourse(enroll, body.session.access_token);
        router.push(`/mi-espacio?enrolled=${encodeURIComponent(enroll)}#mis-cursos`); router.refresh(); return;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "No se pudo completar la inscripción."); return;
      }
    }
    router.push(next ?? "/mi-espacio"); router.refresh();
  }
  return <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl sm:p-10"><p className="text-xs font-black uppercase tracking-[.2em] text-violet-700">Mi cuenta EFOVI</p><h1 className="mt-3 text-4xl font-black text-violet-950">Ingresar</h1>{enroll?<p className="mt-4 rounded-xl bg-violet-50 p-3 text-sm font-bold text-violet-900">Ingresá para continuar automáticamente con tu inscripción.</p>:null}<label className="mt-7 block font-bold">Usuario o email<input type="text" required autoComplete="username" value={identity} onChange={(event)=>setIdentity(event.target.value)} className="mt-2 w-full rounded-xl border border-violet-200 px-4 py-3"/></label><label className="mt-4 block font-bold">Contraseña<input type="password" required autoComplete="current-password" value={password} onChange={(event)=>setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-violet-200 px-4 py-3"/></label>{error?<p className="mt-4 rounded-xl bg-red-50 p-3 font-bold text-red-800">{error}</p>:null}<button disabled={busy} className="mt-6 min-h-12 w-full rounded-full bg-violet-800 font-black text-white disabled:opacity-50">{busy?"Ingresando…":"Ingresar"}</button><div className="mt-6 space-y-2 text-center text-sm"><Link href="/recuperar-contrasena" className="block font-bold text-violet-800">¿Olvidaste tu contraseña?</Link><p>¿Todavía no tenés cuenta? <Link href={enroll?`/inscripcion?enroll=${encodeURIComponent(enroll)}`:"/inscripcion"} className="font-black text-violet-800">Inscribirme</Link></p></div></form>;
}
