import { MailCheck } from "lucide-react";
import AuthHeader from "./AuthHeader";
import WelcomeMessage from "./WelcomeMessage";
import ConfirmEmail from "../forms/ConfirmEmail";

function ConfirmEmailCard() {
    return (
        <section className="relative rounded-2xl border border-indigo-300/20 bg-slate-950/25 p-6 shadow-xl backdrop-blur-sm sm:p-8 lg:p-10">
            <AuthHeader variant="signup" />

            <div className="text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-violet-300/20 bg-violet-500/20 text-violet-200 shadow-lg shadow-violet-500/20">
                    <MailCheck size={36} />
                </div>

                <div className="mt-5">
                    <WelcomeMessage title="Confirm your email" subtitle="One click proves this address is yours." />
                </div>
            </div>

            <ConfirmEmail />
        </section>
    );
}

export default ConfirmEmailCard;
