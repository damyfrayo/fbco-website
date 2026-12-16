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
