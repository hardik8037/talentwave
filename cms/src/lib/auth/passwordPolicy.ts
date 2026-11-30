import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 12;

export const STRONG_PASSWORD_REQUIREMENTS =
  "Password must be at least 12 characters and include uppercase, lowercase, and numeric characters.";

export const strongPasswordSchema = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  )
  .refine(
    (pw) => /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw),
    STRONG_PASSWORD_REQUIREMENTS
  );

/**
 * Validates a candidate password against the Talentwave Digital CMS password policy.
 */
export function validateStrongPassword(
  password: unknown
): { valid: true } | { valid: false; message: string } {
  if (typeof password !== "string") {
    return {
      valid: false,
      message: STRONG_PASSWORD_REQUIREMENTS,
    };
  }

  const result = strongPasswordSchema.safeParse(password);
  if (!result.success) {
    return {
      valid: false,
      message: result.error.issues[0]?.message ?? STRONG_PASSWORD_REQUIREMENTS,
    };
  }

  return { valid: true };
}
