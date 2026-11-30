import { isAdminSession } from "../lib/admin-auth";
import { AdminNav } from "./admin-nav";
export const dynamic="force-dynamic";
export default async function AdminLayout({children}:{children:React.ReactNode}){const logged=await isAdminSession();if(!logged)return children;return <div className="min-h-screen bg-[#f7f4fb] text-slate-950 lg:pl-72"><AdminNav/><div className="min-h-screen">{children}</div></div>}
