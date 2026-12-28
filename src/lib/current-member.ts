import "server-only";
import { createClient } from "@/lib/supabase/server";

/** The logged-in person's id, name and role, or null for a visitor. */
export async function getCurrentMember() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", auth.claims.sub)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { ...data, isStaff: data.role === "leader" || data.role === "admin" };
}
