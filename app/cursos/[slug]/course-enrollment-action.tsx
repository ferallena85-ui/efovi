"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { studentSupabase } from "../../lib/student-supabase";
import { enrollFreeCourse } from "../../lib/course-enrollment-client";
import { validateStoredStudentSession } from "../../lib/student-session-client";

export function CourseEnrollmentAction({ slug, isFree, paidHref }: { slug: string; isFree: boolean; paidHref: string }) {
  const router = useRouter();
  const [enrolled, setEnrolled] = useState(false);
  const [paymentPending, setPaymentPending] = useState(false);
  const [membershipActive, setMembershipActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void studentSupabase().auth.getSession().then(async ({ data }) => {
      const token = data.session?.access_token;
      if (!token) return;
      const response = await fetch(`/api/courses/${encodeURIComponent(slug)}/enroll`, { headers: { authorization: `Bearer ${token}` } });
      const body = await response.json().catch(() => ({}));
      if (response.status === 401) await studentSupabase().auth.signOut({ scope: "local" });
      if (active && response.ok) { setEnrolled(Boolean(body.enrolled)); setMembershipActive(Boolean(body.membershipActive)); setPaymentPending(Boolean(body.paymentPending)); }
    });
    return () => { active = false; };
  }, [slug]);
  async function act() {
    if (enrolled) return router.push(`/cursos/${slug}/aula`);
    if (!isFree && !membershipActive) return router.push(paidHref);
    setBusy(true); setError("");
    const validation = await validateStoredStudentSession();
    if (!validation.valid) { router.push(`/ingresar?enroll=${encodeURIComponent(slug)}`); return; }
    try { await enrollFreeCourse(slug, validation.accessToken); router.push(`/mi-espacio?enrolled=${encodeURIComponent(slug)}#mis-cursos`); }
    catch (cause) { setBusy(false); setError(cause instanceof Error ? cause.message : "No pudimos completar la inscripción."); }
  }
  const label = busy ? "Inscribiendo…" : enrolled ? "Continuar curso" : paymentPending ? "Pago pendiente" : isFree ? "Comenzar gratis" : "Comprar curso";
  const actionLabel=membershipActive&&!enrolled?"APUNTARME":label;
  return <div className="w-full lg:w-auto"><button type="button" disabled={busy} onClick={() => void act()} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-black text-violet-950 disabled:opacity-60 lg:w-auto">{actionLabel}</button>{error ? <p className="mt-3 max-w-sm text-sm font-bold text-red-100">{error}</p> : null}</div>;
}
