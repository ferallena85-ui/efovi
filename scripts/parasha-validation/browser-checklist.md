# Comprobaciones manuales en navegador — Parashá

Ejecutar solo con la aplicación local conectada al proyecto Supabase aislado y una cuenta administrativa de pruebas. Registrar fecha, navegador, dimensión, resultado y evidencia. No usar datos reales de alumnos.

## Público: escritorio y móvil

Repetir con escritorio 1440 × 900 y móvil 390 × 844; probar adicionalmente con teclado.

1. Abrir `/parasha`. Comprobar los cinco libros con hebreo y español; abrir dos libros simultáneamente, cerrarlos y verificar `aria-expanded`. Buscar `vaj` y una parashá con acento usando su nombre sin acento: solo deben verse coincidencias. Abrir la URL `?categoria=noaj` directamente; el libro correcto debe abrirse y Noaj resaltarse.
2. Seleccionar Bereshit, Noaj y una parashá sin contenido; recorrer atrás/adelante. Comprobar en móvil el selector desplegable, ausencia de desbordes y tarjetas de una columna; en escritorio, hasta tres columnas.
3. Sin resumen publicado, comprobar mensaje vacío y ausencia de «Ver más» aunque existan artículos. Publicar el resumen de prueba; comprobar imagen, texto, referencia y enlace. Abrirlo y volver.
4. Abrir cada artículo publicado, verificar su contenido y URL; abrir directamente la URL de uno borrador en sesión anónima: debe devolver 404. Revisar también el resumen borrador.
5. En el resumen, comprobar texto, imagen, texto, video, texto en ese orden; reproducir los enlaces de YouTube y Vimeo permitidos por su proveedor, controles y pantalla completa. Verificar el enlace al original. La disponibilidad del proveedor es externa a EFOVI.

## Administración

1. Sin sesión, comprobar que las APIs de biblioteca, duplicación, imagen y artículos rechazan GET/POST/PUT/PATCH/DELETE según corresponda (401); la página de administración redirige. Ingresar con la cuenta ficticia y comprobar los mismos permisos con sesión.
2. Abrir el acordeón, seleccionar una parashá y crear un resumen borrador con título, referencia, portada, imagen intercalada con texto alternativo y dos videos intercalados. Vista previa: verificar orden, controles y medios. Guardar, recargar y comprobar persistencia; editar y eliminar una imagen y un video; publicar y despublicar.
3. Crear dos artículos en esa parashá, editar título, subtítulo, imagen, video y cuerpo, y ver la vista previa con los cambios aún sin guardar. Publicar/despublicar y editar orden; recargar y comprobar asociación, orden y estado.
4. Duplicar uno: confirmar que se creó otro ID y slug, con estado borrador y la misma parashá. Editar/eliminar solo la copia y comprobar que el original y el resumen no cambiaron. Intentar URLs directas de borradores sin sesión.
5. Cargar una imagen PNG menor a 8 MB, guardar y recuperar desde otra pestaña; probar archivo no imagen y archivo mayor a 8 MB. El bucket `parasha` actual es público: el objeto puede ser accesible por URL aun si el contenido está en borrador; registrar esta limitación.

La vista previa actual se renderiza en el formulario autenticado; no hay una URL de previsualización pública. Nunca pegar claves ni cookies en evidencias.
