import type { Metadata } from "next";
import { DashboardClient } from "./dashboard-client";

export const metadata: Metadata = {
  title: "Mi espacio | EFOVI",
  description: "Tu espacio personal de aprendizaje en EFOVI.",
};

export default function StudentSpacePage() {
  return <DashboardClient />;
}
