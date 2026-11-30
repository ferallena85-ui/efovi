"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { validateStoredStudentSession } from "../lib/student-session-client";

export function StudentAccountGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    let active = true;
    void validateStoredStudentSession().then((result) => {
      if (!active) return;
      if (!result.valid) {
        router.replace(`/ingresar?next=${encodeURIComponent(pathname)}`);
        return;
      }
      setAllowed(true);
    });
    return () => { active = false; };
  }, [pathname, router]);
  if (!allowed) return <main className="grid min-h-[65vh] place-items-center bg-[#fbf9ff] px-4"><p className="rounded-2xl bg-white p-6 font-bold text-violet-900 shadow-sm">Verificando tu cuenta…</p></main>;
  return children;
}
