import "server-only";

import type {
  ChildCollectibleUnlock,
  CollectibleDefinition,
  MissionAttempt,
  MissionSession,
  MissionTask,
} from "@prisma/client";

import type { AuthorizedChildProfile } from "@/src/features/access/schema";
import type { SelectedMission } from "@/src/features/mission-selection/schema";
import {
  collectiblePreviewItemSchema,
  missionFeedbackSchema,
  missionLoopStateSchema,
  type CollectiblePreviewItem,
  type MissionFeedback,
  type MissionLoopState,
} from "@/src/features/mission-loop/schema";
import { prisma } from "@/src/lib/prisma";

type MissionSessionGraph = MissionSession & {
  tasks: Array<MissionTask & { attempts: MissionAttempt[] }>;
  collectibleUnlocks: Array<ChildCollectibleUnlock & { collectibleDefinition: CollectibleDefinition }>;
};

export type GeneratedMissionTask = {
  taskOrder: number;
  prompt: string;
  answerFormat: string;
  correctAnswer: string;
  hintText: string;
  validationMetadata: string;
};

const FRACTION_VARIANTS = [
  { denominator: 2, numerator: 1, scenario: "eine Pizza", shadedParts: 1, totalParts: 2 },
  { denominator: 4, numerator: 2, scenario: "ein Apfelkuchen", shadedParts: 2, totalParts: 4 },
  { denominator: 4, numerator: 1, scenario: "ein Blech Brownies", shadedParts: 1, totalParts: 4 },
  { denominator: 4, numerator: 3, scenario: "eine Schatzkarte", shadedParts: 3, totalParts: 4 },
  { denominator: 2, numerator: 1, scenario: "eine Fussballfahne", shadedParts: 1, totalParts: 2 },
] as const;

export function buildDeterministicMissionTasks(selectedMission: SelectedMission): GeneratedMissionTask[] {
  return FRACTION_VARIANTS.slice(0, 5).map((variant, index) => ({
    taskOrder: index,
    prompt: `Welche Bruchzahl zeigt ${variant.shadedParts} von ${variant.totalParts} gleich grossen Teilen bei ${variant.scenario}?`,
    answerFormat: selectedMission.template.acceptedAnswerFormat,
    correctAnswer: `${variant.numerator}/${variant.denominator}`,
    hintText:
      selectedMission.template.hints[index % selectedMission.template.hints.length] ??
      "Zähle zuerst die gleich grossen Teile.",
    validationMetadata: JSON.stringify({
      numerator: variant.numerator,
      denominator: variant.denominator,
      acceptedAnswer: `${variant.numerator}/${variant.denominator}`,
      promptScenario: variant.scenario,
      solutionLogic: selectedMission.template.solutionLogic,
      validation: selectedMission.template.validation,
    }),
  }));
}

function missionSessionInclude() {
  return {
    tasks: {
      include: { attempts: { orderBy: { attemptNumber: "asc" } } },
      orderBy: { taskOrder: "asc" },
    },
    collectibleUnlocks: {
      include: { collectibleDefinition: true },
      orderBy: { unlockedAt: "desc" },
    },
  } as const;
}

export async function findActiveMissionForChild(childProfileId: string) {
  return prisma.missionSession.findFirst({
    where: {
      childProfileId,
      status: "active",
    },
    include: missionSessionInclude(),
    orderBy: { startedAt: "desc" },
  });
}

export async function findLatestMissionForChild(childProfileId: string) {
  return prisma.missionSession.findFirst({
    where: { childProfileId },
    include: missionSessionInclude(),
    orderBy: [{ completedAt: "desc" }, { startedAt: "desc" }],
  });
}

export async function getMissionSessionGraph(missionSessionId: string, childProfileId: string) {
  return prisma.missionSession.findFirst({
    where: {
      id: missionSessionId,
      childProfileId,
    },
    include: {
      tasks: {
        include: { attempts: { orderBy: { attemptNumber: "asc" } } },
        orderBy: { taskOrder: "asc" },
      },
      collectibleUnlocks: {
        include: { collectibleDefinition: true },
        orderBy: { unlockedAt: "desc" },
      },
    },
  });
}

