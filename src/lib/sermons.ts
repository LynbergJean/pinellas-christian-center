import "server-only";
import { createClient } from "@/lib/supabase/server";

const COLUMNS = "id, youtube_id, title, preached_on";

/** The 100 newest sermons, or null if they can't be loaded. */
export async function listSermons() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sermons")
    .select(COLUMNS)
    .order("preached_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);
  // Show a message instead of crashing, so the rest of the page still works.
  if (error) console.error("Could not load the sermons", error);
  return data;
}

/** One sermon, or null if it doesn't exist. */
export async function getSermon(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("sermons").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}
