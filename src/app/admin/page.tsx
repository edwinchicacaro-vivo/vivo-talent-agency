import type { Metadata } from "next";
import { AdminPlaceholder } from "@/components/site/AdminPlaceholder";

export const metadata: Metadata = {
  title: "Panel del equipo — Vivo Talent Agency",
  description: "Acceso privado del equipo de Vivo Talent Agency.",
  robots: { index: false },
};

export default function AdminPage() {
  return <AdminPlaceholder />;
}
