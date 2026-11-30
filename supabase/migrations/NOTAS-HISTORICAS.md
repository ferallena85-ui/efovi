# Migraciones históricas y aprovisionamiento administrativo

Las migraciones ya aplicadas en producción no deben volver a ejecutarse como parte de esta publicación. Las siguientes copias locales se sanearon antes de su incorporación a Git y, por tanto, no son copias byte por byte de los SQL aplicados anteriormente:

- `202609140001_courses_cms.sql`: se retiró la inserción y actualización de una cuenta administrativa con un hash fijo.
- `202609270001_profile_username_roles.sql`: se retiró la inserción y actualización de un perfil con privilegios `superadmin` asociada a una dirección de correo fija. Las columnas, el índice y el trigger de protección se conservan.

En instalaciones nuevas, un operador autorizado debe aprovisionar explícitamente una cuenta mediante el procedimiento interactivo documentado en `scripts/admin-security/CREAR-ADMIN.md`, después de preparar la estructura necesaria y verificar el destino. Para asignar roles de Supabase Auth se requiere un procedimiento autorizado por separado; las migraciones saneadas no los conceden automáticamente.

Existen dos pares con la misma versión: `202609270001` (perfiles y actividad del alumno) y `202610080001` (cuestionarios y recursos). Los sistemas que identifican migraciones solo por su versión pueden rechazarlas o considerar una de cada par ya aplicada. No se renumeraron porque las migraciones podrían estar registradas en producción. Antes de reconstruir una base nueva, inventariar el historial aplicado y preparar un baseline o una correspondencia de versiones, verificándolos en un entorno aislado. No aplicar cambios en producción para resolver el conflicto sin autorización y un plan de recuperación.
