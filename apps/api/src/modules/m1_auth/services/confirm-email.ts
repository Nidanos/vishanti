// The "confirm your email" email sent at sign-up. No name in it: the email provider gets only the address.
export function confirmEmail(link: string, hours: number) {
  const subject = "Confirm your email for Vishanti";
  const text = `Hi,

Welcome to Vishanti. Confirm this email address with this link within ${hours} hours, then log in:

${link}

If you didn't sign up, ignore this email: without the confirmation nobody can log in with this address.

Vishanti by Nidanos`;
  const html = `<p>Hi,</p>
<p>Welcome to Vishanti. Confirm this email address within ${hours} hours, then log in:</p>
<p><a href="${link}" style="display:inline-block;padding:10px 18px;background:#6d28d9;color:#fff;border-radius:8px;text-decoration:none">Confirm my email</a></p>
<p>If you didn't sign up, ignore this email: without the confirmation nobody can log in with this address.</p>
<p>Vishanti by Nidanos</p>`;
  return { subject, text, html };
}

// Sign-up with an address that already has an account: the screen says the same as for a new one, and the
// owner gets this, with a reset link in case they forgot the password.
export function alreadyRegisteredEmail(link: string, minutes: number) {
  const subject = "You already have a Vishanti account";
  const text = `Hi,

Someone (hopefully you) tried to sign up to Vishanti with this email address, which already has an account. Log in with your password, or choose a new one with this link within ${minutes} minutes:

${link}

If it wasn't you, ignore this email: nothing has changed.

Vishanti by Nidanos`;
  const html = `<p>Hi,</p>
<p>Someone (hopefully you) tried to sign up to Vishanti with this email address, which already has an account. Log in with your password, or choose a new one within ${minutes} minutes:</p>
<p><a href="${link}" style="display:inline-block;padding:10px 18px;background:#6d28d9;color:#fff;border-radius:8px;text-decoration:none">Set a new password</a></p>
<p>If it wasn't you, ignore this email: nothing has changed.</p>
<p>Vishanti by Nidanos</p>`;
  return { subject, text, html };
}
