"use server";

import { createClient } from "@/lib/supabase/server";

/** A key under "connect.errors" in the messages files. */
export type ConnectProblem = "name" | "email" | "message" | "failed";
export type ConnectState = {
  error?: ConnectProblem;
  sent?: boolean;
  /** What they typed, so a mistake doesn't erase it. */
  values?: { name: string; email: string; phone: string; message: string };
};

const text = (form: FormData, field: string) => String(form.get(field) ?? "").trim();

export async function sendMessage(_: ConnectState, form: FormData): Promise<ConnectState> {
  const values = {
    name: text(form, "name"),
    email: text(form, "email"),
    phone: text(form, "phone"),
    message: text(form, "message"),
  };
  if (!values.name) return { error: "name", values };
  if (!/^\S+@\S+\.\S+$/.test(values.email)) return { error: "email", values };
  if (!values.message) return { error: "message", values };

  const supabase = await createClient();
  const { error } = await supabase
    .from("connect_messages")
    .insert({ ...values, phone: values.phone || null });
  if (error) {
    console.error("Connect form problem", error);
    return { error: "failed", values };
  }
  return { sent: true };
}