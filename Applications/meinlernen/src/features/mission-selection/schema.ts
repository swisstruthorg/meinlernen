import { z } from "zod";

import type { AuthorizedChildProfile } from "@/src/features/access/schema";
import type { ReviewedCurriculumSkill } from "@/src/features/curriculum/schema";
import type { SafeObservabilityMetadata } from "@/src/features/observability/schema";
import type { DeterministicTemplate } from "@/src/features/templates/schema";

export const normalizedInterestSchema = z.enum([
  "animals",
  "football",
  "space",
  "fantasy",
  "vehicles",
  "general_play",
]);
export type NormalizedInterest = z.infer<typeof normalizedInterestSchema>;

export const missionSelectionInputSchema = z
  .object({
    childProfileId: z.string().min(1),
    parentId: z.string().min(1),
    grade: z.number().int().min(3).max(6),
    normalizedInterests: z.array(normalizedInterestSchema).min(1),
  })
  .strict();
export type MissionSelectionInput = z.infer<typeof missionSelectionInputSchema>;

export type MissionSelectionFactors = Pick<MissionSelectionInput, "grade" | "normalizedInterests">;

export type SelectedMission = {
  childProfileId: AuthorizedChildProfile["id"];
  parentId: AuthorizedChildProfile["parentId"];
  grade: number;
  selectionFactors: MissionSelectionFactors;
  skill: ReviewedCurriculumSkill;
  template: DeterministicTemplate;
  observabilityMetadata: SafeObservabilityMetadata;
};
