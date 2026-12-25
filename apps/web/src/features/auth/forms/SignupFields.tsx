import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import Input from "@/components/ui/Input";
import type { SignupErrors, SignupFormData } from "./signupTypes";
import type { ValidatedField } from "./signupValidation";

type Props = {
  data: SignupFormData;
  showPassword: boolean;
  showConfirmPassword: boolean;
  errors: SignupErrors;
  onChange: <K extends keyof SignupFormData>(field: K, value: SignupFormData[K]) => void;
  onBlur: (field: ValidatedField) => void;
  setShowPassword: (value: boolean) => void;
  setShowConfirmPassword: (value: boolean) => void;
};

export default function SignupFields({
  data, showPassword, showConfirmPassword, errors,
  onChange, onBlur, setShowPassword, setShowConfirmPassword,
}: Props) {
  const togglePass = (
    <button type="button" onClick={() => setShowPassword(!showPassword)}
      aria-label="Toggle password visibility">
      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  );
  const toggleConfirm = (
    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
      aria-label="Toggle confirm password visibility">
      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  );

  return (
    <>
      <Input id="fullName" name="fullName" label="Full name" type="text"
        placeholder="Full name" autoComplete="name" startIcon={<UserRound size={20} />}
        value={data.fullName} onChange={(e) => onChange("fullName", e.target.value)}
        onBlur={() => onBlur("fullName")} error={errors.fullName} required />
      <Input id="signupEmail" name="email" label="Email address" type="email"
        placeholder="Email address" autoComplete="email" startIcon={<Mail size={20} />}
        value={data.email} onChange={(e) => onChange("email", e.target.value)}
        onBlur={() => onBlur("email")} error={errors.email}
        helperText={!errors.email ? "e.g. name@gmail.com" : undefined}
        pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9]+(?:[.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$" required />
      <Input id="signupPassword" name="password" label="Create password"
        type={showPassword ? "text" : "password"} autoComplete="new-password"
        startIcon={<LockKeyhole size={20} />} value={data.password}
        onChange={(e) => onChange("password", e.target.value)}
        onBlur={() => onBlur("password")} error={errors.password}
        helperText={!errors.password ? "Must be 8+ chars with uppercase, lowercase, number & symbol" : undefined}
        pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,128}$"
        endAdornment={togglePass} required />
      <Input id="confirmPassword" name="confirmPassword" label="Confirm password"
        type={showConfirmPassword ? "text" : "password"} autoComplete="new-password"
        startIcon={<LockKeyhole size={20} />} value={data.confirmPassword}
        onChange={(e) => onChange("confirmPassword", e.target.value)}
        onBlur={() => onBlur("confirmPassword")} error={errors.confirmPassword}
        endAdornment={toggleConfirm} required />
      <Input id="dateOfBirth" name="dateOfBirth" label="Date of birth" type="date"
        value={data.dateOfBirth} onChange={(e) => onChange("dateOfBirth", e.target.value)}
        onBlur={() => onBlur("dateOfBirth")} error={errors.dateOfBirth} required />
    </>
  );
}
