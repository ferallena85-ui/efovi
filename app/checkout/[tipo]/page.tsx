import Link from "next/link";
import { notFound } from "next/navigation";
import { getCheckoutProduct } from "../checkout-data";

type Props = { params: Promise<{ tipo: string }>; searchParams: Promise<{ tipo?: string; slug?: string; payment?: string }> };
const results = {
  exito: { icon: "✓", title: "¡Pago aprobado!", text: "Tu pago fue confirmado y el curso ya está disponible.", state: "Pago aprobado" },
  pendiente: { icon: "⌛", title: "Pago pendiente", text: "Estamos esperando la confirmación de Mercado Pago.", state: "Pago pendiente" },
  rechazado: { icon: "!", title: "No pudimos procesar el pago", text: "No se realizó ningún cargo.", state: "Pago rechazado" },
  error: { icon: "!", title: "Ocurrió un inconveniente", text: "No pudimos completar la operación. Podés intentarlo nuevamente.", state: "Error en la operación" },
} as const;

export const dynamic = "force-dynamic";

export default async function CheckoutResultPage({ params, searchParams }: Props) {
  const { tipo: status } = await params;
  if (!(status in results)) notFound();
  const query = await searchParams;
  const product = query.tipo && query.slug ? getCheckoutProduct(query.tipo, query.slug) : undefined;
  const result = results[status as keyof typeof results];
  const retryHref = query.tipo === "curso" && query.slug ? `/checkout/curso/${query.slug}` : product ? `/checkout/${product.type}/${product.slug}` : "/inscripcion";
  const courseHref = query.tipo === "curso" && query.slug ? `/cursos/${query.slug}/aula` : "/mi-espacio";
  return <main className="flex min-h-[75vh] items-center justify-center bg-[#fbf9ff] px-4 py-16 text-center"><section className="w-full max-w-2xl rounded-3xl border border-violet-100 bg-white p-7 shadow-xl shadow-violet-950/10 sm:p-12"><span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-3xl font-black text-violet-800" aria-hidden="true">{result.icon}</span><p className="mt-6 text-xs font-black uppercase tracking-[.2em] text-violet-600">{result.state}</p><h1 className="mt-3 text-4xl font-black tracking-tight text-violet-950 sm:text-5xl">{result.title}</h1><p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-slate-600">{result.text}</p><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">{status === "exito" ? <Link href={courseHref} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#5f168f] px-7 py-3 text-sm font-black text-white">{query.tipo === "curso" ? "Ir a mi curso" : "Ir a Mi espacio"}</Link> : status === "pendiente" ? <Link href="/mi-espacio" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#5f168f] px-7 py-3 text-sm font-black text-white">Ir a Mi espacio</Link> : <Link href={retryHref} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#5f168f] px-7 py-3 text-sm font-black text-white">Intentar nuevamente</Link>}{status === "error" || status === "rechazado" ? <Link href="/" className="inline-flex min-h-12 items-center justify-center rounded-full border border-violet-200 px-7 py-3 text-sm font-black text-violet-900">Volver a EFOVI</Link> : null}</div></section></main>;
}
