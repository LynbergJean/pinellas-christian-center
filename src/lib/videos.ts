import "server-only";
import { createClient } from "@/lib/supabase/server";

// The table is called "sermons" because sermons were the first videos on the site.
// "*" also works before the "link" column is added to the live database.
const COLUMNS = "*";

/** The 100 newest videos, or null if they can't be loaded. */
export async function listVideos() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sermons")
    .select(COLUMNS)
    .order("preached_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);
  // Show a message instead of crashing, so the rest of the page still works.
  if (error) console.error("Could not load the videos", error);
  return data;
}

/** One video, or null if it doesn't exist. */
export async function getVideo(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("sermons").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}
