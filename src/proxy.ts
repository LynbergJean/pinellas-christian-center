import { createServerClient } from "@supabase/ssr";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { supabaseEnv } from "@/lib/supabase/env";

const addLanguage = createMiddleware(routing);

/** Sends /sermons to /ht/sermons or /en/sermons. The API, email links, and files have no language. */
function respond(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasNoLanguage = /^\/(api|auth)(\/|$)/.test(pathname) || pathname.includes(".");
  return hasNoLanguage ? NextResponse.next({ request }) : addLanguage(request);
}

/**
 * Runs before each page. It picks the language, and keeps people logged in by
 * refreshing their session.
 * It never sends anyone to a login page, because reading announcements is public.
 */
export async function proxy(request: NextRequest) {
  const { url, key } = supabaseEnv();
  let response = respond(request);

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = respond(request);
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        // Stops a CDN from caching one person's session and serving it to others.
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  // Don't add code between createServerClient and this line.
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
