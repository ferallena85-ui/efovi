"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { formatCheckoutPrice, type CheckoutProduct } from "./checkout-data";

type PaymentMethod = "mercado_pago" | "bank_transfer" | "international";

const paymentMethods = [
  { id: "mercado_pago" as const, title: "Mercado Pago", description: "Tarjetas, débito y saldo disponible", note: "Pago seguro y acreditación automática", argentinaOnly: true },
  { id: "bank_transfer" as const, title: "Transferencia bancaria", description: "Transferí y adjuntá tu comprobante", note: "La habilitación se realiza después de validar el pago", argentinaOnly: true },
  { id: "international" as const, title: "Tarjeta internacional / PayPal", description: "Pagá de forma segura desde el exterior", note: "Integración internacional próximamente", argentinaOnly: false },
];

export function CheckoutForm({ product }: { product: CheckoutProduct }) {
  const router = useRouter();
  const [country, setCountry] = useState("Argentina");
  const [method, setMethod] = useState<PaymentMethod>("mercado_pago");
  const [accepted, setAccepted] = useState(false);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);
  const availableMethods = useMemo(
    () => paymentMethods.filter((item) => country === "Argentina" || !item.argentinaOnly),
    [country],
  );

  function changeCountry(value: string) {
    setCountry(value);
    if (value !== "Argentina") setMethod("international");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accepted || (method === "bank_transfer" && !receipt)) return;
    const status = method === "bank_transfer" ? "pendiente" : "exito";
    router.push(`/checkout/${status}?tipo=${product.type}&slug=${product.slug}`);
  }

  const actionLabel = method === "mercado_pago"
    ? "Continuar con Mercado Pago"
    : method === "bank_transfer" ? "Enviar comprobante" : "Continuar al pago";

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#fbf9ff] px-4 py-8 text-slate-700 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link href={product.type === "curso" ? `/cursos/${product.slug}` : "/inscripcion"} className="inline-flex min-h-11 items-center text-sm font-black text-violet-800 hover:text-violet-950">← Volver</Link>
        <div className="mt-4 text-center lg:text-left">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-violet-600">Inscripción segura EFOVI</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-violet-950 sm:text-5xl">Finalizar inscripción</h1>
          <p className="mt-3 text-lg text-slate-600">Estás a un paso de comenzar tu formación.</p>
        </div>

        <form onSubmit={submit} className="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(320px,2fr)]">
          <div className="order-2 space-y-7 lg:order-1">
            <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm shadow-violet-950/5 sm:p-8">
              <h2 className="text-2xl font-black text-violet-950"><span className="mr-2 text-violet-500">1.</span> Tus datos</h2>
              <p className="mt-2 text-sm text-slate-500">Completá los datos de la persona que realizará la formación.</p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field label="Nombre y apellido"><input required autoComplete="name" className="checkout-input" placeholder="Tu nombre completo" /></Field>
                <Field label="Correo electrónico"><input required type="email" autoComplete="email" className="checkout-input" placeholder="nombre@correo.com" /></Field>
                <Field label="País"><select value={country} onChange={(event) => changeCountry(event.target.value)} className="checkout-input"><option>Argentina</option><option>Uruguay</option><option>Chile</option><option>México</option><option>España</option><option>Estados Unidos</option><option>Otro país</option></select></Field>
                <Field label="Documento"><input required inputMode="numeric" className="checkout-input" placeholder="DNI / documento" /></Field>
              </div>
            </section>

            <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm shadow-violet-950/5 sm:p-8">
              <h2 className="text-2xl font-black text-violet-950"><span className="mr-2 text-violet-500">2.</span> Forma de pago</h2>
              <div className="mt-6 space-y-3">
                {availableMethods.map((item) => (
                  <label key={item.id} className={`block cursor-pointer rounded-xl border p-4 transition sm:p-5 ${method === item.id ? "border-violet-600 bg-violet-50 ring-2 ring-violet-200" : "border-violet-100 hover:border-violet-300"}`}>
                    <span className="flex items-start gap-3"><input type="radio" name="payment" value={item.id} checked={method === item.id} onChange={() => setMethod(item.id)} className="mt-1 h-4 w-4 accent-violet-700" /><span><strong className="block text-base text-violet-950">{item.title}</strong><span className="mt-1 block text-sm text-slate-600">{item.description}</span><span className="mt-1 block text-xs text-slate-500">{item.note}</span></span></span>
                  </label>
                ))}
              </div>

              {method === "bank_transfer" ? (
                <div className="mt-5 rounded-xl border border-violet-200 bg-[#f7f1fc] p-5">
                  <h3 className="font-black text-violet-950">Datos para transferir</h3>
                  <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 text-sm"><dt className="text-slate-500">Titular</dt><dd className="font-bold text-violet-950">EFOVI</dd><dt className="text-slate-500">Banco</dt><dd className="font-bold text-violet-950">XXXXXXXX</dd><dt className="text-slate-500">Alias</dt><dd className="font-bold text-violet-950">EFOVI.PAGOS</dd><dt className="text-slate-500">CBU</dt><dd className="break-all font-bold text-violet-950">XXXXXXXXXXXXXXXXXXXX</dd><dt className="text-slate-500">Importe</dt><dd className="font-black text-violet-950">{formatCheckoutPrice(product)}</dd></dl>
                  <button type="button" onClick={async () => { await navigator.clipboard.writeText("EFOVI.PAGOS"); setCopied(true); }} className="mt-5 min-h-11 rounded-full border border-violet-300 bg-white px-5 text-sm font-black text-violet-800">{copied ? "Alias copiado" : "Copiar alias"}</button>
                  <label className="mt-5 block"><span className="text-sm font-bold text-violet-950">Adjuntar comprobante</span><input type="file" accept=".jpg,.jpeg,.png,.pdf,application/pdf,image/jpeg,image/png" onChange={(event) => setReceipt(event.target.files?.[0] ?? null)} className="mt-2 block w-full rounded-xl border border-violet-200 bg-white p-3 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-violet-100 file:px-4 file:py-2 file:font-bold file:text-violet-900" /></label>
                  {receipt ? <p className="mt-2 break-all text-xs font-semibold text-violet-700">Archivo: {receipt.name}</p> : <p className="mt-2 text-xs text-slate-500">Formatos admitidos: JPG, PNG o PDF.</p>}
                </div>
              ) : null}

              <label className="mt-7 flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-violet-700" /><span>Acepto los <Link href="#" className="font-bold text-violet-800 underline">términos y condiciones</Link>.</span></label>
              <button type="submit" disabled={!accepted || (method === "bank_transfer" && !receipt)} className="mt-5 min-h-12 w-full rounded-full bg-[#5f168f] px-6 py-3 text-sm font-black text-white transition hover:bg-[#3b0d6b] disabled:cursor-not-allowed disabled:bg-slate-300">{actionLabel}</button>
              <p className="mt-4 text-center text-sm font-bold text-violet-950">🔒 Pago seguro</p>
              <p className="mt-1 text-center text-xs text-slate-500">EFOVI no almacena los datos de tu tarjeta. Esta experiencia funciona actualmente en modo de prueba.</p>
            </section>
          </div>
          <CheckoutSummary product={product} />
        </form>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-2 block text-sm font-bold text-violet-950">{label}</span>{children}</label>;
}

