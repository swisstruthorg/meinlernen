import { reviewedFractionsSkillSeeds } from "@/src/features/curriculum/seed-fractions";
import type { ReviewedCurriculumSkill } from "@/src/features/curriculum/schema";
import { reviewedFractionsTemplateSeeds } from "@/src/features/templates/seed-fractions-template";
import { prisma } from "@/src/lib/prisma";

function parseStringArray(value: string): string[] {
  return JSON.parse(value) as string[];
}

export async function seedReviewedFractionsSlice() {
  for (const skill of reviewedFractionsSkillSeeds) {
    const persistedSkill = await prisma.curriculumSkill.upsert({
      where: { slug: skill.slug },
      update: {
        topic: skill.topic,
        childLabel: skill.childLabel,
        sourceReference: skill.sourceReference,
        reviewStatus: skill.reviewStatus,
        gradeSuitability: JSON.stringify(skill.gradeSuitability),
        difficultyBand: skill.difficultyBand,
        competencyReference: skill.competencyReference,
        prerequisites: JSON.stringify(skill.prerequisites),
      },
      create: {
        slug: skill.slug,
        topic: skill.topic,
        childLabel: skill.childLabel,
        sourceReference: skill.sourceReference,
        reviewStatus: skill.reviewStatus,
        gradeSuitability: JSON.stringify(skill.gradeSuitability),
        difficultyBand: skill.difficultyBand,
        competencyReference: skill.competencyReference,
        prerequisites: JSON.stringify(skill.prerequisites),
      },
    });

    for (const template of reviewedFractionsTemplateSeeds.filter((entry) => entry.skillSlug === skill.slug)) {
      await prisma.deterministicTaskTemplate.upsert({
        where: { slug: template.slug },
        update: {
          curriculumSkillId: persistedSkill.id,
          promptTitle: template.promptTitle,
          parameters: JSON.stringify(template.parameters),
          solutionLogic: JSON.stringify(template.solutionLogic),
          acceptedAnswerFormat: template.acceptedAnswerFormat,
          hints: JSON.stringify(template.hints),
          validation: JSON.stringify(template.validation),
        },
        create: {
          slug: template.slug,
          curriculumSkillId: persistedSkill.id,
          promptTitle: template.promptTitle,
          parameters: JSON.stringify(template.parameters),
          solutionLogic: JSON.stringify(template.solutionLogic),
          acceptedAnswerFormat: template.acceptedAnswerFormat,
          hints: JSON.stringify(template.hints),
          validation: JSON.stringify(template.validation),
        },
      });
    }
  }
}

export async function getReviewedCurriculumSlice(): Promise<ReviewedCurriculumSkill[]> {
  const rows = await prisma.curriculumSkill.findMany({
    where: {
      topic: "fractions",
      reviewStatus: "reviewed",
    },
    orderBy: { slug: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    topic: row.topic,
    childLabel: row.childLabel,
    sourceReference: row.sourceReference,
    reviewStatus: row.reviewStatus as "reviewed",
    gradeSuitability: parseStringArray(row.gradeSuitability).map((value) => Number(value)),
    difficultyBand: row.difficultyBand as "introductory",
    competencyReference: row.competencyReference,
    prerequisites: parseStringArray(row.prerequisites),
  }));
}
