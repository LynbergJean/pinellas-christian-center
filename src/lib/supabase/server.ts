import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";
import { supabaseEnv } from "./env";

/** Use in server components and API routes. Make a new one for every request. */
export async function createClient() {
  // Waits for a real visit. Next.js also renders pages early, to load links
  // faster, and database calls fail there.
  await io();
  const cookieStore = await cookies();
  const { url, key } = supabaseEnv();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server components can't write cookies. src/proxy.ts refreshes them instead.
        }
      },
    },
  });
}