function CheckoutSummary({ product }: { product: CheckoutProduct }) {
  return <aside className="order-1 rounded-2xl border border-violet-200 bg-white p-5 shadow-xl shadow-violet-950/8 lg:sticky lg:top-24 lg:order-2 sm:p-7">
    {product.image ? <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-violet-50"><Image src={product.image} alt={product.name} fill sizes="(max-width:1023px) 100vw, 38vw" className="object-cover" /></div> : <div className="flex aspect-[16/7] items-center justify-center rounded-xl bg-[linear-gradient(135deg,#eadcff,#cab0e8)] text-4xl" aria-hidden="true">✦</div>}
    <p className="mt-5 text-xs font-black uppercase tracking-[0.18em] text-violet-600">{product.type === "curso" ? "Curso online" : "Membresía"}</p>
    <h2 className="mt-2 text-2xl font-black text-violet-950">{product.name}</h2>
    <p className="mt-3 text-sm leading-6 text-slate-600">{product.description}</p>
    <ul className="mt-5 space-y-2 text-sm text-slate-600">{product.benefits.slice(0, 4).map((benefit) => <li key={benefit} className="flex gap-2"><span className="font-black text-violet-600">✓</span><span>{benefit}</span></li>)}</ul>
    {product.duration ? <p className="mt-4 text-sm font-bold text-violet-800">Duración: {product.duration}</p> : null}
    <div className="my-6 h-px bg-violet-100" />
    <div className="flex items-end justify-between gap-4"><span className="font-bold text-slate-600">Total</span><strong className="text-right text-3xl font-black text-violet-950">{formatCheckoutPrice(product)}</strong></div>
    {product.billingPeriod ? <p className="mt-2 text-right text-xs text-slate-500">Renovación mensual automática</p> : <p className="mt-2 text-right text-xs text-slate-500">Pago único · acceso permanente</p>}
  </aside>;
}
