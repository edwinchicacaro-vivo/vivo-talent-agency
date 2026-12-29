"use client";

import { createContext, useContext, type ReactNode } from "react";

export type AdminRole = "superadmin" | "editor" | "lectura";

type AdminAccessValue = {
  role: AdminRole;
  canEdit: boolean;
  isSuperadmin: boolean;
};

const AdminAccessContext = createContext<AdminAccessValue>({
  role: "lectura",
  canEdit: false,
  isSuperadmin: false,
});

export function AdminAccessProvider({
  role,
  children,
}: {
  role: AdminRole;
  children: ReactNode;
}) {
  return (
    <AdminAccessContext.Provider
      value={{
        role,
        canEdit: role === "superadmin" || role === "editor",
        isSuperadmin: role === "superadmin",
      }}
    >
      {children}
    </AdminAccessContext.Provider>
  );
}

export function useAdminAccess() {
  return useContext(AdminAccessContext);
}

export function roleLabel(role: string) {
  if (role === "superadmin") return "Superadmin";
  if (role === "editor") return "Editor";
  if (role === "lectura") return "Solo lectura";
  return role;
}
