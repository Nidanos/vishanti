export const EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9]+(?:[.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/;

export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,128}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return PASSWORD_REGEX.test(password);
}

export function getEmailError(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) return "Email address is required";
  if (trimmed.length > 254) return "Email address cannot exceed 254 characters";
  if (!EMAIL_REGEX.test(trimmed)) {
    return "Enter a valid email address (e.g. name@gmail.com)";
  }
  return undefined;
}

export function getPasswordError(password: string): string | undefined {
  if (!password) return "Password is required";
  if (password.length < 8 || password.length > 128) {
    return "Password must contain 8–128 characters";
  }
  if (!/(?=.*[a-z])/.test(password)) {
    return "Password must include at least one lowercase letter";
  }
  if (!/(?=.*[A-Z])/.test(password)) {
    return "Password must include at least one uppercase letter";
  }
  if (!/(?=.*\d)/.test(password)) {
    return "Password must include at least one number";
  }
  if (!/(?=.*[^a-zA-Z0-9])/.test(password)) {
    return "Password must include at least one special character";
  }
  return undefined;
}