export async function getCollectionPreview(childProfileId: string, take = 3): Promise<CollectiblePreviewItem[]> {
  const unlocks = await prisma.childCollectibleUnlock.findMany({
    where: { childProfileId },
    include: { collectibleDefinition: true },
    orderBy: { unlockedAt: "desc" },
    take,
  });

  return unlocks.map((unlock) =>
    collectiblePreviewItemSchema.parse({
      unlockId: unlock.id,
      collectibleId: unlock.collectibleDefinitionId,
      slug: unlock.collectibleDefinition.slug,
      label: unlock.collectibleDefinition.label,
      description: unlock.collectibleDefinition.description,
      imageAlt: unlock.collectibleDefinition.imageAlt,
      unlockedAt: unlock.unlockedAt,
    }),
  );
}

export async function ensureCollectibleDefinition(selectedMission: SelectedMission) {
  return prisma.collectibleDefinition.upsert({
    where: { slug: `${selectedMission.skill.slug}-fraction-explorer-card` },
    update: {
      curriculumSkillId: selectedMission.skill.id,
      deterministicTemplateId: selectedMission.template.id,
      label: "Bruch-Entdecker Karte",
      description: "Verdient für eine vollständig gelöste Bruch-Mission.",
      imageAlt: "Sammelkarte Bruch-Entdecker",
      reviewStatus: "reviewed",
    },
    create: {
      slug: `${selectedMission.skill.slug}-fraction-explorer-card`,
      curriculumSkillId: selectedMission.skill.id,
      deterministicTemplateId: selectedMission.template.id,
      label: "Bruch-Entdecker Karte",
      description: "Verdient für eine vollständig gelöste Bruch-Mission.",
      imageAlt: "Sammelkarte Bruch-Entdecker",
      reviewStatus: "reviewed",
    },
  });
}

export async function ensureReviewedMissionCatalog() {
  const hasSkill = await prisma.curriculumSkill.findFirst({
    where: { topic: "fractions", reviewStatus: "reviewed" },
    select: { id: true },
  });

  if (!hasSkill) {
    const { seedReviewedFractionsSlice } = await import("@/src/features/curriculum/queries");
    await seedReviewedFractionsSlice();
  }
}

export async function ensureMissionCollectibleCatalog() {
  await ensureReviewedMissionCatalog();

  const skill = await prisma.curriculumSkill.findFirst({
    where: { topic: "fractions", reviewStatus: "reviewed" },
    orderBy: { slug: "asc" },
  });
  if (!skill) return;

  const template = await prisma.deterministicTaskTemplate.findFirst({
    where: { curriculumSkillId: skill.id },
    orderBy: { slug: "asc" },
  });
  if (!template) return;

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

export function parseMissionState(
  mission: MissionSessionGraph,
  latestFeedback: MissionFeedback | null,
  collectionPreview: CollectiblePreviewItem[],
): MissionLoopState {
  const latestUnlockedCollectible = collectionPreview[0] ?? null;

  return missionLoopStateSchema.parse({
    missionId: mission.id,
    childProfileId: mission.childProfileId,
    skillLabel: mission.skillLabel,
    currentTaskIndex: mission.currentTaskIndex,
    totalTasks: mission.totalTasks,
    tasks: mission.tasks.map((task) => ({
      id: task.id,
      taskOrder: task.taskOrder,
      prompt: task.prompt,
      answerFormat: task.answerFormat,
      completedAt: task.completedAt,
      attempts: task.attempts.map((attempt) => ({
        id: attempt.id,
        attemptType: attempt.attemptType as "answer" | "hint" | "unknown",
        isCorrect: attempt.isCorrect,
        submittedAnswer: attempt.submittedAnswer,
        attemptNumber: attempt.attemptNumber,
        createdAt: attempt.createdAt,
      })),
    })),
    latestFeedback: latestFeedback ? missionFeedbackSchema.parse(latestFeedback) : null,
    status: mission.status,
    completedAttemptsCount: mission.tasks.reduce((sum, task) => sum + task.attempts.length, 0),
    latestUnlockedCollectible,
    collectionPreview,
  });
}

export function getNextUnfinishedTaskIndex(mission: MissionSessionGraph): number {
  const unfinishedTask = mission.tasks.find((task) => task.completedAt === null);
  return unfinishedTask?.taskOrder ?? Math.max(mission.totalTasks - 1, 0);
}

export function assertMissionOwnership(
  mission: Pick<MissionSession, "childProfileId"> | null,
  childProfile: AuthorizedChildProfile,
) {
  if (!mission || mission.childProfileId !== childProfile.id) {
    throw new Error("Mission not found for authorized child profile");
  }
}
