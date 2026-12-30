import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Nueva contraseña",
  description: "Crea una nueva contraseña para tu cuenta.",
  robots: { index: false, follow: false },
};

export default function ResetLayout({ children }: { children: ReactNode }) {
  return children;
}
