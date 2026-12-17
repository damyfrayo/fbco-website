import {
  boolean,
  customType,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/* ------------------------------------------------------------------ *
 * Members - created by the public registration form
 * ------------------------------------------------------------------ */
export const memberStatus = pgEnum("member_status", ["active", "inactive"]);

export const members = pgTable("members", {
  id: uuid("id").primaryKey().defaultRandom(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  city: text("city"),
  isFirstTimeVisitor: boolean("is_first_time_visitor").notNull().default(false),
  /** Consent to receive event invitations / announcements by email. */
  receiveUpdates: boolean("receive_updates").notNull().default(true),
  status: memberStatus("status").notNull().default("active"),
  ...timestamps,
});

/* ------------------------------------------------------------------ *
 * Events - managed in the admin CMS, shown on the public site
 * ------------------------------------------------------------------ */
export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category"),
  description: text("description"),
  location: text("location"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  imageUrl: text("image_url"),
  isPublished: boolean("is_published").notNull().default(false),
  isFeatured: boolean("is_featured").notNull().default(false),
  ...timestamps,
});

/* ------------------------------------------------------------------ *
 * Invitations - emails the admin sends to members (e.g. a new program)
 * ------------------------------------------------------------------ */
export const invitationAudience = pgEnum("invitation_audience", [
  "all_members",
  "subscribed_members",
]);
export const invitationStatus = pgEnum("invitation_status", [
  "draft",
  "scheduled",
  "sending",
  "sent",
  "partial",
  "failed",
]);

export const invitations = pgTable("invitations", {
  id: uuid("id").primaryKey().defaultRandom(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  imageUrl: text("image_url"),
  /** Optional: the event this invitation promotes. */
  eventId: uuid("event_id").references(() => events.id, { onDelete: "set null" }),
  audience: invitationAudience("audience").notNull().default("subscribed_members"),
  status: invitationStatus("status").notNull().default("draft"),
  recipientCount: integer("recipient_count").notNull().default(0),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  createdBy: uuid("created_by").references(() => adminUsers.id, { onDelete: "set null" }),
  ...timestamps,
});

export const invitationRecipients = pgTable("invitation_recipients", {
  id: uuid("id").primaryKey().defaultRandom(),
  invitationId: uuid("invitation_id")
    .notNull()
    .references(() => invitations.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  status: text("status").notNull().default("pending"),
  resendEmailId: text("resend_email_id"),
  error: text("error"),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ *
 * Site settings - key/value JSON the admin edits in "Configure"
 * e.g. key = "contact" | "service_times" | "social" | "hero"
 * ------------------------------------------------------------------ */
export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/* ------------------------------------------------------------------ *
 * Admin users - people who can sign in to /admin
 * ------------------------------------------------------------------ */
export const adminRole = pgEnum("admin_role", ["admin", "editor"]);

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: adminRole("role").notNull().default("editor"),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  ...timestamps,
});

export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;
export type ChurchEvent = typeof events.$inferSelect;
export type NewChurchEvent = typeof events.$inferInsert;
export type Invitation = typeof invitations.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;

/* ------------------------------------------------------------------ *
 * Rate limits - fixed-window counters used for spam / brute-force
 * protection on public forms and admin sign-in (see lib/spam.ts)
 * ------------------------------------------------------------------ */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

/* ------------------------------------------------------------------ *
 * Admin invites - the only way to create an admin account.
 * An existing admin invites by email; the person opens the one-time link,
 * sets their name and password, and the invite is marked accepted.
 * Only a SHA-256 hash of the link token is stored.
 * ------------------------------------------------------------------ */
export const adminInvites = pgTable("admin_invites", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull(),
  name: text("name"),
  role: adminRole("role").notNull().default("editor"),
  tokenHash: text("token_hash").notNull().unique(),
  invitedBy: uuid("invited_by").references(() => adminUsers.id, { onDelete: "set null" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export type AdminInvite = typeof adminInvites.$inferSelect;

/* ------------------------------------------------------------------ *
 * Uploaded images (event photos). Stored in the database so uploads
 * work on Vercel without a separate file store. Images are resized in
 * the browser before upload, so each one is a few hundred KB.
 * ------------------------------------------------------------------ */
const bytea = customType<{ data: Buffer; driverData: Buffer | Uint8Array | string }>({
  dataType: () => "bytea",
  toDriver: (value) => value,
  fromDriver: (value) => {
    if (typeof value === "string") {
      // Neon's HTTP driver returns bytea as a hex string ("\\x...").
      return Buffer.from(value.startsWith("\\x") ? value.slice(2) : value, "hex");
    }
    return Buffer.from(value);
  },
});

export const uploads = pgTable("uploads", {
  id: uuid("id").primaryKey().defaultRandom(),
  contentType: text("content_type").notNull(),
  data: bytea("data").notNull(),
  size: integer("size").notNull(),
  width: integer("width"),
  height: integer("height"),
  uploadedBy: uuid("uploaded_by").references(() => adminUsers.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export type Upload = typeof uploads.$inferSelect;

/* ------------------------------------------------------------------ *
 * Prayer requests - sent from the public /prayer page, read by the
 * pastoral team in Admin > Prayer requests. Never shown publicly.
 * ------------------------------------------------------------------ */
export const prayerRequests = pgTable("prayer_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  email: text("email"),
  phone: text("phone"),
  request: text("request").notNull(),
  /** The person would like someone from the church to contact them. */
  wantsContact: boolean("wants_contact").notNull().default(false),
  /** "new" until someone on the team marks it as prayed for. */
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export type PrayerRequest = typeof prayerRequests.$inferSelect;
