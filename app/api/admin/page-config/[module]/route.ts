import { isAdminSession } from "../../../../lib/admin-auth";
import { getDefaultPageConfig, isPageConfigKey, normalizePageConfig } from "../../../../lib/admin-page-config";
import { adminCms } from "../../../../lib/supabase-cms";

function invalidModule() {
  return Response.json({ error: "Módulo de administración inválido." }, { status: 404 });
}

function serviceError(message: string, pageKey: Parameters<typeof getDefaultPageConfig>[0]) {
  return Response.json(
    { error: "No se pudo conectar con el servicio de contenido.", ...(process.env.NODE_ENV === "development" ? { detail: message } : {}), config: getDefaultPageConfig(pageKey) },
    { status: 503 },
  );
}

export async function GET(_request: Request, context: RouteContext<"/api/admin/page-config/[module]">) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const { module } = await context.params;
  if (!isPageConfigKey(module)) return invalidModule();
  try {
    const { data, error } = await adminCms().from("cms_page_configs").select("*").eq("page_key", module).maybeSingle();
    if (error) return serviceError(error.message, module);
    return Response.json(normalizePageConfig(module, data));
  } catch (error) {
    return serviceError(error instanceof Error ? error.message : "Error desconocido", module);
  }
}

export async function PUT(request: Request, context: RouteContext<"/api/admin/page-config/[module]">) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const { module } = await context.params;
  if (!isPageConfigKey(module)) return invalidModule();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }
  const normalized = normalizePageConfig(module, body);
  try {
    const { data, error } = await adminCms().from("cms_page_configs").upsert({
      ...normalized,
      updated_at: new Date().toISOString(),
    }, { onConflict: "page_key" }).select().single();
    if (error) return serviceError(error.message, module);
    return Response.json(normalizePageConfig(module, data));
  } catch (error) {
    return serviceError(error instanceof Error ? error.message : "Error desconocido", module);
  }
}
