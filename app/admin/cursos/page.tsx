import { redirect } from "next/navigation";
import { isAdminSession } from "../../lib/admin-auth";
import { CoursesAdmin } from "./courses-admin";
export const dynamic = "force-dynamic";
export default async function Page() { if (!await isAdminSession()) redirect("/admin"); return <CoursesAdmin />; }
