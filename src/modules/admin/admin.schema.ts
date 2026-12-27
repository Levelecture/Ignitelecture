import { z } from 'zod';

export const addAllowedEmailSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
});

export const banUserSchema = z.object({
  reason: z.string().trim().min(1).optional(),
});

export type AddAllowedEmailInput = z.infer<typeof addAllowedEmailSchema>;
export type BanUserInput = z.infer<typeof banUserSchema>;
