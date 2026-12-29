import { supabase } from "@/lib/supabase/client";
import { isDemoMode } from "@/lib/demo";

export async function getSessionUser() {
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function checkIsAdmin() {
  if (isDemoMode()) return true;
  const { data, error } = await supabase.rpc("claim_admin");
  if (!error && typeof data === "boolean") return data;
  const fallback = await supabase.rpc("is_admin");
  return Boolean(fallback.data);
}

export type TeamProfile = {
  name: string | null;
  email: string;
  role: "superadmin" | "editor" | "lectura";
};

export async function getTeamProfile(): Promise<TeamProfile | null> {
  if (isDemoMode()) {
    return {
      name: "Edwin Chica Caro",
      email: "director@vivoentretenimiento.co",
      role: "superadmin",
    };
  }
  await supabase.rpc("claim_admin");
  const { data, error } = await supabase.rpc("my_team_profile");
  if (error || !data) return null;
  const row = (Array.isArray(data) ? data[0] : data) as TeamProfile | undefined;
  if (!row?.email || (row.role !== "superadmin" && row.role !== "editor" && row.role !== "lectura")) return null;
  return row;
}

export async function getAdminRole() {
  if (isDemoMode()) return "superadmin" as const;
  await supabase.rpc("claim_admin");
  const { data, error } = await supabase.rpc("admin_role");
  if (error || (data !== "superadmin" && data !== "editor" && data !== "lectura")) return null;
  return data;
}
