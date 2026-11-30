import { getCourseDetail } from "../cursos/course-details-data";
import { membershipPlans } from "../inscripcion/membership-plans";

export type CheckoutProductType = "curso" | "membresia";
export type CheckoutProduct = {
  type: CheckoutProductType;
  slug: string;
  name: string;
  image?: string;
  description: string;
  amount: number;
  currency: "ARS" | "USD" | "EUR";
  billingPeriod?: "month" | "year";
  benefits: string[];
  duration?: string;
  certificateIncluded?: boolean;
};

export const checkoutArchitecture = {
  paymentStatuses: ["pending", "approved", "rejected", "cancelled", "error"] as const,
  paymentMethods: ["mercado_pago", "bank_transfer", "international"] as const,
  supportedCurrencies: ["ARS", "USD", "EUR"] as const,
  persistence: "provider-ready-no-sensitive-card-data",
};

export function getCheckoutProduct(type: string, slug: string): CheckoutProduct | undefined {
  if (type === "curso") {
    const course = getCourseDetail(slug);
    if (!course || course.priceUsd <= 0) return undefined;
    const amount = course.discountPercent
      ? course.priceUsd * (1 - course.discountPercent / 100)
      : course.priceUsd;
    return {
      type: "curso",
      slug,
      name: course.title,
      image: course.image,
      description: course.text,
      amount,
      currency: "USD",
      benefits: ["Acceso completo", "Contenido disponible 24/7", course.certificate.label],
      duration: course.duration,
      certificateIncluded: course.certificate.included,
    };
  }

  if (type === "membresia") {
    const plan = membershipPlans.find((item) => item.id === slug && item.id !== "gratis");
    if (!plan) return undefined;
    return {
      type: "membresia",
      slug,
      name: plan.name,
      description: "Un recorrido de aprendizaje continuo dentro de EFOVI.",
      amount: Number(plan.price.replace(/[^0-9]/g, "")),
      currency: "ARS",
      billingPeriod: "month",
      benefits: plan.benefits.map((benefit) => benefit.label),
    };
  }
}

export function formatCheckoutPrice(product: CheckoutProduct) {
  const value = new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: product.currency === "USD" && !Number.isInteger(product.amount) ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(product.amount);
  return `${product.currency === "ARS" ? "$" : product.currency} ${value}${product.billingPeriod === "month" ? " / mes" : ""}`;
}
