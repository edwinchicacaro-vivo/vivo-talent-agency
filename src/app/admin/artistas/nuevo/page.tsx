"use client";

import { NewArtistForm } from "@/components/admin/NewArtistForm";
import { useAdminAccess } from "@/lib/admin-access";

export default function NewArtistPage() {
  const { canEdit } = useAdminAccess();
  if (!canEdit) {
    return <p className="text-sm text-muted-foreground">Tu rol es de solo lectura. No puedes crear artistas.</p>;
  }
  return <NewArtistForm />;
}
