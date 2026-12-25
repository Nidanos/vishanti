"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api/client";

type Status = "confirming" | "confirmed" | "failed";

const button =
    "mt-6 inline-block rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 font-semibold text-white transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-violet-400";

// Opened from the sign-up email. The token is in the link's #fragment, which browsers never send to a server.
function ConfirmEmail() {
    const [status, setStatus] = useState<Status>("confirming");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
        if (!token) {
            setStatus("failed");
            setMessage("This page needs the link from your sign-up email.");
            return;
        }
        api("/auth/confirm-email", { method: "POST", body: JSON.stringify({ token }) })
            .then(() => setStatus("confirmed"))
            .catch((err) => {
                setStatus("failed");
                setMessage(err instanceof ApiError && err.body.code === "CONFIRM_LINK_INVALID" ? err.body.message : "Something went wrong. Please try again.");
            });
    }, []);

    if (status === "confirming") return <p role="status" className="mt-8 text-center text-sm text-indigo-200">Confirming your email…</p>;

    return (
        <div role="status" className="mt-8 text-center">
            <p className="text-sm text-indigo-200">{status === "confirmed" ? "Your email is confirmed. You can log in now." : message}</p>
            <Link href="/login" className={button}>
                Go to Log In
            </Link>
        </div>
    );
}

export default ConfirmEmail;
