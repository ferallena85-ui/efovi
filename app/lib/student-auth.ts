import "server-only";
import { adminCms } from "./supabase-cms";

export async function authenticatedStudent(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  const admin = adminCms();
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return null;
  const [authUser, profile] = await Promise.all([
    admin.auth.admin.getUserById(data.user.id),
    admin.from("profiles").select("id,role").eq("id", data.user.id).maybeSingle(),
  ]);
  if (authUser.error || !authUser.data.user || profile.error || !profile.data) return null;
  const bannedUntil = authUser.data.user.banned_until ? new Date(authUser.data.user.banned_until).getTime() : 0;
  if (bannedUntil > Date.now()) return null;
  return data.user;
}

export async function studentCanAccessCourse(userId: string, course: { id:string;access_type?:string;access_modes?:string[];included_plan?:string|null }) {
  const db = adminCms();
  const profile = await db.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (profile.data?.role === "superadmin") return true;
  const { data } = await db.from("student_course_enrollments").select("user_id,status,source").eq("user_id", userId).eq("course_id", course.id).eq("status", "active").maybeSingle();
  if (data && data.source !== "membership") return true;
  const supportsMembership = course.access_type === "membership" || course.access_type === "paid_membership" || course.access_modes?.includes("included_in_membership");
  if (!supportsMembership && !data) return false;
  const membership = await db.from("membership_subscriptions").select("plan_code,status,expires_at").eq("user_id", userId).eq("status", "active").order("started_at", { ascending: false }).limit(1).maybeSingle();
  if (!membership.data || (membership.data.expires_at && new Date(membership.data.expires_at).getTime() <= Date.now())) return false;
  if (membership.data.plan_code === "efovi" || membership.data.plan_code === "membership_complete") return true;
  return membership.data.plan_code === "membership_courses" && course.included_plan !== "membership_complete";
}
