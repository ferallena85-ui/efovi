# Validación aislada de Parashá

Estado: preparado, **no ejecutado**. No ejecutar estos archivos en producción. Esta guía usa un proyecto Supabase nuevo y desechable; no copia datos ni credenciales reales. Confirmar visualmente el nombre y el identificador del proyecto en el panel antes de CADA ejecución. No usar `supabase link`, `db push`, `db reset --linked` ni credenciales del proyecto actual.

## Dependencias revisadas

La migración `202611290001_parasha_library.sql` usa directamente las tablas preexistentes `public.cms_parasha_categories` y `public.cms_section_categories`, su unicidad respectivamente sobre `slug` y `(section_key, slug)`, y crea `parasha_books`, `parasha_portions` y `parasha_summaries`. Los UUID de las categorías previas usan `gen_random_uuid()` y la instalación anterior habilita `pgcrypto`. La nueva migración no llama funciones de aplicación ni a `auth.uid()`; sí necesita el lenguaje `plpgsql`, los roles Supabase `anon` y `authenticated`, y privilegios del propietario para crear tablas y políticas, conceder y revocar permisos.

En las tablas nuevas habilita RLS, permite SELECT de libros y parashot, y SELECT de resúmenes exclusivamente `status='published'`. Revoca INSERT/UPDATE/DELETE a `anon` y `authenticated`. El backend administrativo comprueba la cookie propia de EFOVI y usa la clave secreta del proyecto mediante el cliente administrador: no existe una política SQL que convierta automáticamente a un usuario de Supabase en administrador EFOVI. El acceso directo de servicio y el acceso por sesión de la aplicación deben probarse por separado.

Las rutas existentes de artículos también dependen de `cms_parasha`, `cms_parasha_settings`, `cms_section_categories`, sus políticas, y de las columnas `access_level`, `category_id`, `review_status`, `review_note`, `submitted_at` y `reviewed_at`. La migración `202610140003_professional_parasha.sql` añade las columnas de revisión y depende de `cms_teachers`, `professional_permissions` y `auth.uid()`; las migraciones `202610140006` y `202610140007` incorporan `access_level`, políticas de membresía y dependencias de `membership_subscriptions`, recursos y consultas. La carga utiliza Storage, el bucket público `parasha` y la política SELECT de `storage.objects` de `202610120001_parasha_cms.sql`. La navegación global usa `cms_site_navigation`.

**Seguridad que requiere revisión:** el bucket de imágenes actual es público, aun para imágenes usadas en borradores; una URL conocida puede abrir el objeto. La app obtiene el catálogo con la clave de servicio y filtra publicaciones en el servidor. No considerar las pruebas SQL del entorno mínimo como validación de las políticas de membresía ni de las APIs.

## Migraciones anteriores

Para verificar únicamente la nueva migración y el CMS básico, en un Supabase nuevo ejecutar manualmente, en este orden, los archivos existentes completos:

1. `202609140001_courses_cms.sql` — cursos, `admin_users`, configuración y `pgcrypto`.
2. `202609240001_resources_cms.sql` — tabla de recursos.
3. `202610080001_resources_full_cms.sql` — categorías de recursos y columnas necesarias.
4. `202610110001_site_navigation_home_cms.sql` — navegación y columnas de cursos/recursos.
5. `202610110002_navigation_persistence.sql` — `dropdown_enabled`.
6. `202610120001_parasha_cms.sql` — tablas originales, RLS, navegación y bucket.
7. `202610140002_shared_section_categories.sql` — categorías compartidas y `category_id`.

Para poder probar las rutas de Parashá en este subconjunto se suministra `00-minimal-compatibility.sql`, que agrega columnas de compatibilidad. **No es una reconstrucción fiel de producción:** no crea relaciones ni políticas completas de profesores y membresías. No sirve para aprobar esas políticas ni el resto de EFOVI. Las migraciones completas `202610140003`, `202610140006` y `202610140007` requieren sus propias cadenas previas; no ejecutar solo esas tres sobre el subconjunto mínimo.

Para reproducir la plataforma completa hay que reconciliar primero el historial real y ejecutar todas las migraciones previas en orden, en otra base desechable. El repositorio contiene dos archivos con la versión `202609270001` (`profile_username_roles` y `student_dashboard_activity`): una herramienta de historial puede rechazarlos como duplicados. Además, varias migraciones fueron redactadas para ejecución manual. No se ha verificado una reconstrucción completa desde cero ni que el repositorio represente exactamente el esquema de producción. Detenerse ante cualquier error; no omitirlo ni renumerar el historial productivo para forzar el resultado.

## Secuencia de SQL en el proyecto desechable

