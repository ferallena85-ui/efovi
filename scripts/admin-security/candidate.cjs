// Prototipo aislado: no está conectado a la aplicación ni accede a Supabase.
// El adaptador de producción deberá buscar en admin_users con la clave de servidor.
async function resolveAdminLogin(identity, password, services) {
  if (typeof identity !== "string" || typeof password !== "string") return null;
  const username = identity.trim();
  if (!username || !password) return null;
  if (username !== "admin") {
    const authenticated = await services.signIn(username, password);
    if (authenticated?.user) {
      const role = await services.getRole(authenticated.user.id);
      return role === "admin" || role === "superadmin" ? { userId: authenticated.user.id, role } : null;
    }
  }
  const account = await services.findAdmin(username);
  if (!account || account.active !== true || typeof account.passwordHash !== "string") return null;
  if (!await services.compare(password, account.passwordHash)) return null;
  // Conserva el formato de sesión del camino admin_users existente.
  return { userId: "local-admin", role: "admin" };
}
module.exports = { resolveAdminLogin };
