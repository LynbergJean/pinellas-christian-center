// Next.js only fills in NEXT_PUBLIC_ variables when the full name is written
// out, so don't turn these into a dynamic lookup.
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase isn't set up. Copy .env.example to .env.local and fill it in.");
  }
  return { url, key };
}
