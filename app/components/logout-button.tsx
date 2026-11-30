"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { logoutUser } from "../lib/logout-user";

export function LogoutButton({ className = "", onLoggedOut }: { className?: string; onLoggedOut?: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    if (busy) return;
    setBusy(true);
    try {
      await logoutUser();
    } finally {
      onLoggedOut?.();
      router.replace("/");
      router.refresh();
    }
  }

  return <button type="button" disabled={busy} onClick={() => void logout()} className={className}>{busy ? "Cerrando sesión…" : "Cerrar sesión"}</button>;
}
