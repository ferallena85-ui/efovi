"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { membershipPlans } from "./membership-plans";
import { studentSupabase } from "../lib/student-supabase";
import { enrollFreeCourse } from "../lib/course-enrollment-client";
import { validateStoredStudentSession } from "../lib/student-session-client";

type Form = { firstName: string; lastName: string; email: string; phone: string; country: string; province: string; city: string; password: string; confirm: string; terms: boolean };
const initial: Form = { firstName: "", lastName: "", email: "", phone: "", country: "Argentina", province: "", city: "", password: "", confirm: "", terms: false };
const input = "mt-1 w-full rounded-xl border border-violet-200 bg-white px-4 py-3 outline-none focus:border-violet-600";

export function SignupForm({ enroll, contract = false }: { enroll?: string; contract?: boolean }) {
  const plan = membershipPlans[0];
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(false);
  const [existing, setExisting] = useState(false);
  const [checking, setChecking] = useState(true);
  const [showRegistration, setShowRegistration] = useState(Boolean(enroll));
  const attempted = useRef(false);
  const patch = (value: Partial<Form>) => setForm((current) => ({ ...current, ...value }));

  useEffect(() => { let active = true; void validateStoredStudentSession().then((result) => { if (active) { setExisting(result.valid); setChecking(false); } }); return () => { active = false; }; }, []);
  useEffect(() => { if (!checking && existing && contract && !attempted.current) { attempted.current = true; void subscribe(); } }, [checking, existing, contract]);

  async function subscribe(accessToken?: string) {
    setBusy(true); setError("");
    const token = accessToken ?? (await studentSupabase().auth.getSession()).data.session?.access_token;
    if (!token) { setBusy(false); setShowRegistration(true); return; }
    const response = await fetch("/api/membership", { method: "POST", headers: { authorization: `Bearer ${token}` } });
    const body = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) { setError(body.error ?? "No pudimos iniciar la contratación."); return; }
    if (body.checkoutUrl) { window.location.assign(body.checkoutUrl); return; }
    if (body.active) window.location.assign("/mi-espacio");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError("");
    if (form.password !== form.confirm) { setError("Las contraseñas no coinciden."); return; }
    if (!form.terms) { setError("Debés aceptar los términos y condiciones."); return; }
    setBusy(true);
    const response = await fetch("/api/auth/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { setBusy(false); setError(data.error || "No pudimos crear la cuenta."); return; }
    if (data.session) {
      await studentSupabase().auth.setSession(data.session);
      if (enroll) { try { await enrollFreeCourse(enroll, data.session.access_token); window.location.assign(`/mi-espacio?enrolled=${encodeURIComponent(enroll)}#mis-cursos`); return; } catch (cause) { setBusy(false); setError(cause instanceof Error ? cause.message : "No se pudo completar la inscripción."); return; } }
      await subscribe(data.session.access_token); return;
    }
    setBusy(false); setConfirmation(true);
  }

  if (checking) return <section className="mx-auto mt-10 max-w-2xl rounded-3xl bg-white p-9 text-center font-bold text-violet-900 shadow-xl">Verificando tu cuenta…</section>;
  if (confirmation) return <Message title="Revisá tu email" text="Tu cuenta fue creada. Confirmá tu email y luego iniciá sesión para continuar directamente con la contratación." href="/ingresar?next=%2Finscripcion%3Fcontratar%3D1" action="Ir a ingresar" />;

  return <div className="mt-10 space-y-8">
    <article className="mx-auto max-w-3xl rounded-[2rem] border border-violet-700 bg-[linear-gradient(145deg,#7622a6,#3b0d6b)] p-7 text-white shadow-xl shadow-violet-950/15 sm:p-10">
      <div className="text-center"><p className="text-xs font-black uppercase tracking-[.2em] text-violet-200">{plan.badge}</p><h2 className="mt-3 text-3xl font-black sm:text-4xl">MEMBRESÍA EFOVI</h2><p className="mt-4 text-4xl font-black">{plan.price} <span className="text-lg">/ MES</span></p></div>
      <ul className="mx-auto mt-7 max-w-xl space-y-3">{plan.benefits.map((benefit) => <li key={benefit.label} className="flex gap-3"><span aria-hidden="true" className="font-black text-violet-200">✓</span><span>{benefit.label}</span></li>)}</ul>
      {!showRegistration && <button type="button" disabled={busy} onClick={() => existing ? void subscribe() : setShowRegistration(true)} className="mx-auto mt-8 flex min-h-14 items-center justify-center rounded-full bg-white px-8 text-center font-black text-violet-950 transition hover:bg-violet-100 disabled:opacity-60">{busy ? "Procesando…" : "CONTRATAR MEMBRESÍA"}</button>}
    </article>
    {error ? <p role="alert" className="mx-auto max-w-2xl rounded-xl bg-red-50 p-4 font-bold text-red-800">{error}</p> : null}
    {showRegistration && !existing ? <form onSubmit={submit} className="mx-auto max-w-3xl space-y-7">
      <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8"><h2 className="text-2xl font-black">Creá tu cuenta para continuar</h2><p className="mt-2 text-slate-600">La intención de contratar quedará guardada y continuarás con Mercado Pago después de ingresar.</p><div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Nombre *"><input required value={form.firstName} onChange={(event) => patch({ firstName: event.target.value })} className={input} /></Field><Field label="Apellido *"><input required value={form.lastName} onChange={(event) => patch({ lastName: event.target.value })} className={input} /></Field>
        <Field label="Email *"><input required type="email" value={form.email} onChange={(event) => patch({ email: event.target.value })} className={input} /></Field><Field label="Teléfono"><input value={form.phone} onChange={(event) => patch({ phone: event.target.value })} className={input} /></Field>
        <Field label="País *"><select required value={form.country} onChange={(event) => patch({ country: event.target.value })} className={input}>{["Argentina", "Uruguay", "Chile", "Paraguay", "Bolivia", "Perú", "México", "España", "Otro"].map((country) => <option key={country}>{country}</option>)}</select></Field><Field label="Provincia / Estado"><input value={form.province} onChange={(event) => patch({ province: event.target.value })} className={input} /></Field>
        <label className="font-bold sm:col-span-2">Localidad<input value={form.city} onChange={(event) => patch({ city: event.target.value })} className={input} /></label>
        <Field label="Contraseña *"><input required minLength={8} type="password" autoComplete="new-password" value={form.password} onChange={(event) => patch({ password: event.target.value })} className={input} /></Field><Field label="Confirmar contraseña *"><input required minLength={8} type="password" autoComplete="new-password" value={form.confirm} onChange={(event) => patch({ confirm: event.target.value })} className={input} /></Field>
      </div><label className="mt-5 flex gap-3"><input type="checkbox" checked={form.terms} onChange={(event) => patch({ terms: event.target.checked })} className="mt-1 h-5 w-5 accent-violet-700" /><span>Acepto los términos y condiciones.</span></label>{error ? <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 font-bold text-red-800">{error}</p> : null}<button disabled={busy} className="mt-6 min-h-14 w-full rounded-full bg-violet-800 text-lg font-black text-white disabled:opacity-50">{busy ? "Creando cuenta…" : "Crear cuenta y continuar"}</button><p className="mt-5 text-center text-sm">¿Ya tenés cuenta? <Link href="/ingresar?next=%2Finscripcion%3Fcontratar%3D1" className="font-black text-violet-800">Ingresar y continuar</Link></p></div>
    </form> : null}
  </div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="font-bold">{label}{children}</label>; }
function Message({ title, text, href, action }: { title: string; text: string; href: string; action: string }) { return <section className="mx-auto mt-10 max-w-2xl rounded-3xl bg-white p-9 text-center shadow-xl"><p className="text-5xl">✓</p><h2 className="mt-4 text-4xl font-black">{title}</h2><p className="mt-5 leading-7 text-slate-600">{text}</p><Link href={href} className="mt-7 inline-flex rounded-full bg-violet-800 px-7 py-3 font-black text-white">{action}</Link></section>; }
