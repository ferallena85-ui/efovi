import { redirect } from "next/navigation";
import { isAdminSession } from "../../lib/admin-auth";
import { UsersAdmin } from "./users-admin";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  if (!await isAdminSession()) redirect("/admin");
  return <UsersAdmin />;
}
