"use client";

import { studentSupabase } from "./student-supabase";

export async function logoutUser() {
  const client = studentSupabase();
  try {
    await client.auth.signOut({ scope: "local" }).catch(() => undefined);
  } finally {
    window.dispatchEvent(new Event("efovi:auth-changed"));
  }
}
