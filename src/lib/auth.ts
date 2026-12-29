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

export async function getAdminRole() {
  if (isDemoMode()) return "superadmin" as const;
  await supabase.rpc("claim_admin");
  const { data, error } = await supabase.rpc("admin_role");
  if (error || (data !== "superadmin" && data !== "editor" && data !== "lectura")) return null;
  return data;
}
