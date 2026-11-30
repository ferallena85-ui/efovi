# Corrección controlada del acceso administrativo

> Actualización del 30 de noviembre de 2026: el propietario confirmó que la cuenta alternativa funciona en producción. La corrección de la ruta y el saneamiento local de la migración histórica están implementados, pendientes de publicación. El texto siguiente conserva el diagnóstico y el plan previos como registro histórico; sus afirmaciones sobre el estado anterior no describen la versión local actual. La migración saneada difiere del SQL aplicado previamente y no debe volver a ejecutarse en producción. Las instalaciones nuevas deben aprovisionar administradores por el procedimiento interactivo. La cuenta provisional almacenada en Supabase no se modificó, por lo que su contraseña anterior puede seguir vigente; retirarla requiere autorización y una operación separada.

Estado: **propuesta y prototipo aislado**, no integrado a EFOVI, no desplegado y sin cambios en Supabase. No retirar el acceso provisional hasta comprobar personalmente una cuenta alternativa y contar con un procedimiento de recuperación.

## Resultado de las lecturas

La lectura del 30 de noviembre de 2026 encontró una sola fila activa en `admin_users`, correspondiente al nombre reservado `admin`; su hash almacenado coincide con el hash fijo del código local. No había otras filas activas en esa tabla ni perfiles con rol `admin` o `superadmin`. Esto describe el estado consultado, no demuestra que se conozca la contraseña ni que la versión desplegada coincida en cada línea con el código local. No se hizo ningún intento de acceso y no se escribieron datos.

## Comportamiento actual

`app/api/admin/login/route.ts` prueba Supabase Auth para nombres distintos de `admin` y exige un rol administrativo en `profiles`. Si no logra entrar por esa vía, consulta `admin_users`, exige `active` y compara con bcrypt. Para `admin`, omite ambas comprobaciones y usa el hash fijo del código; una fila `admin_users.active=false` no desactiva ese camino. El acceso crea una cookie HMAC de ocho horas mediante `app/lib/admin-auth.ts`. Las rutas usan `getAdminSession` o `isAdminSession`. La cookie existente no consulta la base en cada solicitud: desactivar una cuenta no revoca automáticamente una sesión ya emitida.

La migración histórica `202609140001_courses_cms.sql` incorpora el mismo hash y su `ON CONFLICT DO UPDATE` puede restablecerlo. No volver a ejecutarla en producción. El hash es un verificador, no una contraseña en claro, pero no debe publicarse como credencial reutilizable.

## Propuesta para revisión

