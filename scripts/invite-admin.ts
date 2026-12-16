/**
 * Create an admin invitation from the command line. Use this for the very first
 * admin (there is no sign-up page), or to get back in if everyone is locked out.
 *
 *   npm run admin:invite -- someone@example.com "Their Name"
 *   npm run admin:invite -- someone@example.com "Their Name" editor
 *
 * Prints a one-time link (valid 7 days). Also emails it when RESEND_API_KEY and
 * EMAIL_FROM are set. Uses DATABASE_URL from .env / .env.local, like the website.
 */
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

async function main() {
  const [email, name, roleArg] = process.argv.slice(2);
  if (!email || !email.includes("@")) {
    console.error('Usage: npm run admin:invite -- someone@example.com "Their Name" [admin|editor]');
    process.exit(1);
  }
  const role = roleArg === "editor" ? "editor" : "admin";
  const { createAdminInvite } = await import("../lib/invites");
  const { link, emailed, expiresAt } = await createAdminInvite({ email, name: name ?? null, role });
  console.log(`\nInvitation created for ${email} (${role}).`);
  console.log(emailed ? "It was emailed to them. The link is also below." : "Email isn't configured, so send them this link yourself:");
  console.log(`\n  ${link}\n`);
  console.log(`It works once and expires ${expiresAt.toDateString()}.`);
  if (!process.env.NEXT_PUBLIC_SITE_URL) console.log("(Set NEXT_PUBLIC_SITE_URL so links use your real domain instead of localhost.)");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
