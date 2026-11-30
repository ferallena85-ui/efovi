import { studentSupabase } from "./student-supabase";

export async function validateStoredStudentSession() {
  const client = studentSupabase();
  const { data } = await client.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { valid: false as const, reason: "missing" as const };
  const response = await fetch("/api/auth/validate", { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!response.ok) {
    await client.auth.signOut({ scope: "local" });
    return { valid: false as const, reason: "invalid" as const };
  }
  const body = await response.json();
  return { valid: true as const, accessToken: token, profile: body.profile };
}
