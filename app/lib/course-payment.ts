import "server-only";
import { randomUUID } from "node:crypto";
import { adminCms } from "./supabase-cms";
import { authenticatedStudent } from "./student-auth";

export async function purchasableCourseContext(request: Request, slug: string) {
  const user = await authenticatedStudent(request);
  if (!user) return { error: Response.json({ error: "Iniciá sesión para comprar este curso." }, { status: 401 }) } as const;
  const db = adminCms();
  const course = await db.from("cms_courses").select("id,slug,title,short_description,cover_url,status,visible,access_type,access_modes,currency,price_amount,price_usd,discount_percent").eq("slug", slug).eq("status", "published").eq("visible", true).maybeSingle();
  if (course.error || !course.data) return { error: Response.json({ error: "Curso no encontrado." }, { status: 404 }) } as const;
  const accessType = course.data.access_type ?? (course.data.access_modes?.includes("free") ? "free" : "paid");
  const baseAmount = Number(course.data.price_amount ?? course.data.price_usd ?? 0);
  const discount = Number(course.data.discount_percent ?? 0);
  const amount = Math.round((baseAmount * (1 - discount / 100) + Number.EPSILON) * 100) / 100;
  const currency = String(course.data.currency || "ARS").toUpperCase();
  if (accessType === "free" || amount <= 0) return { error: Response.json({ error: "Este curso no requiere pago." }, { status: 409 }) } as const;
  return { db, user, course: course.data, amount, currency } as const;
}

export function newExternalReference() {
  return `efovi-course-${randomUUID()}`;
}
