import Link from "next/link";
import { MailCheck } from "lucide-react";

export default function SignupEmailSent({ email }: { email: string }) {
  return (
    <div role="status" className="mt-8 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-violet-300/20 bg-violet-500/20 text-violet-200 shadow-lg shadow-violet-500/20">
        <MailCheck size={36} />
      </div>
      <h2 className="mt-5 text-2xl font-semibold text-white">Check your email</h2>
      <p className="mt-3 text-sm text-indigo-200">
        We sent a link to <span className="font-medium text-white">{email}</span>. Open it to confirm your address, then log in.
        It works for 24 hours. Nothing there? Look in spam.
      </p>
      <Link href="/login"
        className="mt-6 inline-block rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-6 py-3 font-semibold text-white transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-violet-400">
        Go to Log In
      </Link>
    </div>
  );
}
