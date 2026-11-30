import { newExternalReference, purchasableCourseContext } from "../../../../lib/course-payment";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as { slug?: string };
  if (!body.slug) return Response.json({ error: "Falta indicar el curso." }, { status: 400 });
  const context = await purchasableCourseContext(request, body.slug);
  if ("error" in context) return context.error;
  const active = await context.db.from("student_course_enrollments").select("user_id,status").eq("user_id", context.user.id).eq("course_id", context.course.id).eq("status", "active").maybeSingle();
  if (active.data) return Response.json({ error: "Ya tenés acceso a este curso.", destination: `/cursos/${context.course.slug}/aula` }, { status: 409 });
  const openIntent = await context.db.from("payments").select("id,amount,currency").eq("user_id", context.user.id).eq("course_id", context.course.id).eq("provider", "mercadopago").eq("status", "pending").is("provider_payment_id", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (openIntent.data && Number(openIntent.data.amount) === context.amount && openIntent.data.currency === context.currency) return Response.json({ paymentId: openIntent.data.id, amount: context.amount, currency: context.currency });
  const externalReference = newExternalReference();
  const created = await context.db.from("payments").insert({
    user_id: context.user.id, course_id: context.course.id, provider: "mercadopago", external_reference: externalReference,
    amount: context.amount, currency: context.currency, status: "pending", metadata: { slug: context.course.slug },
  }).select("id,external_reference,amount,currency").single();
  if (created.error) return Response.json({ error: "No pudimos iniciar el pago.", detail: created.error.message }, { status: 503 });
  return Response.json({ paymentId: created.data.id, externalReference: created.data.external_reference, amount: Number(created.data.amount), currency: created.data.currency }, { status: 201 });
}
