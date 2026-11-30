import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutForm } from "../../checkout-form";
import { getCheckoutProduct } from "../../checkout-data";
import { MercadoPagoCourseCheckout } from "../../mercadopago-course-checkout";
import { getPublicCourseBySlug } from "../../../lib/supabase-cms";

type Props = { params: Promise<{ tipo: string; slug: string }> };

export const dynamic = "force-dynamic";

async function productFor(type: string, slug: string) {
  if (type !== "curso") return getCheckoutProduct(type, slug);
  const course = await getPublicCourseBySlug(slug).catch(() => null);
  if (!course) return getCheckoutProduct(type, slug);
  const base = Number(course.price_amount ?? course.price_usd ?? 0);
  const amount = Math.round((base * (1 - Number(course.discount_percent ?? 0) / 100) + Number.EPSILON) * 100) / 100;
  if (amount <= 0) return undefined;
  return { type: "curso" as const, slug, name: course.title, image: course.cover_url, description: course.short_description, amount, currency: (course.currency || "ARS") as "ARS"|"USD"|"EUR", benefits: ["Acceso completo", "Contenido disponible 24/7"], certificateIncluded: course.certificate_enabled !== false };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tipo, slug } = await params;
  const product = await productFor(tipo, slug);
  return product ? { title: `Finalizar inscripción · ${product.name} | EFOVI` } : {};
}

export default async function CheckoutPage({ params }: Props) {
  const { tipo, slug } = await params;
  const product = await productFor(tipo, slug);
  if (!product) notFound();
  if (tipo === "curso") return <MercadoPagoCourseCheckout product={product} publicKey={process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY ?? ""} />;
  return <CheckoutForm product={product} />;
}
