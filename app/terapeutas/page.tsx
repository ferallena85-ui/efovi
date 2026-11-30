import { redirect } from "next/navigation";

// Compatibilidad para enlaces antiguos. El directorio único vive en /docentes.
export default function LegacyTeachersPage() {
  redirect("/docentes");
}