1. En Supabase Dashboard seleccionar el proyecto nuevo, confirmar su Project Ref y abrir SQL Editor. Ejecutar los siete archivos anteriores, individualmente y en ese orden. El primer archivo crea `admin_users` y contiene un registro inicial; se trata de credenciales de prueba, no usar este proyecto para usuarios reales. La app también contiene un usuario administrativo provisional en código: no exponer este entorno a Internet ni reutilizarlo como producción.
2. En una ejecución del SQL Editor, colocar `SET efovi.parasha_test = 'isolated-only';` seguido del contenido completo de `00-minimal-compatibility.sql`. El `SET` debe ir en la misma ejecución/conexión que el archivo; el guard no identifica por sí mismo el proyecto correcto.
3. Ejecutar igualmente el `SET` y el contenido de `01-fixtures-before.sql` en la misma ejecución. Los dos registros y su categoría son ficticios; la URL `example.invalid` es solo un marcador para comparar texto, no una imagen funcional. Si el prefijo QA ya existe, detenerse.
4. Ejecutar íntegra la migración `supabase/migrations/202611290001_parasha_library.sql`. Ejecutar el mismo contenido una segunda vez. No usar el historial automático de la CLI para forzar esta segunda ejecución; se prueba el SQL explícitamente. Detenerse si falla cualquiera.
5. Ejecutar el `SET` seguido de `02-assert-after.sql` en una misma ejecución. El archivo verifica cantidades, unicidad, parte de la codificación, conservación de los dos artículos, lectura anónima/autenticada, escritura no autorizada y aislamiento resumen/artículo; las mutaciones de esa segunda parte se revierten con `ROLLBACK`. La lectura de artículos anónimos refleja las políticas del subconjunto, no las políticas reales de membresía.
6. Verificar por consulta `pg_policies`, `pg_class.relrowsecurity`, privilegios efectivos y el bucket. Repetir con usuarios Auth reales del proyecto de prueba para RLS completa; el script no simula los JWT ni la suscripción. La migración SQL no ha sido ejecutada ni validada aquí.

Los fixtures anteriores quedan en el proyecto de pruebas tras las comprobaciones; nunca ejecutar una limpieza sobre otra base. Descartar el proyecto desechable cuando termine la validación.

## Copia de aplicación y variables

No usar `npm run dev` directamente en el checkout actual: Next.js carga `.env.local` automáticamente. Crear una copia aislada en una carpeta distinta que contenga el código y `package.json`/`package-lock.json`, pero **no** `.env*`, `.vercel`, `.git`, `.next` ni `node_modules`. La copia debe tener su propio `node_modules` mediante `npm ci`. Verificar que no se haya copiado ningún archivo de credenciales y ejecutar todos los comandos desde esa carpeta.

Copiar `scripts/parasha-validation/env.example` a `.env.local` **dentro de la copia aislada**, completar únicamente las tres credenciales del nuevo proyecto y usar `NEXT_PUBLIC_SITE_URL=http://localhost:3000`. Ejecutar `npm run dev` en esa copia. Antes de iniciar, limpiar del proceso las variables de entorno Supabase heredadas: Next.js da prioridad a `process.env` sobre `.env.local`. Verificar en el navegador y en el panel que las operaciones afectan solamente al proyecto de prueba. No configurar ni probar pagos. No imprimir ni enviar secretos, cookies o contraseñas en el chat.

Para una cuenta administrativa ficticia, crear en `admin_users` un usuario de prueba distinto de `admin` con hash bcrypt propio y `active=true`. En una terminal privada de la copia aislada, ejecutar:

```powershell
node -e "const c=require('node:crypto'),b=require('bcryptjs');const p=c.randomBytes(24).toString('base64url');console.log('Clave temporal:',p);console.log('Hash bcrypt:',b.hashSync(p,12));"
```

Guardar la clave temporal en un gestor de contraseñas de prueba; no copiarla a SQL, archivos, capturas ni al chat. Sustituir solo el hash en el SQL Editor del proyecto aislado y ejecutar:

```sql
insert into public.admin_users(username,password_hash,active)
values ('qa_parasha','PEGAR_SOLO_EL_HASH_BCRYPT',true);
```

Usar `qa_parasha` y la clave temporal en `/admin`. El flujo de inicio consulta primero `profiles`; en el subconjunto mínimo esa consulta puede fallar y se intentará el usuario de `admin_users`. Esto no valida la autenticación Supabase de producción. No publicar esta instancia de prueba.

## Información del proyecto nuevo

En el proyecto de prueba, obtener desde **Connect** o **Settings → API Keys**: Project URL, clave publishable y clave secret. La Project URL incorpora el Project Ref. Configurarlos únicamente en `.env.local` de la copia aislada; la clave secret es solo de servidor y nunca debe tener prefijo `NEXT_PUBLIC_`. Para ejecutar SQL basta el acceso al SQL Editor del proyecto nuevo; una URL/contraseña de PostgreSQL es opcional si se usa un cliente local y no debe enviarse por chat. Se puede comunicar el Project Ref y confirmar que el usuario guardó las claves localmente; no necesitamos recibir los secretos.

Fuentes oficiales: [claves de Supabase](https://supabase.com/docs/guides/getting-started/api-keys), [claves desde Connect](https://supabase.com/docs/guides/api/creating-routes), [migraciones locales](https://supabase.com/docs/guides/local-development/database-migrations). Las opciones `db reset --linked`/remotas pueden borrar datos: [referencia de Supabase](https://supabase.com/docs/reference/cli/supabase-db-reset).

## Pruebas

- Ejecutar `node scripts/test-parasha-local.cjs` y registrar el resultado; son pruebas con datos simulados, no de Supabase.
- Seguir `browser-checklist.md` con los dos tamaños indicados. Cubrir RLS, imágenes, videos y operaciones por API con el proyecto de prueba. Registrar los resultados y cualquier diferencia.
- Repetir con un entorno reconstruido a partir del historial completo antes de aprobar despliegue: el entorno mínimo no prueba membresías, autenticación real, integridad del historial ni todas las dependencias de la aplicación.
