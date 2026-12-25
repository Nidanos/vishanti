import { db } from "../infrastructure/database/index.js";
import { confirmLinkFor } from "../modules/m1_auth/services/auth.service.js";

// A learner's confirmation email never arrived: print a fresh link to send them another way. It replaces the
// emailed one and works for 24 hours. Check the address is theirs first: the link confirms it.
const email = process.argv[2];
if (!email) {
  console.error("Usage: pnpm user:confirm-link <email>");
  process.exit(1);
}
const link = await confirmLinkFor(email);
console.log(link ?? `No account waiting for confirmation with the email ${email}`);
await db.$client.end();
