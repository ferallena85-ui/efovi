import { normalizeCourseDetail, type CourseAccessType } from "../../../lib/course-content";
import { authorizeProfessional } from "../../../lib/professional-auth";
import { adminCms } from "../../../lib/supabase-cms";

const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const list = (value: unknown) => Array.isArray(value) ? value.map(text).filter(Boolean) : [];
const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function withClassroom(db:ReturnType<typeof adminCms>,courses:Record<string,unknown>[]){
 const ids=courses.map(course=>text(course.id));if(!ids.length)return courses;
 const modules=await db.from("course_modules").select("*").in("course_id",ids).is("archived_at",null).order("position");
 if(modules.error)return courses;
 const moduleIds=(modules.data??[]).map(item=>item.id);
 const [materials,questions]=await Promise.all([moduleIds.length?db.from("course_module_materials").select("*").in("module_id",moduleIds).order("position"):Promise.resolve({data:[],error:null}),moduleIds.length?db.from("course_quiz_questions").select("*").in("module_id",moduleIds).order("position"):Promise.resolve({data:[],error:null})]);
 return courses.map(course=>{const current=(modules.data??[]).filter(item=>item.course_id===course.id).map(item=>({id:item.id,title:item.title,duration:item.duration,topics:Array.isArray(item.topics)?item.topics:[],video_url:item.video_url??"",pdf_path:item.pdf_path??"",pdf_name:item.pdf_name??"",materials:(materials.data??[]).filter(material=>material.module_id===item.id),quiz:(questions.data??[]).filter(question=>question.module_id===item.id).map(question=>({id:question.id,prompt:question.prompt,options:question.choices,correct_option:question.correct_option}))}));const detail=normalizeCourseDetail(course.detail_content,true);return {...course,detail_content:{...detail,modules:current.length?current:detail.modules,module_count:current.length||detail.module_count}}});
}

function safePayload(body: Record<string, unknown>) {
  const title = text(body.title);
  const slug = slugify(text(body.slug) || title);
  const detail = normalizeCourseDetail(body.detail_content, true);
  const accessType:[CourseAccessType][number]=["free","paid","membership","paid_membership"].includes(text(body.access_type))?text(body.access_type) as CourseAccessType:"paid";
  const amount=Math.max(0,Number(body.price_amount??body.price_usd??0)||0);
  const currency=text(body.currency).toUpperCase()||"ARS";
  const accessModes=accessType==="free"?["free"]:accessType==="membership"?["included_in_membership"]:accessType==="paid_membership"?["paid","included_in_membership"]:["paid"];
  return {
    slug,
    title,
    short_description: text(body.short_description),
    cover_url: text(body.cover_url),
    cover_path: text(body.cover_path) || null,
    cover_alt: text(body.cover_alt) || `Imagen del curso ${title}`,
    badge: text(body.badge) || null,
    button_label: "Ver más",
    button_href: `/cursos/${slug}`,
    access_modes: accessModes,
    price_usd: currency==="USD"?amount:0,
    discount_percent: Math.max(0,Number(body.discount_percent)||0)||null,
    categories: list(body.categories),
    category_id: text(body.category_id) || null,
    included_plan: text(body.included_plan)||null,
    detail_content: detail,
    access_type: accessType,
    currency,
    price_amount: amount,
    access_text: text(body.access_text)||null,
    quiz_enabled: body.quiz_enabled === true,
    certificate_enabled: body.certificate_enabled !== false,
  };
}

export async function GET(request: Request) {
  const access = await authorizeProfessional(request, "create_courses");
  if (!access.ok) return Response.json({ error: access.message, code: access.code }, { status: access.status });
  const db = adminCms();
  const links = await db.from("cms_course_teachers").select("course_id").eq("teacher_id", access.teacher.id);
  if (links.error) return Response.json({ error: links.error.message }, { status: 503 });
  const ids = (links.data ?? []).map((item) => item.course_id);
  const query = db.from("cms_courses").select("*").or(`created_by_teacher_id.eq.${access.teacher.id}${ids.length ? `,id.in.(${ids.join(",")})` : ""}`).order("updated_at", { ascending: false });
  const courses = await query;
  if (courses.error) return Response.json({ error: courses.error.message }, { status: 503 });
  return Response.json({ courses: await withClassroom(db,(courses.data??[]) as Record<string,unknown>[]) });
}

export async function POST(request: Request) {
  const access = await authorizeProfessional(request, "create_courses");
  if (!access.ok) return Response.json({ error: access.message, code: access.code }, { status: access.status });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  const payload = safePayload(body);
  if (!payload.title) return Response.json({ error: "Ingresá el título del curso." }, { status: 400 });
  const db = adminCms();
  if (payload.category_id) {
    const category = await db.from("cms_section_categories").select("name").eq("id", payload.category_id).eq("section_key", "cursos").eq("active", true).maybeSingle();
    if (!category.data) return Response.json({ error: "Elegí una categoría habilitada." }, { status: 400 });
    payload.categories = [category.data.name];
  } else payload.categories = [];
  const id = text(body.id) || crypto.randomUUID();
  const existing = await db.from("cms_courses").select("id,status,created_by_teacher_id,pending_changes").eq("id", id).maybeSingle();
  if (existing.error) return Response.json({ error: existing.error.message }, { status: 503 });
  if (existing.data) {
    const assigned = await db.from("cms_course_teachers").select("course_id").eq("course_id", id).eq("teacher_id", access.teacher.id).maybeSingle();
    if (assigned.error || (!assigned.data && existing.data.created_by_teacher_id !== access.teacher.id)) return Response.json({ error: "No tenés permiso para editar este curso." }, { status: 403 });
    const pendingOwner=existing.data.pending_changes&&typeof existing.data.pending_changes==="object"?text((existing.data.pending_changes as Record<string,unknown>)._submitted_by_teacher_id):"";
    if(existing.data.pending_changes&&pendingOwner&&pendingOwner!==access.teacher.id)return Response.json({error:"Otro docente ya tiene modificaciones pendientes en este curso. Esperá la revisión administrativa."},{status:409});
    const published = existing.data.status === "published";
    const changes = published
      ? { pending_changes: {...payload,_submitted_by_teacher_id:access.teacher.id}, review_status: "pending_review", review_note: null, submitted_at: new Date().toISOString(), updated_at: new Date().toISOString() }
      : { ...payload, status: "draft", visible: false, review_status: "pending_review", review_note: null, submitted_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const saved = await db.from("cms_courses").update(changes).eq("id", id).select().single();
    return saved.error ? Response.json({ error: saved.error.message }, { status: 503 }) : Response.json(saved.data);
  }
  const created = await db.from("cms_courses").insert({
    id, ...payload, status: "draft", visible: false, featured: false, display_order: 0, show_on_home: false, home_sort_order: 0,
    teacher_id: access.teacher.id, created_by_teacher_id: access.teacher.id, review_status: "pending_review", submitted_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }).select().single();
  if (created.error) return Response.json({ error: created.error.message }, { status: 503 });
  const linked = await db.from("cms_course_teachers").upsert({ course_id: id, teacher_id: access.teacher.id });
  return linked.error ? Response.json({ error: linked.error.message }, { status: 503 }) : Response.json(created.data, { status: 201 });
}
