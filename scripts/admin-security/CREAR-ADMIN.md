# Crear una cuenta administrativa alternativa

> Actualización: el propietario confirmó que creó y probó una cuenta alternativa. Las afirmaciones siguientes sobre pruebas y creación describen el momento en que se redactó este procedimiento. No volver a ejecutarlo en producción sin una autorización específica.

El script `create-admin.cjs` no se ha ejecutado contra Supabase. Crea una sola fila activa en `admin_users` mediante `INSERT`; nunca usa `upsert`, no cambia ni elimina cuentas y no ejecuta migraciones. No cambia la autenticación ni las sesiones existentes.

## Antes de empezar

1. Mantener abierta la sesión administrativa actual. En otra ventana, abrir el Dashboard de Supabase y confirmar el **Project Ref** del proyecto EFOVI previsto; no compartir claves ni contraseñas por chat. El identificador del proyecto no es la clave secreta.
2. Usar una computadora y una terminal privadas, sin grabación de pantalla ni otra persona observando. Tener disponible un gestor de contraseñas. El script necesita Node.js y las dependencias ya instaladas en este proyecto.
3. Comprobar que la configuración local existente corresponde a ese proyecto. El script usa `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SECRET_KEY` y carga las variables con el orden de producción de Next.js: las variables heredadas del proceso tienen prioridad, seguidas de `.env.production.local` y `.env.local`. No usar `node --env-file=.env.local`: inyecta sus valores en el proceso y pueden prevalecer sobre los de producción. No copiar valores, contraseñas ni hashes al chat. El script muestra el Project Ref efectivo y pide escribirlo para confirmar el destino.

## Ejecución manual

Desde PowerShell interactivo, situado en la carpeta del proyecto:

```powershell
node scripts/admin-security/create-admin.cjs
```

No pasar usuario, contraseña o clave como argumentos ni redirigir la entrada a un archivo. El script rechazará una terminal no interactiva.

1. Confirmar que el Project Ref mostrado corresponde al proyecto previsto y escribirlo exactamente. Si no coincide, cancelar con Ctrl+C y revisar la configuración local.
2. Elegir el nombre. Se convierte a minúsculas, debe comenzar con una letra y tener 3–32 caracteres entre letras ASCII, números y guiones. `admin` está reservado. Anotar el nombre normalizado para ingresar luego.
3. Escribir una contraseña única de al menos 14 caracteres y repetirla. No se mostrará ni aparecerá en la línea de comandos; bcrypt admite como máximo 72 bytes UTF-8. Guardarla directamente en un gestor seguro y no enviarla por chat. El script la procesa en memoria y no la escribe en archivos; como cualquier proceso, no ofrece protección frente a malware o depuradores con acceso a la computadora.
4. Leer nuevamente el nombre y el Project Ref mostrados. Para autorizar la escritura, escribir exactamente la confirmación solicitada `CREAR <usuario>`. Cualquier otra respuesta cancela. Ctrl+C también cancela antes del envío.
5. El script consulta si el nombre ya existe en `admin_users`, incluso si está inactivo, o en `profiles`; si existe o no puede hacer la comprobación, se detiene. Genera un hash bcrypt con costo 12 y realiza un único `INSERT` con `active=true`. No muestra la contraseña ni el hash.

La restricción de unicidad existente protege inserciones simultáneas del mismo nombre exacto. La comprobación previa también busca coincidencias sin distinguir mayúsculas; la tabla actual no tiene una restricción única que cubra una creación simultánea con distinta capitalización por otro cliente. No ejecutar este procedimiento en paralelo con otra creación administrativa.

Si aparece un error de red o una respuesta ambigua después del envío, no repetir inmediatamente: una interrupción puede ocurrir después de que la base haya guardado la fila. Consultar primero en el Dashboard, sin exponer el hash, si el nuevo nombre existe y está activo. Nunca modificar ni eliminar la cuenta anterior durante esta comprobación.

## Verificar el acceso alternativo

1. Mantener abierta la sesión administrativa anterior.
2. Abrir una ventana de incógnito en el navegador y entrar a la dirección habitual de EFOVI, sección `/admin`.
3. Ingresar con el nombre normalizado y la contraseña elegida. Comprobar que se abre el panel y que funciona una consulta administrativa de lectura. No crear, modificar ni borrar contenido de prueba en producción.
4. Sin cerrar la sesión original, informar únicamente si el acceso alternativo funcionó. No compartir usuario, contraseña, hash, cookies ni capturas con esos datos.
5. Si no funciona, conservar el acceso original y detenerse. No borrar ni desactivar ninguna cuenta. Revisar conectividad y logs sin divulgar secretos; no eliminar el acceso provisional.

La existencia de la nueva fila por sí sola no demuestra que el inicio de sesión funcione. No retirar el hash fijo del código hasta completar la comprobación independiente y acordar el procedimiento de recuperación. La creación de esta cuenta no requiere SQL manual ni migraciones; si el script no puede conectar, detenerse y revisar el error antes de elegir otra vía.

## Pruebas ya realizadas

`node --test scripts/admin-security/create-admin.test.cjs` usa una base simulada. Comprueba bcrypt, validación, cuenta activa, rechazo de usuarios existentes y manejo de errores; no conecta a Supabase. También se probó en una terminal con un proyecto y contraseña ficticios: la contraseña no se mostró y la cancelación antes de confirmar terminó sin enviar una inserción. No se ha probado una inserción real ni se ha creado una cuenta mediante estas pruebas.
