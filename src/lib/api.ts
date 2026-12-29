import "server-only";
import type { z } from "zod";

export function errorResponse(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

/** Turns a database error into a response, without leaking details to visitors. */
export function databaseError(error: { code?: string; message: string }) {
  if (error.code === "42501") return errorResponse(403, "You don't have permission to do that");
  if (error.code === "23503") return errorResponse(400, "That group doesn't exist");
  console.error("Database error", error);
  return errorResponse(500, "Something went wrong. Please try again.");
}

/** Reads and checks a JSON body. Gives back either the data or a ready-made error response. */
export async function readBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ data: z.output<T>; response?: never } | { data?: never; response: Response }> {
  const body: unknown = await request.json().catch(() => undefined);
  const result = schema.safeParse(body);
  if (result.success) return { data: result.data };
  return { response: errorResponse(400, result.error.issues[0].message) };
}
