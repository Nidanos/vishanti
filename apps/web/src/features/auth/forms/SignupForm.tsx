"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { storeValue } from "../utils/formStorage";
import SignupFields from "./SignupFields";
import SignupConsents from "./SignupConsents";
import SignupEmailSent from "./SignupEmailSent";
import { isAdult, validateField, validateSignup, type ValidatedField } from "./signupValidation";
import { registerUser } from "./signupService";
import { getInitialSignupData, type SignupErrors, type SignupFormData } from "./signupTypes";

export default function SignupForm() {
  const [sentTo, setSentTo] = useState("");
  const [data, setData] = useState<SignupFormData>(getInitialSignupData);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [status, setStatus] = useState("");

  function update<K extends keyof SignupFormData>(key: K, value: SignupFormData[K]) {
    // One click can set two fields (the consent box sets terms and privacy): build on the latest state, not `data`.
    setData((previous) => ({ ...previous, [key]: value }));
    const next = { ...data, [key]: value };
    const errKey = key as keyof SignupErrors;
    if (errors[errKey]) setErrors((p) => ({ ...p, [errKey]: validateField(key as ValidatedField, next) }));
    if (key === "password" && data.confirmPassword && errors.confirmPassword) {
      setErrors((p) => ({ ...p, confirmPassword: validateField("confirmPassword", next) }));
    }
    setStatus("");
    if (key === "fullName" || key === "email") {
      storeValue(`signup-${key === "fullName" ? "name" : "email"}`, value as string);
    }
  }

  const handleBlur = (k: ValidatedField) => data[k] && setErrors((p) => ({ ...p, [k]: validateField(k, data) }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateSignup(data);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setIsLoading(true);
    try {
      await registerUser(data);
      setSentTo(data.email.trim());
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Registration failed.");
    } finally {
      setIsLoading(false);
    }
  }

  if (sentTo) return <SignupEmailSent email={sentTo} />;

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
      <SignupFields data={data} showPassword={showPassword} showConfirmPassword={showConfirmPassword}
        errors={errors} onChange={update} onBlur={handleBlur}
        setShowPassword={setShowPassword} setShowConfirmPassword={setShowConfirmPassword} />
      <SignupConsents {...data} errors={errors} showOptionalConsent={isAdult(data.dateOfBirth)}
        onTermsChange={(v) => update("acceptTerms", v)} onPrivacyChange={(v) => update("acceptPrivacy", v)}
        onAiTrainingChange={(v) => update("aiTraining", v)} onResearchChange={(v) => update("research", v)} />
      {status && <p role="status" aria-live="polite" className="text-sm text-indigo-200">{status}</p>}
      <Button type="submit" disabled={isLoading}
        className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-4 font-semibold text-white disabled:opacity-60">
        {isLoading ? "Creating account..." : "Create Account →"}
      </Button>
    </form>
  );
}
