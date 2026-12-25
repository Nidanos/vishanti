import { getStoredValue } from "../utils/formStorage";

export type SignupErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  dateOfBirth?: string;
  acceptTerms?: string;
  acceptPrivacy?: string;
};

export type SignupFormData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  dateOfBirth: string;
  acceptTerms: boolean;
  acceptPrivacy: boolean;
  aiTraining: boolean;
  research: boolean;
};

// The same reply whether or not the email already has an account: the email says which.
export type RegisterResponse = { message: string };

export const getInitialSignupData = (): SignupFormData => ({
  fullName: getStoredValue("signup-name"),
  email: getStoredValue("signup-email"),
  password: "",
  confirmPassword: "",
  dateOfBirth: "",
  acceptTerms: false,
  acceptPrivacy: false,
  aiTraining: false,
  research: false,
});
