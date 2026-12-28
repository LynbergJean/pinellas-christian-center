import { z } from "zod";
import { fileTypeFromName, normalizeInstagramUrl } from "@/lib/media";
import type { Database } from "@/lib/database.types";

type Enums = Database["public"]["Enums"];

export const categories = [
  "general",
  "service",
  "event",
  "birthday",
  "rehearsal",
] as const satisfies readonly Enums["announcement_category"][];

export const statuses = ["pending", "published"] as const satisfies readonly Enums["announcement_status"][];

const uploadedFile = z
  .object({
    kind: z.enum(["audio", "video"]),
    storagePath: z.string().regex(/^[0-9a-f-]{36}\.[a-z0-9]+$/, "Upload the file with uploadMedia() first"),
  })
  .refine((m) => fileTypeFromName(m.storagePath)?.kind === m.kind, "The file doesn't match its kind");

const instagramPost = z.object({
  kind: z.literal("instagram"),
  url: z.string().transform((value, ctx) => {
    const url = normalizeInstagramUrl(value);
    if (url) return url;
    ctx.addIssue({ code: "custom", message: "Paste a link to an Instagram post or reel" });
    return z.NEVER;
  }),
});

const fields = {
  title: z.string("Add a title").trim().min(1, "Add a title").max(200),
  body: z.string().trim().max(10_000),
  category: z.enum(categories),
  groupId: z.uuid().nullable(),
  eventAt: z.iso.datetime({ offset: true }).nullable(),
};

export const createAnnouncementSchema = z.object({
  title: fields.title,
  body: fields.body.default(""),
  category: fields.category.default("general"),
  groupId: fields.groupId.default(null),
  eventAt: fields.eventAt.default(null),
  media: z.array(z.discriminatedUnion("kind", [uploadedFile, instagramPost])).max(5).default([]),
});

export const updateAnnouncementSchema = z
  .object({ ...fields, status: z.enum(statuses) })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, "Nothing to change");

export const listAnnouncementsSchema = z.object({
  category: z.enum(categories).optional(),
  groupId: z.uuid().optional(),
  status: z.enum(statuses).default("published"),
});
