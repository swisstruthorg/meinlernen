import { z } from "zod";

export const childProfileInputSchema = z
  .object({
    nickname: z.string().trim().min(1, "Bitte gib einen Spitznamen ein.").max(40),
    grade: z.coerce.number().int().min(3).max(6),
    interests: z.string().trim().min(1, "Bitte gib Interessen ein.").max(240),
  })
  .strict();

export type ChildProfileInput = z.infer<typeof childProfileInputSchema>;
