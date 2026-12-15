import { z } from "zod";

/** Own-profile edit: name is required; password is optional but must be 8+ chars and confirmed. */
export const profileSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name.").max(100),
    password: z.string().max(72),
    confirm: z.string().max(72),
  })
  .refine((v) => !v.password || v.password.length >= 8, { message: "Password must be at least 8 characters.", path: ["password"] })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match.", path: ["confirm"] });

export type ProfileValues = z.infer<typeof profileSchema>;
