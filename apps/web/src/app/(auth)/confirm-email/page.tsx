import LoginLayout from "@/features/auth/layout/LoginLayout";
import WelcomePanel from "@/features/auth/layout/WelcomePanel";
import ConfirmEmailCard from "@/features/auth/layout/ConfirmEmailCard";

export default function ConfirmEmailPage() {
    return (
        <LoginLayout>
            <WelcomePanel variant="signup" />
            <ConfirmEmailCard />
        </LoginLayout>
    );
}
