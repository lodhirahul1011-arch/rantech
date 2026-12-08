import { z } from "zod";
export const loginSchema = z.object({
  identifier: z.string().trim().toLowerCase().min(1).max(254),
  password: z.string().min(1).max(128),
}).strict();
export const methodSchema = z.object({ method: z.enum(["totp", "email"]) }).strict();
export const codeSchema = z.object({ code: z.string().regex(/^\d{6}$/, "Enter a 6-digit code.") }).strict();
export const emptySchema = z.object({}).strict();
export const seedSchema = z.object({
  email: z.email().trim().toLowerCase(),
  username: z.string().regex(/^[a-z][a-z0-9_-]{2,31}$/),
  password: z.string().min(14).max(72).refine(value => new TextEncoder().encode(value).length <= 72, "Password must fit within 72 UTF-8 bytes."),
});