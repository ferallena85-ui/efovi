import type { Metadata } from "next";
import { StudentClassroom } from "./student-classroom";

export const metadata: Metadata = {
  title: "Aula de Liderazgo Personal | EFOVI",
  description: "Experiencia demostrativa de cursado de Liderazgo Personal en EFOVI.",
};

export default async function ClassroomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <StudentClassroom slug={slug} />;
}
