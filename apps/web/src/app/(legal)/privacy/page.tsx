import type { Metadata } from "next";
import LegalPage from "@/features/legal/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy · Vishanti" };

export default function PrivacyPage() {
    return <LegalPage file="privacy-policy.md" />;
}
