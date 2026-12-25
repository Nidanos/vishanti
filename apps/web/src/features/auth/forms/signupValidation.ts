import { getEmailError, getPasswordError } from "../utils/validation";
import type { SignupErrors, SignupFormData } from "./signupTypes";

export type ValidatedField = "fullName" | "email" | "password" | "confirmPassword" | "dateOfBirth";
export type SignupInput = SignupFormData;

export function isAdult(dateOfBirth: string) {
  const today = new Date().toISOString().slice(0, 10);
  return dateOfBirth !== "" && dateOfBirth <= `${Number(today.slice(0, 4)) - 18}${today.slice(4)}`;
}

export function validateField(field: ValidatedField, data: SignupFormData): string | undefined {
  if (field === "fullName") {
    const name = data.fullName.trim();
    if (!name || name.length > 80) return "Name must contain 1–80 characters";
  }
  if (field === "email") return getEmailError(data.email);
  if (field === "password") return getPasswordError(data.password);
  if (field === "confirmPassword") {
    if (!data.confirmPassword) return "Please confirm your password";
    if (data.password !== data.confirmPassword) return "Passwords do not match";
  }
  if (field === "dateOfBirth") {
    const today = new Date().toISOString().slice(0, 10);
    if (!data.dateOfBirth || data.dateOfBirth > today) return "Enter a valid date of birth";
    if (!isAdult(data.dateOfBirth)) return "Vishanti is open to adults (18 and over) for now";
  }
  return undefined;
}

export function validateSignup(data: SignupFormData): SignupErrors {
  const errors: SignupErrors = {};
  const fields: ValidatedField[] = ["fullName", "email", "password", "confirmPassword", "dateOfBirth"];
  for (const f of fields) {
    const err = validateField(f, data);
    if (err) errors[f] = err;
  }
  if (!data.acceptTerms) errors.acceptTerms = "Please accept the terms";
  if (!data.acceptPrivacy) errors.acceptPrivacy = "Please accept the privacy policy";
  return errors;
}
