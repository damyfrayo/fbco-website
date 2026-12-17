import { z } from "zod";

/** Shared by the public registration form (client) and its server action. */
export const memberRegistrationSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(80),
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  phone: z
    .string()
    .trim()
    .max(30)
    .optional()
    .transform((v) => v || undefined),
  city: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => v || undefined),
  isFirstTimeVisitor: z.boolean().default(false),
  receiveUpdates: z.boolean().default(true),
});

export type MemberRegistrationInput = z.infer<typeof memberRegistrationSchema>;

export const eventSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(5000).optional(),
  location: z.string().trim().max(200).optional(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date().optional(),
  imageUrl: z.url().optional(),
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
});

export type EventInput = z.infer<typeof eventSchema>;

export const prayerRequestSchema = z
  .object({
    name: z.string().trim().max(120).optional().transform((v) => v || undefined),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(200)
      .optional()
      .transform((v) => v || undefined)
      .refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email"),
    phone: z.string().trim().max(30).optional().transform((v) => v || undefined),
    request: z.string().trim().min(5, "Please tell us what to pray about").max(3000, "Please keep it under 3000 characters"),
    wantsContact: z.boolean().default(false),
  })
  .refine((d) => !d.wantsContact || d.email || d.phone, {
    message: "Add an email or phone number so we can reach you",
    path: ["phone"],
  });

export type PrayerRequestInput = z.infer<typeof prayerRequestSchema>;
