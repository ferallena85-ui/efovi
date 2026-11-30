# Inventario para publicación de Parashá

Preparación para revisión; no constituye un commit ni autoriza publicación. No ejecutar de nuevo la migración en producción. El bucket `parasha` es público: una persona con la URL de una imagen usada en un borrador podría acceder al archivo. No se modifica su configuración.

## Archivos directamente relacionados

- `app/parasha/page.tsx`
- `app/parasha/parasha-directory.tsx`
- `app/parasha/content-media.tsx`
- `app/parasha/[slug]/page.tsx`
- `app/parasha/resumen/[slug]/page.tsx`
- `app/admin/parasha/parasha-admin.tsx`
- `app/admin/parasha/library-admin.tsx`
- `app/admin/parasha/summary-content-editor.tsx`
- `app/lib/parasha-cms.ts`
- `app/api/admin/parasha/route.ts`
- `app/api/admin/parasha-library/route.ts`
- `app/api/admin/parasha-duplicate/route.ts`
- `app/api/admin/parasha-image/route.ts`
- `app/api/admin/parasha-categories/route.ts`
- `app/api/admin/parasha-settings/route.ts`
- `supabase/migrations/202611290001_parasha_library.sql` — conservar como historial; el usuario confirma que ya fue aplicada.

## Dependencias compartidas que también deben existir en la versión publicada

Entre otras: `app/admin/[module]/page.tsx`, el layout y navegación del administrador, `app/lib/admin-auth.ts`, `app/lib/supabase-cms.ts`, `app/lib/course-content.ts`, `app/recursos-gratis/rich-text.tsx`, `app/components/member-content-gate.tsx`, `app/api/member-content/[type]/[slug]/route.ts`, el componente del encabezado y sus dependencias, `next.config.ts` y las dependencias de `package.json`/`package-lock.json`. El editor `app/components/parasha-entry-editor.tsx` y el panel profesional de Parashá son compartidos con el flujo profesional existente. Esta lista no es un cierre completo de dependencias: el módulo del administrador importa las demás secciones.

## Archivos de validación

`scripts/test-parasha-local.cjs` y `scripts/parasha-validation/` son pruebas y documentación, no requisitos del runtime. El archivo `env.example` contiene marcadores, no credenciales. Los scripts SQL con fixtures son exclusivamente para bases aisladas; no aplicarlos a producción. `scripts/verify-supabase.mjs` es un script preexistente ajeno al cambio específico y debe revisarse antes de incluirlo.

## Estado Git y límites

La rama local y `origin/main` apuntan a `017a2a9d7285680c19fb1dad2bcede28f8d0da65`. En ese commit solo están registrados archivos básicos del sitio; el administrador, la mayoría de las rutas, las bibliotecas, las migraciones y otras secciones aparecen como archivos locales sin seguimiento. Asimismo hay modificaciones previas en página principal, estilos, layout y dependencias. En consecuencia, un commit que agregue solo los archivos de Parashá no representa la aplicación completa ni se puede garantizar que compile o preserve el resto de la web. No se han preparado archivos en el índice de Git; tampoco se ha descartado ningún trabajo.

Antes de preparar un commit, recuperar o identificar una base Git que represente la versión real publicada y comparar con ella, o revisar explícitamente el conjunto completo de la aplicación local. No hacer `git add .` sin esa revisión. Al usar CLI de Vercel, recordar que un deploy toma el contenido local y puede incluir trabajos no registrados; Git y el despliegue CLI no tienen el mismo conjunto de archivos por defecto.

`.env.local`, `.env.production.local` y `.vercel/` están ignorados. Una búsqueda limitada de patrones habituales de claves no encontró coincidencias, pero sí hay hashes bcrypt de administrador en `app/api/admin/login/route.ts` y `supabase/migrations/202609140001_courses_cms.sql`. Deben revisarse como hallazgo de seguridad antes de publicar código o usarlo como base; no se han alterado las credenciales ni la autenticación. Esto no constituye una auditoría exhaustiva. Revisar también datos personales y archivos del conjunto definitivo antes de cualquier commit.

## Preview

La consulta de nombres de variables de Vercel mostró únicamente variables de Production. Un Preview no es utilizable con seguridad hasta comprobar y configurar deliberadamente las variables del entorno Preview. Un Preview es una publicación separada del dominio de producción, pero si utiliza el mismo Supabase sus acciones de escritura afectan la base real. Sin copia de seguridad ni base aislada, limitarlo a consultas de lectura y no probar creación, edición, duplicación, carga o borrado.

Tras revisar el conjunto exacto y con autorización, `vercel deploy` crea un Preview; verificar URL, protección, variables y registros antes de usarlo. La publicación posterior requiere autorización separada y un despliegue Production o promoción aprobada. No se ejecutó ningún deploy.
