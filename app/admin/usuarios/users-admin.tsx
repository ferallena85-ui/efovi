"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminUserRow, EFOVI_MASTER_USERNAME, membershipPlanLabels } from "../../lib/admin-users";

const input = "mt-2 w-full rounded-xl border border-violet-200 px-4 py-3 outline-none focus:border-violet-600";
type Filter = "all" | "active" | "disabled" | "free" | "efovi";
type NewUser = { email: string; password: string; username: string; firstName: string; lastName: string };

export function UsersAdmin() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<AdminUserRow | null>(null);
  const [creating, setCreating] = useState<NewUser | null>(null);
  const [message, setMessage] = useState("");
  const [actorRole, setActorRole] = useState<"admin" | "superadmin">("admin");
  const [actorUserId, setActorUserId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const response = await fetch("/api/admin/users", { cache: "no-store" });
    const json = await response.json();
    setLoading(false);
    if (!response.ok) return setMessage(json.error ?? "No se pudieron cargar los usuarios.");
    setUsers(json.users);
    setActorRole(json.actorRole === "superadmin" ? "superadmin" : "admin");
    setActorUserId(String(json.actorUserId ?? ""));
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const visible = useMemo(() => users.filter((user) => {
    const term = query.trim().toLowerCase();
    const matches = !term || [user.firstName, user.lastName, user.email, user.username].join(" ").toLowerCase().includes(term);
    const category = filter === "all" || (filter === "active" && !user.disabled) || (filter === "disabled" && user.disabled) || user.planCode === filter;
    return matches && category;
  }), [users, query, filter]);

  async function save() {
    if (!editing) return;
    setBusy(true); setMessage("");
    const response = await fetch("/api/admin/users", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(editing) });
    const json = await response.json(); setBusy(false);
    if (!response.ok) return setMessage(json.error ?? "No se pudo guardar.");
    setEditing(null); setMessage("Usuario actualizado correctamente."); await load();
  }

  async function toggle(user: AdminUserRow) {
    if (!confirm(`¿Querés ${user.disabled ? "habilitar" : "deshabilitar"} a ${user.email}?`)) return;
    const response = await fetch("/api/admin/users/status", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: user.id, disabled: !user.disabled }) });
    const json = await response.json();
    if (!response.ok) return setMessage(json.error ?? "No se pudo cambiar el estado.");
    setMessage(user.disabled ? "Usuario habilitado." : "Usuario deshabilitado: ya no puede iniciar sesión."); await load();
  }

  async function remove(user: AdminUserRow) {
    if (!confirm(`Esta acción eliminará definitivamente la cuenta de ${user.email} y su acceso a EFOVI. ¿Deseás continuar?`)) return;
    const response = await fetch(`/api/admin/users?id=${encodeURIComponent(user.id)}`, { method: "DELETE" });
    const json = await response.json();
    if (!response.ok) return setMessage(json.error ?? "No se pudo eliminar.");
    setMessage("Usuario eliminado correctamente."); await load();
  }

  async function createUser() {
    if (!creating) return;
    setBusy(true); setMessage("");
    const response = await fetch("/api/admin/users", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(creating) });
    const json = await response.json(); setBusy(false);
    if (!response.ok) return setMessage(json.error ?? "No se pudo crear el usuario.");
    setCreating(null); setMessage("Usuario creado con email confirmado. La contraseña temporal no fue almacenada en el perfil."); await load();
  }

  function canManage(user: AdminUserRow) {
    return actorRole === "superadmin" || user.role !== "superadmin";
  }

  function canDelete(user: AdminUserRow) {
    const isMaster = user.username.toUpperCase() === EFOVI_MASTER_USERNAME;
    return canManage(user) && !isMaster && user.id !== actorUserId;
  }

  return <main className="px-5 py-20 sm:px-8 lg:px-12 lg:py-12">
    <p className="text-xs font-black uppercase tracking-[.22em] text-violet-700">Administración EFOVI</p>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="mt-2 text-4xl font-black text-violet-950 sm:text-5xl">Usuarios</h1><p className="mt-3 text-slate-600">Gestioná perfiles, planes y acceso sin exponer credenciales.</p></div><button onClick={() => setCreating({ email: "", password: "", username: "", firstName: "", lastName: "" })} className="rounded-full bg-violet-800 px-6 py-3 font-black text-white">+ Nuevo usuario</button></div>
    <p className="mt-4 rounded-xl bg-violet-50 p-4 text-sm font-semibold text-violet-950">Los administradores pueden gestionar usuarios. Las cuentas Superadmin están protegidas.</p>
    {message ? <p role="status" className="mt-5 rounded-xl bg-violet-50 p-4 font-bold text-violet-950">{message}</p> : null}
    <section className="mt-8 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
      <div className="grid gap-4 lg:grid-cols-[minmax(260px,1fr)_auto] lg:items-center">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, email o username…" className="rounded-xl border border-violet-200 px-4 py-3" />
        <div className="flex flex-wrap gap-2">{([
          ["all", "Todos"], ["active", "Activos"], ["disabled", "Deshabilitados"], ["free", "Free"],
          ["efovi", "Membresía EFOVI"],
        ] as [Filter, string][]).map(([value, label]) => <button key={value} onClick={() => setFilter(value)} className={`rounded-full px-3 py-2 text-xs font-black ${filter === value ? "bg-violet-800 text-white" : "bg-violet-50 text-violet-900"}`}>{label}</button>)}</div>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm"><thead><tr className="border-b bg-violet-50"><th className="p-3">Usuario</th><th>Nombre y apellido</th><th>Email</th><th>Teléfono</th><th>Ubicación</th><th>Plan</th><th>Estado</th><th>Registro</th><th>Acciones</th></tr></thead>
          <tbody>{visible.map((user) => <tr key={user.id} className="border-b align-top"><td className="p-3"><b>{user.username || "—"}</b>{user.role === "superadmin" ? <span className="mt-1 block w-fit rounded-full bg-violet-900 px-2 py-1 text-[10px] font-black text-white">SUPERADMIN</span> : null}</td><td className="py-3">{[user.firstName, user.lastName].filter(Boolean).join(" ") || "—"}</td><td className="py-3">{user.email}</td><td className="py-3">{user.phone || "—"}</td><td className="py-3">{[user.city, user.province, user.country].filter(Boolean).join(", ") || "—"}</td><td className="py-3 font-bold">{user.role === "superadmin" ? "Acceso total" : membershipPlanLabels[user.planCode] ?? user.planCode}</td><td className="py-3"><span className={`rounded-full px-2 py-1 text-xs font-bold ${user.disabled ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>{user.disabled ? "Deshabilitado" : "Activo"}</span></td><td className="py-3">{new Date(user.createdAt).toLocaleDateString("es-AR")}</td><td className="py-3"><div className="flex flex-wrap gap-2">{canManage(user) ? <><button onClick={() => { setMessage(""); setEditing(user); }} className="font-black text-violet-800">Editar</button>{canDelete(user) ? <><button onClick={() => void toggle(user)} className="font-black text-amber-700">{user.disabled ? "Habilitar" : "Deshabilitar"}</button><button onClick={() => void remove(user)} className="font-black text-red-700">Eliminar</button></> : null}</> : <span className="font-bold text-slate-500">Cuenta protegida</span>}</div></td></tr>)}</tbody>
        </table>{loading ? <p className="p-8 text-center">Cargando usuarios…</p> : !visible.length ? <p className="p-8 text-center text-slate-500">No hay usuarios para este filtro.</p> : null}
      </div>
    </section>
    {editing ? <div className="fixed inset-0 z-[180] overflow-y-auto bg-black/55 p-3 sm:p-6"><div className="mx-auto max-w-3xl rounded-3xl bg-white p-5 sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.18em] text-violet-700">Editar usuario</p><h2 className="mt-1 text-3xl font-black text-violet-950">{editing.email}</h2></div><button onClick={() => setEditing(null)} className="grid h-11 w-11 place-items-center rounded-full border" aria-label="Cerrar">✕</button></div>
      <dl className="mt-6 grid gap-3 rounded-2xl bg-violet-50 p-4 text-sm sm:grid-cols-2"><div><dt className="font-black">ID</dt><dd className="break-all">{editing.id}</dd></div><div><dt className="font-black">Email confirmado</dt><dd>{editing.emailConfirmed ? "Sí" : "No"}</dd></div><div><dt className="font-black">Fecha de registro</dt><dd>{new Date(editing.createdAt).toLocaleString("es-AR")}</dd></div><div><dt className="font-black">Último acceso</dt><dd>{editing.lastSignInAt ? new Date(editing.lastSignInAt).toLocaleString("es-AR") : "Sin accesos"}</dd></div><div><dt className="font-black">Rol actual</dt><dd>{editing.role}</dd></div><div><dt className="font-black">Estado</dt><dd>{editing.disabled ? "Deshabilitado" : "Activo"}</dd></div></dl>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">{([
        ["firstName", "Nombre"], ["lastName", "Apellido"], ["phone", "Teléfono"], ["country", "País"], ["province", "Provincia"], ["city", "Localidad"], ["username", "Username"],
      ] as [keyof AdminUserRow, string][]).map(([key, label]) => <label key={key} className="font-bold">{label}<input value={String(editing[key] ?? "")} onChange={(event) => setEditing({ ...editing, [key]: event.target.value })} className={input} /></label>)}
        <label className="font-bold">Plan<select value={editing.planCode} onChange={(event) => setEditing({ ...editing, planCode: event.target.value })} className={input}><option value="free">Free</option><option value="efovi">Membresía EFOVI</option></select></label>
        <label className="font-bold">Rol<select value={editing.role} onChange={(event) => setEditing({ ...editing, role: event.target.value })} className={input}><option value="student">Alumno</option><option value="admin">Admin</option><option value="superadmin">Superadmin</option></select></label>
      </div><p className="mt-5 text-sm text-slate-500">Las contraseñas nunca se muestran ni se editan desde este panel.</p>
      <div className="mt-7 flex justify-end gap-3 border-t pt-5"><button onClick={() => setEditing(null)} className="rounded-full border px-5 py-3">Cancelar</button><button disabled={busy} onClick={() => void save()} className="rounded-full bg-violet-800 px-6 py-3 font-black text-white disabled:opacity-50">{busy ? "Guardando…" : "Guardar cambios"}</button></div>
    </div></div> : null}
    {creating ? <div className="fixed inset-0 z-[180] overflow-y-auto bg-black/55 p-3 sm:p-6"><div className="mx-auto max-w-xl rounded-3xl bg-white p-6 sm:p-8"><div className="flex justify-between"><div><p className="text-xs font-black uppercase tracking-[.18em] text-violet-700">Alta segura</p><h2 className="mt-1 text-3xl font-black text-violet-950">Nuevo usuario</h2></div><button onClick={() => setCreating(null)} className="h-11 w-11 rounded-full border">✕</button></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="font-bold">Nombre<input value={creating.firstName} onChange={(e) => setCreating({ ...creating, firstName: e.target.value })} className={input} /></label><label className="font-bold">Apellido<input value={creating.lastName} onChange={(e) => setCreating({ ...creating, lastName: e.target.value })} className={input} /></label><label className="font-bold sm:col-span-2">Email<input type="email" value={creating.email} onChange={(e) => setCreating({ ...creating, email: e.target.value })} className={input} /></label><label className="font-bold">Username<input value={creating.username} onChange={(e) => setCreating({ ...creating, username: e.target.value })} className={input} /></label><label className="font-bold">Contraseña temporal<input type="password" value={creating.password} onChange={(e) => setCreating({ ...creating, password: e.target.value })} className={input} /></label></div><p className="mt-4 text-sm text-slate-500">La contraseña viaja al endpoint protegido de Supabase Auth y no se guarda en profiles.</p><div className="mt-6 flex justify-end gap-3"><button onClick={() => setCreating(null)} className="rounded-full border px-5 py-3">Cancelar</button><button disabled={busy} onClick={() => void createUser()} className="rounded-full bg-violet-800 px-6 py-3 font-black text-white disabled:opacity-50">{busy ? "Creando…" : "Crear usuario"}</button></div></div></div> : null}
  </main>;
}