1. Con autorización explícita y un canal seguro, crear **una cuenta administrativa independiente** en Supabase; elegir un nombre distinto de `admin`, contraseña aleatoria única y `active=true` en `admin_users`, con hash bcrypt calculado fuera del SQL Editor. No enviar contraseña ni hash por chat, no ponerlos en código, URL, historial de terminal ni registros. Alternativamente, crear un usuario mediante Supabase Auth y asignarle el rol administrativo correspondiente en `profiles`, tras comprobar sus requisitos y medidas de recuperación. Ambas alternativas implican escrituras y no se han autorizado ni ejecutado aquí.
2. Manteniendo abierta y utilizable la sesión actual y sin retirar el acceso provisional, comprobar la nueva cuenta desde una sesión privada/dispositivo separado. Comprobar acceso al panel y una operación administrativa **de lectura**, así como rechazo de una contraseña incorrecta. Evitar probar desactivación, creación o borrado en producción; probar esos casos con mocks o una base aislada. Guardar la credencial nueva en un gestor seguro y comprobar que el propietario puede acceder a Supabase Dashboard por un canal independiente.
3. Solo después de confirmar el acceso alternativo, actualizar `app/api/admin/login/route.ts` para que **todos** los usuarios de `admin_users`, incluido `admin`, se consulten por nombre, requieran `active=true` y se validen con `bcrypt.compare`. Mantener la rama de Supabase Auth y la verificación de rol, la interfaz y la cookie existente. Eliminar la constante fija en ese cambio, no antes. Respuestas de error genéricas; ante errores de consulta o credenciales inválidas, denegar sin mostrar detalles ni credenciales. No introducir un fallback al hash fijo si falla Supabase.
4. Para una identidad que se autenticó exitosamente en Supabase Auth pero no tiene rol administrativo, denegar; no otorgar acceso administrativo a partir de ese éxito. Revisar exhaustivamente que el fallback de `admin_users` no permita confundir identidades o dar permisos a un usuario sin la contraseña administrativa correspondiente. No modificar las funciones compartidas de login de alumnos o profesionales.
5. Preservar `createAdminSession("local-admin", "admin")` para la rama `admin_users` y `createAdminSession(id, role)` para Auth mientras se mantiene la compatibilidad de cookies. Esto conserva también la limitación de revocación: una sesión ya emitida dura hasta ocho horas. Si se requiere revocación inmediata, diseñar y probar por separado una estrategia que revalide el estado sin invalidar accidentalmente todas las sesiones ni cambiar funciones ajenas.
6. Preparar un despliegue Preview con Supabase **aislado**, verificar autenticación y rutas, y mantener un plan de reversión de aplicación. Un Preview que apunta a producción no es aislado. El despliegue y cualquier escritura requieren autorización posterior.

`candidate.cjs` muestra la lógica propuesta como prototipo con dependencias inyectadas; no se ejecuta en la aplicación. `node scripts/admin-security/test-candidate.cjs` prueba escenarios simulados, sin contraseñas reales ni red. Antes de aplicarlo hay que adaptar el tratamiento de errores, auditar integración y probar la ruta real; no sustituye pruebas E2E.

## Historial y reconstrucción

No ejecutar ni alterar silenciosamente migraciones ya aplicadas. Antes de incorporar el histórico a GitHub, comparar el estado e historial de migraciones real sin exponer secretos. Preparar un **baseline saneado para instalaciones nuevas** que no inserte ni restablezca contraseñas, junto a un procedimiento administrativo fuera de migraciones para aprovisionar la primera cuenta. Conservar el original bajo control privado para trazabilidad, o acordar explícitamente su saneamiento en el repositorio si se confirma que fue ejecutado manualmente y no existe una verificación de integridad dependiente de su contenido. Una migración posterior no elimina el hash de un archivo histórico ni impide que su `upsert` se ejecute al reconstruir desde cero. No reescribir producción ni publicar el hash para preservar el historial sin evaluar esa exposición.

## Pruebas pendientes antes de retirar el acceso provisional

- Cuenta alternativa real: acceso correcto, rol correcto y lectura del panel en una sesión independiente; no pedir ni registrar su contraseña.
- En entorno aislado: contraseña incorrecta, cuenta `admin_users` inactiva, usuario inexistente, usuario Auth sin rol, usuario Auth con rol, fallo de Supabase y rechazo sin fallback fijo.
- Cookie: atributos `HttpOnly`, `Secure` en producción y `SameSite`, expiración, cierre de sesión y rechazo de firma alterada. Verificar comportamiento de una sesión preexistente antes de decidir cualquier cambio de formato o revocación.
- Rutas y APIs administrativas: 401/redirección sin sesión y acceso permitido con la alternativa; verificar que los errores no exponen credenciales.
- Recuperación: comprobar en un entorno aislado que un operador autorizado con acceso al Dashboard pueda crear o restablecer una cuenta administrativa y validarla. Las escrituras en producción requieren autorización; no automatizar restablecimientos ni recuperar contraseñas existentes.

No guardar en Git ni enviar contraseñas, hashes completos, tokens, cookies o claves. Una cuenta activa observada por consulta de lectura no demuestra por sí sola que su contraseña sea conocida o que el acceso funcione.
