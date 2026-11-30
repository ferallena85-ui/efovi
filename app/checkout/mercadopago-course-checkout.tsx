"use client";

import Image from "next/image";
import Link from "next/link";
import { initMercadoPago, Payment } from "@mercadopago/sdk-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { studentSupabase } from "../lib/student-supabase";
import type { CheckoutProduct } from "./checkout-data";
import { formatCheckoutPrice } from "./checkout-data";

type Intent = { paymentId: string; amount: number; currency: string };
let initializedKey = "";

export function MercadoPagoCourseCheckout({ product, publicKey }: { product: CheckoutProduct; publicKey: string }) {
  const router = useRouter();
  const [intent, setIntent] = useState<Intent | null>(null);
  const [error, setError] = useState("");
  const tokenRef = useRef("");
  useEffect(() => {
    let active = true;
    if (publicKey && initializedKey !== publicKey) { initMercadoPago(publicKey, { locale: "es-AR" }); initializedKey = publicKey; }
    void studentSupabase().auth.getSession().then(async ({ data }) => {
      const token = data.session?.access_token;
      if (!token) { router.replace(`/ingresar?checkout=${encodeURIComponent(product.slug)}`); return; }
      tokenRef.current = token;
      const response = await fetch("/api/payments/mercadopago/course", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ slug: product.slug }) });
      const body = await response.json().catch(() => ({}));
      if (!active) return;
      if (!response.ok) { setError(body.error ?? "No pudimos iniciar el pago."); if (body.destination) router.replace(body.destination); return; }
      setIntent(body);
    });
    return () => { active = false; };
  }, [product.slug, publicKey, router]);

  return <main className="min-h-screen bg-[#fbf9ff] px-4 py-8 text-slate-700 sm:px-6 sm:py-12 lg:px-8"><div className="mx-auto max-w-7xl">
    <Link href={`/cursos/${product.slug}`} className="inline-flex min-h-11 items-center text-sm font-black text-violet-800">← Volver</Link>
    <header className="mt-4"><p className="text-xs font-black uppercase tracking-[.22em] text-violet-600">Pago seguro EFOVI</p><h1 className="mt-3 text-4xl font-black text-violet-950 sm:text-5xl">Comprar curso</h1><p className="mt-3 text-lg text-slate-600">Completá el pago con Mercado Pago para habilitar el acceso en tu cuenta.</p></header>
    <div className="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(320px,2fr)]">
      <section className="order-2 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-8 lg:order-1">
        <h2 className="text-2xl font-black text-violet-950">Pago con Mercado Pago</h2>
        <p className="mt-2 text-sm text-slate-500">Los datos de tu tarjeta son procesados directamente por Mercado Pago y no se almacenan en EFOVI.</p>
        {error ? <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">{error}</div> : null}
        {!publicKey ? <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm font-bold text-amber-900">El medio de pago todavía no está configurado.</div> : null}
        {publicKey && !intent && !error ? <p className="mt-8 text-sm font-bold text-violet-800">Preparando el pago seguro…</p> : null}
        {publicKey && intent ? <div className="mt-6"><Payment
          initialization={{ amount: intent.amount }}
          customization={{ paymentMethods: { creditCard: "all", debitCard: "all", mercadoPago: "all" } }}
          onSubmit={async ({ formData, paymentType }) => {
            setError("");
            const response = await fetch("/api/payments/mercadopago/course/process", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${tokenRef.current}` }, body: JSON.stringify({ paymentId: intent.paymentId, paymentType, formData }) });
            const body = await response.json().catch(() => ({}));
            if (!response.ok) { setError(body.error ?? "No pudimos procesar el pago."); throw new Error(body.error ?? "Payment rejected"); }
            const screen = body.status === "approved" ? "exito" : body.status === "rejected" ? "rechazado" : "pendiente";
            router.push(`/checkout/${screen}?tipo=curso&slug=${encodeURIComponent(product.slug)}&payment=${encodeURIComponent(intent.paymentId)}`);
          }}
          onError={(brickError) => { console.error("[mercadopago:brick]", brickError); setError("No pudimos cargar o procesar Mercado Pago. Intentá nuevamente."); }}
        /></div> : null}
      </section>
      <aside className="order-1 rounded-2xl border border-violet-200 bg-white p-5 shadow-xl shadow-violet-950/8 lg:sticky lg:top-24 lg:order-2 sm:p-7">
        {product.image ? <div className="relative aspect-video overflow-hidden rounded-xl"><Image src={product.image} alt={product.name} fill sizes="(max-width:1023px) 100vw,38vw" className="object-cover" /></div> : null}
        <p className="mt-5 text-xs font-black uppercase tracking-[.18em] text-violet-600">Curso online</p><h2 className="mt-2 text-2xl font-black text-violet-950">{product.name}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{product.description}</p>
        <div className="my-6 h-px bg-violet-100"/><div className="flex items-end justify-between"><span className="font-bold">Total</span><strong className="text-3xl font-black text-violet-950">{formatCheckoutPrice(product)}</strong></div><p className="mt-2 text-right text-xs text-slate-500">Pago único · acceso permanente</p>
      </aside>
    </div>
  </div></main>;
}
