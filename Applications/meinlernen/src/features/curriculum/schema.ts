import { z } from "zod";

export const curriculumReviewStatusSchema = z.enum(["reviewed"]);
export type CurriculumReviewStatus = z.infer<typeof curriculumReviewStatusSchema>;

export const curriculumDifficultyBandSchema = z.enum(["introductory"]);
export type CurriculumDifficultyBand = z.infer<typeof curriculumDifficultyBandSchema>;

export const reviewedCurriculumSkillSeedSchema = z
  .object({
    slug: z.string().min(1),
    topic: z.literal("fractions"),
    childLabel: z.string().min(1),
    sourceReference: z.string().min(1),
    reviewStatus: curriculumReviewStatusSchema,
    gradeSuitability: z.array(z.number().int().min(3).max(6)).min(1),
    difficultyBand: curriculumDifficultyBandSchema,
    competencyReference: z.string().min(1),
    prerequisites: z.array(z.string().min(1)),
  })
  .strict();

export type ReviewedCurriculumSkillSeed = z.infer<typeof reviewedCurriculumSkillSeedSchema>;

export type ReviewedCurriculumSkill = ReviewedCurriculumSkillSeed & {
  id: string;
};
