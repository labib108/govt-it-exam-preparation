import { z } from "zod";

/** Own display name. */
export const nameSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
});
export type NameValues = z.infer<typeof nameSchema>;

/** Own password change: the current password is required, the new one needs 8+ chars and a matching confirmation. */
export const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password.").max(72),
    password: z.string().min(8, "Password must be at least 8 characters.").max(72),
    confirm: z.string().max(72),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match.", path: ["confirm"] })
  .refine((v) => v.password !== v.current, { message: "Choose a password different from the current one.", path: ["password"] });
export type PasswordValues = z.infer<typeof passwordSchema>;

/** Up to two letters for the avatar circle, from the name (or the email as a fallback). */
export function initials(name: string, fallback = "?"): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fallback.charAt(0).toUpperCase() || "?";
  return words
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}
