"use server";

import type { AuthError } from "@supabase/supabase-js";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";

/** A key under "auth.errors" in the messages files. */
export type AuthProblem = "email" | "password" | "wrong" | "short" | "weak" | "expired" | "wait" | "failed";
export type AuthState = {
  error?: AuthProblem;
  /** The password email was sent. */
  sent?: boolean;
  /** The email link was already used up, so only the password still needs saving. */
  linkUsed?: boolean;
};

const MIN_PASSWORD = 8; // Same as minimum_password_length in Supabase.

const text = (form: FormData, field: string) => String(form.get(field) ?? "");

/** Problems any of the forms can run into. */
function commonProblem(error: AuthError): AuthProblem {
  if (error.status === 429) return "wait";
  console.error("Login problem", error);
  return "failed";
}

// Logging in happens on the server, not in the browser, because Safari forgets
// logins saved by the browser's own code after 7 days.
export async function logIn(locale: Locale, _: AuthState, form: FormData): Promise<AuthState> {
  const email = text(form, "email").trim();
  const password = text(form, "password");
  if (!email) return { error: "email" };
  if (!password) return { error: "password" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.code === "invalid_credentials" ? "wrong" : commonProblem(error) };
  return redirect({ href: "/admin", locale });
}

export async function logOut(locale: Locale) {
  const supabase = await createClient();
  // "local" keeps the person logged in on their other devices.
  await supabase.auth.signOut({ scope: "local" });
  redirect({ href: "/login", locale });
}

/** Never says whether the email has an account, so strangers can't check who does. */
export async function sendPasswordLink(_: AuthState, form: FormData): Promise<AuthState> {
  const email = text(form, "email").trim();
  if (!email.includes("@")) return { error: "email" };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  return error ? { error: commonProblem(error) } : { sent: true };
}

/**
 * Uses the link from the email and saves the new password together. The link
 * works once, and some email apps open links by themselves to check them, so
 * opening the page must not use it up.
 */
export async function resetPassword(
  locale: Locale,
  tokenHash: string,
  previous: AuthState,
  form: FormData,
): Promise<AuthState> {
  const password = text(form, "password");
  const { linkUsed } = previous;
  if (password.length < MIN_PASSWORD) return { error: "short", linkUsed };

  const supabase = await createClient();
  if (!linkUsed) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
    if (error) return { error: error.code === "otp_expired" ? "expired" : commonProblem(error) };
  }

  const { error } = await supabase.auth.updateUser({ password });
  // Choosing the old password again is fine: it works, and they know it now.
  if (error && error.code !== "same_password") {
    return { error: error.code === "weak_password" ? "weak" : commonProblem(error), linkUsed: true };
  }
  return redirect({ href: "/admin", locale });
}
