import { seedReviewedFractionsSlice, getReviewedCurriculumSlice } from "../src/features/curriculum/queries";
import { getTemplatesForSkillSlug } from "../src/features/templates/queries";
import { prisma } from "../src/lib/prisma";

async function main() {
  await seedReviewedFractionsSlice();
  const [skill] = await getReviewedCurriculumSlice();
  if (skill) {
    const [template] = await getTemplatesForSkillSlug(skill.slug);
    if (template) {
      await prisma.collectibleDefinition.upsert({
        where: { slug: `${skill.slug}-fraction-explorer-card` },
        update: {
          curriculumSkillId: skill.id,
          deterministicTemplateId: template.id,
          label: "Bruch-Entdecker Karte",
          description: "Verdient für eine vollständig gelöste Bruch-Mission.",
          imageAlt: "Sammelkarte Bruch-Entdecker",
          reviewStatus: "reviewed",
        },
        create: {
          slug: `${skill.slug}-fraction-explorer-card`,
          curriculumSkillId: skill.id,
          deterministicTemplateId: template.id,
          label: "Bruch-Entdecker Karte",
          description: "Verdient für eine vollständig gelöste Bruch-Mission.",
          imageAlt: "Sammelkarte Bruch-Entdecker",
          reviewStatus: "reviewed",
        },
      });
    }
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
