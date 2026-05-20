import {
  reviewedCurriculumSkillSeedSchema,
  type ReviewedCurriculumSkillSeed,
} from "@/src/features/curriculum/schema";

const reviewedFractionsSlice = [
  {
    slug: "fractions-basics-half-quarter",
    topic: "fractions",
    childLabel: "Bruchteile entdecken",
    sourceReference: "Lehrplan 21 Mathematik, Brüche im Anfangsverständnis (Phase-1 geprüfter Ausschnitt)",
    reviewStatus: "reviewed",
    gradeSuitability: [3, 4],
    difficultyBand: "introductory",
    competencyReference: "MA.3.A.1 - einfache Bruchteile als Teile eines Ganzen erkennen",
    prerequisites: [],
  },
] satisfies ReviewedCurriculumSkillSeed[];

export const reviewedFractionsSkillSeeds = reviewedFractionsSlice.map((skill) =>
  reviewedCurriculumSkillSeedSchema.parse(skill),
);
