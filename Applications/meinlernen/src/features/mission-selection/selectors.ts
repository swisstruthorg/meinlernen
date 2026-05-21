import "server-only";

import type { AuthorizedChildProfile } from "@/src/features/access/schema";
import { getReviewedCurriculumSlice } from "@/src/features/curriculum/queries";
import { recordMissionSelectedEvent } from "@/src/features/observability/events";
import { getTemplatesForSkillSlug } from "@/src/features/templates/queries";

import {
  missionSelectionInputSchema,
  type MissionSelectionInput,
  type NormalizedInterest,
  type SelectedMission,
} from "./schema";

const INTEREST_TOKEN_MAP: Array<{ token: NormalizedInterest; matches: string[] }> = [
  { token: "animals", matches: ["tier", "tiere", "pferd", "pferde", "hund", "katze"] },
  { token: "football", matches: ["fussball", "fußball", "football", "soccer"] },
  { token: "space", matches: ["weltraum", "space", "planet", "planeten", "rakete", "sterne"] },
  { token: "fantasy", matches: ["drachen", "drache", "zauber", "magie", "fantasy"] },
  { token: "vehicles", matches: ["flugzeug", "flugzeuge", "auto", "zug", "züge", "fahrzeug"] },
];

export function normalizeInterestFactors(rawInterests: string): NormalizedInterest[] {
  const normalizedText = rawInterests
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const tokens = INTEREST_TOKEN_MAP.filter(({ matches }) =>
    matches.some((match) => normalizedText.includes(match)),
  ).map(({ token }) => token);

  return tokens.length > 0 ? Array.from(new Set(tokens)) : ["general_play"];
}

export function buildMissionSelectionInput(childProfile: AuthorizedChildProfile): MissionSelectionInput {
  return missionSelectionInputSchema.parse({
    childProfileId: childProfile.id,
    parentId: childProfile.parentId,
    grade: childProfile.grade,
    normalizedInterests: normalizeInterestFactors(childProfile.interests),
  });
}

export async function selectMissionForChild(childProfile: AuthorizedChildProfile): Promise<SelectedMission> {
  const selectionInput = buildMissionSelectionInput(childProfile);
  let reviewedSkills = await getReviewedCurriculumSlice();

  if (reviewedSkills.length === 0) {
    const { seedReviewedFractionsSlice } = await import("@/src/features/curriculum/queries");
    await seedReviewedFractionsSlice();
    reviewedSkills = await getReviewedCurriculumSlice();
  }

  const skill = reviewedSkills.find((candidate) => candidate.gradeSuitability.includes(selectionInput.grade));

  if (!skill) {
    throw new Error("No reviewed curriculum skill available for child grade");
  }

  let templates = await getTemplatesForSkillSlug(skill.slug);
  if (templates.length === 0) {
    const { seedReviewedFractionsSlice } = await import("@/src/features/curriculum/queries");
    await seedReviewedFractionsSlice();
    templates = await getTemplatesForSkillSlug(skill.slug);
  }
  const template = templates[0];

  if (!template) {
    throw new Error("No reviewed deterministic template available for selected skill");
  }

  const observabilityMetadata = {
    parentId: selectionInput.parentId,
    grade: selectionInput.grade,
    normalizedInterests: selectionInput.normalizedInterests,
    curriculumSkillId: skill.id,
    curriculumSkillSlug: skill.slug,
    templateId: template.id,
    templateSlug: template.slug,
  };

  const selectedMission: SelectedMission = {
    childProfileId: selectionInput.childProfileId,
    parentId: selectionInput.parentId,
    grade: selectionInput.grade,
    selectionFactors: {
      grade: selectionInput.grade,
      normalizedInterests: selectionInput.normalizedInterests,
    },
    skill,
    template,
    observabilityMetadata,
  };

  await recordMissionSelectedEvent(selectedMission);

  return selectedMission;
}
