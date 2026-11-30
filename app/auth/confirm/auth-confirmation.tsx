"use client";

import Link from "next/link";
import type { EmailOtpType } from "@supabase/supabase-js";
import { FormEvent, useEffect, useState } from "react";
import { authRedirect } from "../../lib/site-url";
import { studentSupabase } from "../../lib/student-supabase";

type State = "checking" | "success" | "error";

function friendlyConfirmationError(code?: string, message?: string) {
  const detail = `${code ?? ""} ${message ?? ""}`.toLowerCase();
  if (/expired|otp_expired|invalid|already|used/.test(detail)) {
    return "Este enlace ya fue utilizado o venció. Si ya confirmaste tu email, podés iniciar sesión; de lo contrario, solicitá uno nuevo.";
  }
  return "No pudimos confirmar este enlace. Si ya confirmaste tu email, podés iniciar sesión o solicitar un nuevo correo.";
}

export function AuthConfirmation({
  code,
  tokenHash,
  type,
  queryError,
  errorCode,
}: {
  code?: string;
  tokenHash?: string;
  type?: string;
  queryError?: string;
  errorCode?: string;
}) {
  const [state, setState] = useState<State>(queryError ? "error" : "checking");
  const [message, setMessage] = useState(
    queryError
      ? friendlyConfirmationError(errorCode, queryError)
      : "Estamos confirmando tu email…",
  );
  const [email, setEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  useEffect(() => {
    if (queryError) return;
    let active = true;
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const client = studentSupabase();

    async function confirm() {
      let error: Error | null = null;
      let confirmed = false;

      if (code) {
        const result = await client.auth.exchangeCodeForSession(code);
        error = result.error;
        confirmed = Boolean(result.data.session);
      } else if (tokenHash && type) {
        const result = await client.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType });
        error = result.error;
        confirmed = Boolean(result.data.session ?? result.data.user);
      } else if (hash.get("error") || hash.get("error_description")) {
        error = new Error(hash.get("error_description") ?? hash.get("error") ?? "Enlace inválido");
      } else if (hash.get("access_token") && hash.get("refresh_token")) {
        const result = await client.auth.setSession({
          access_token: hash.get("access_token")!,
          refresh_token: hash.get("refresh_token")!,
        });
        error = result.error;
        confirmed = Boolean(result.data.session);
      } else {
        const result = await client.auth.getSession();
        error = result.error;
        confirmed = Boolean(result.data.session);
      }

      if (!active) return;
      if (error || !confirmed) {
        setState("error");
        setMessage(friendlyConfirmationError(undefined, error?.message));
      } else {
        setState("success");
        setMessage("Tu cuenta EFOVI fue activada correctamente.");
        window.history.replaceState({}, "", window.location.pathname);
      }
    }

    void confirm();
    return () => { active = false; };
  }, [code, tokenHash, type, queryError]);

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResending(true);
    setResendMessage("");
    const result = await studentSupabase().auth.resend({
      type: "signup",
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: authRedirect("/auth/confirm") },
    });
    setResending(false);
    if (result.error) {
      const rateLimited = result.error.status === 429 || /rate.?limit/i.test(result.error.message);
      setResendMessage(rateLimited
        ? "Alcanzaste temporalmente el límite de envíos. Esperá unos minutos e intentá nuevamente."
        : "No pudimos reenviar el correo. Revisá el email e intentá nuevamente.");
      return;
    }
    setResendMessage("Te enviamos un nuevo enlace de confirmación. Revisá también la carpeta de spam.");
  }

  return <section className="w-full max-w-xl rounded-3xl bg-white p-8 text-center shadow-xl sm:p-10">
    <p className="text-xs font-black uppercase tracking-[.2em] text-violet-700">Confirmación EFOVI</p>
    <div className="mx-auto mt-5 grid h-16 w-16 place-items-center rounded-full bg-violet-100 text-3xl" aria-hidden="true">{state === "checking" ? "…" : state === "success" ? "✓" : "!"}</div>
    <h1 className="mt-5 text-3xl font-black text-violet-950">{state === "checking" ? "Confirmando tu cuenta" : state === "success" ? "Email confirmado" : "No se pudo confirmar"}</h1>
    <p role="status" className="mt-4 leading-7 text-slate-600">{message}</p>
    <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
      {state === "success" ? <Link href="/ingresar" className="rounded-full bg-violet-800 px-6 py-3 font-black text-white">Ingresar a mi cuenta</Link> : null}
      {state === "error" ? <Link href="/ingresar" className="rounded-full bg-violet-100 px-6 py-3 font-black text-violet-950">Ya confirmé: iniciar sesión</Link> : null}
    </div>
    {state === "error" ? <form onSubmit={resend} className="mt-7 border-t border-violet-100 pt-6">
      <label className="block text-left text-sm font-bold text-violet-950">Email de tu cuenta
        <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-violet-200 px-4 py-3 outline-none focus:border-violet-600" placeholder="tu@email.com" />
      </label>
      <button disabled={resending} className="mt-4 min-h-11 rounded-full bg-violet-800 px-6 py-3 font-black text-white disabled:opacity-60">{resending ? "Enviando…" : "Reenviar email de confirmación"}</button>
      {resendMessage ? <p role="status" className="mt-3 text-sm text-slate-600">{resendMessage}</p> : null}
    </form> : null}
  </section>;
}
