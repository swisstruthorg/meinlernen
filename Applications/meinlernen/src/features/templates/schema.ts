import { z } from "zod";

export const deterministicTemplateSeedSchema = z
  .object({
    slug: z.string().min(1),
    skillSlug: z.string().min(1),
    promptTitle: z.string().min(1),
    parameters: z.object({
      allowedDenominators: z.array(z.number().int().positive()).min(1),
      maxVisualPartitions: z.number().int().positive(),
    }),
    solutionLogic: z.object({
      type: z.literal("equal_parts_visual_count"),
      strategy: z.string().min(1),
    }),
    acceptedAnswerFormat: z.literal("fraction_pair"),
    hints: z.array(z.string().min(1)).min(1),
    validation: z.object({
      requiresWholePartition: z.boolean(),
      acceptedNumeratorsByDenominator: z.record(z.string(), z.array(z.number().int().nonnegative()).min(1)),
    }),
  })
  .strict();

export type DeterministicTemplateSeed = z.infer<typeof deterministicTemplateSeedSchema>;

export type DeterministicTemplate = DeterministicTemplateSeed & {
  id: string;
};
