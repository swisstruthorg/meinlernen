import type { DeterministicTemplate } from "@/src/features/templates/schema";
import { prisma } from "@/src/lib/prisma";

export async function getTemplatesForSkillSlug(skillSlug: string): Promise<DeterministicTemplate[]> {
  const templates = await prisma.deterministicTaskTemplate.findMany({
    where: {
      curriculumSkill: {
        slug: skillSlug,
        reviewStatus: "reviewed",
      },
    },
    include: {
      curriculumSkill: {
        select: { slug: true },
      },
    },
    orderBy: { slug: "asc" },
  });

  return templates.map((template) => ({
    id: template.id,
    slug: template.slug,
    skillSlug: template.curriculumSkill.slug,
    promptTitle: template.promptTitle,
    parameters: JSON.parse(template.parameters),
    solutionLogic: JSON.parse(template.solutionLogic),
    acceptedAnswerFormat: template.acceptedAnswerFormat as "fraction_pair",
    hints: JSON.parse(template.hints),
    validation: JSON.parse(template.validation),
  }));
}
