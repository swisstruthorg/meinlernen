import "server-only";

import { getAuthorizedChildProfile } from "@/src/features/access/queries";
import { selectMissionForChild } from "@/src/features/mission-selection/selectors";
import type { SelectedMission } from "@/src/features/mission-selection/schema";
import { recordMission } from "@/src/features/observability/events";
import {
  supportMissionTaskInputSchema,
  type MissionFeedback,
  type MissionLoopState,
  type SubmitMissionAnswerInput,
} from "@/src/features/mission-loop/schema";
import {
  assertMissionOwnership,
  buildDeterministicMissionTasks,
  ensureCollectibleDefinition,
  findActiveMissionForChild,
  findLatestMissionForChild,
  getCollectionPreview,
  getMissionSessionGraph,
  ensureMissionCollectibleCatalog,
  getNextUnfinishedTaskIndex,
  parseMissionState,
} from "@/src/features/mission-loop/queries";
import { prisma } from "@/src/lib/prisma";

function requireAuthorizedChild(childProfileId?: string) {
  return getAuthorizedChildProfile({ childProfileId }).then((result) => {
    if (result.status !== "authorized" || !result.childProfile) {
      throw new Error("Child profile is not authorized for this parent");
    }
    return result.childProfile;
  });
}

function normalizeAnswer(answer: string): string {
  return answer.trim().replace(/\s+/g, "").replace(":", "/");
}

function parseStoredAnswer(task: { correctAnswer: string; validationMetadata: string }) {
  const metadata = JSON.parse(task.validationMetadata) as { acceptedAnswer?: string };
  return metadata.acceptedAnswer ?? task.correctAnswer;
}

async function stateForMission(
  missionId: string,
  childProfileId: string,
  latestFeedback: MissionFeedback | null = null,
): Promise<MissionLoopState> {
  const mission = await getMissionSessionGraph(missionId, childProfileId);
  if (!mission) {
    throw new Error("Mission not found for authorized child profile");
  }
  const collectionPreview = await getCollectionPreview(childProfileId);
  return parseMissionState(mission, latestFeedback, collectionPreview);
}

export async function startOrResumeMission(): Promise<MissionLoopState>;
export async function startOrResumeMission(input: { childProfileId?: string; selectedMission?: SelectedMission; requestedOwnerId?: string }): Promise<MissionLoopState>;
export async function startOrResumeMission(input: { childProfileId?: string; selectedMission?: SelectedMission; requestedOwnerId?: string } = {}) {
  const childProfile = await requireAuthorizedChild(input.childProfileId);
  const activeMission = await findActiveMissionForChild(childProfile.id);

  if (activeMission) {
    const nextIndex = getNextUnfinishedTaskIndex(activeMission);
    if (activeMission.currentTaskIndex !== nextIndex) {
      await prisma.missionSession.update({
        where: { id: activeMission.id },
        data: { currentTaskIndex: nextIndex },
      });
    }
    await recordMission({
      eventName: "mission_resumed",
      missionSessionId: activeMission.id,
      childProfileId: childProfile.id,
      outcome: "resumed",
      metadata: { currentTaskIndex: nextIndex, totalTasks: activeMission.totalTasks },
    });
    return stateForMission(activeMission.id, childProfile.id);
  }

  const selectedMission = input.selectedMission ?? (await selectMissionForChild(childProfile));
  if (selectedMission.childProfileId !== childProfile.id || selectedMission.parentId !== childProfile.parentId) {
    throw new Error("Selected mission is not owned by the authorized child profile");
  }
  const generatedTasks = buildDeterministicMissionTasks(selectedMission);
  const mission = await prisma.missionSession.create({
    data: {
      childProfileId: childProfile.id,
      curriculumSkillId: selectedMission.skill.id,
      deterministicTemplateId: selectedMission.template.id,
      skillLabel: selectedMission.skill.childLabel,
      status: "active",
      totalTasks: 5,
      currentTaskIndex: 0,
      tasks: { create: generatedTasks },
    },
  });
  await ensureCollectibleDefinition(selectedMission);
  await recordMission({
    eventName: "mission_started",
    missionSessionId: mission.id,
    childProfileId: childProfile.id,
    outcome: "started",
    metadata: {
      curriculumSkillId: selectedMission.skill.id,
      templateId: selectedMission.template.id,
      totalTasks: 5,
    },
  });
  return stateForMission(mission.id, childProfile.id);
}

export async function getActiveMissionState(): Promise<MissionLoopState | null> {
  const childProfile = await requireAuthorizedChild();
  const activeMission = await findActiveMissionForChild(childProfile.id);
  if (!activeMission) return null;
  return stateForMission(activeMission.id, childProfile.id);
}

export async function getLatestMissionState(): Promise<MissionLoopState | null> {
  const childProfile = await requireAuthorizedChild();
  const mission = await findLatestMissionForChild(childProfile.id);
  if (!mission) return null;
  return stateForMission(mission.id, childProfile.id);
}

export async function submitMissionAnswer(input: SubmitMissionAnswerInput): Promise<MissionLoopState> {
  const childProfile = await requireAuthorizedChild();
  const task = await prisma.missionTask.findUnique({
    where: { id: input.missionTaskId },
    include: { missionSession: true, attempts: true },
  });
  assertMissionOwnership(task?.missionSession ?? null, childProfile);
  if (!task) throw new Error("Mission task not found");

  const attemptNumber = task.attempts.length + 1;
  const isCorrect = normalizeAnswer(input.answer) === normalizeAnswer(parseStoredAnswer(task));
  await prisma.missionAttempt.create({
    data: {
      missionTaskId: task.id,
      submittedAnswer: normalizeAnswer(input.answer),
      isCorrect,
      attemptType: "answer",
      attemptNumber,
    },
  });

  if (isCorrect && !task.completedAt) {
    await prisma.missionTask.update({ where: { id: task.id }, data: { completedAt: new Date() } });
  }

  await recordMission({
    eventName: "mission_answer_submitted",
    missionSessionId: task.missionSessionId,
    childProfileId: childProfile.id,
    outcome: isCorrect ? "correct" : "incorrect",
    metadata: { missionTaskId: task.id, taskOrder: task.taskOrder, attemptNumber },
  });

  await maybeCompleteMission(task.missionSessionId, childProfile.id);
  return stateForMission(task.missionSessionId, childProfile.id, {
    outcome: isCorrect ? "correct" : "incorrect",
    correct: isCorrect,
    message: isCorrect ? "Genau, das passt." : "Noch nicht ganz. Versuch es nochmals.",
    penaltyApplied: false,
  });
}

export async function requestMissionHint(input: { missionTaskId: string }): Promise<MissionLoopState> {
  const parsed = supportMissionTaskInputSchema.parse(input);
  const childProfile = await requireAuthorizedChild();
  const task = await prisma.missionTask.findUnique({ where: { id: parsed.missionTaskId }, include: { missionSession: true, attempts: true } });
  assertMissionOwnership(task?.missionSession ?? null, childProfile);
  if (!task) throw new Error("Mission task not found");
  const attemptNumber = task.attempts.length + 1;
  await prisma.missionAttempt.create({ data: { missionTaskId: task.id, submittedAnswer: null, isCorrect: false, attemptType: "hint", attemptNumber } });
  await recordMission({ eventName: "mission_hint_requested", missionSessionId: task.missionSessionId, childProfileId: childProfile.id, outcome: "hint", metadata: { missionTaskId: task.id, taskOrder: task.taskOrder } });
  return stateForMission(task.missionSessionId, childProfile.id, { outcome: "hint", correct: false, message: "Hier ist ein Tipp ohne Abzug.", hintText: task.hintText, penaltyApplied: false });
}

export async function markMissionUnknown(input: { missionTaskId: string }): Promise<MissionLoopState> {
  const parsed = supportMissionTaskInputSchema.parse(input);
  const childProfile = await requireAuthorizedChild();
  const task = await prisma.missionTask.findUnique({ where: { id: parsed.missionTaskId }, include: { missionSession: true, attempts: true } });
  assertMissionOwnership(task?.missionSession ?? null, childProfile);
  if (!task) throw new Error("Mission task not found");
  const attemptNumber = task.attempts.length + 1;
  await prisma.missionAttempt.create({ data: { missionTaskId: task.id, submittedAnswer: null, isCorrect: false, attemptType: "unknown", attemptNumber } });
  if (!task.completedAt) {
    await prisma.missionTask.update({ where: { id: task.id }, data: { completedAt: new Date() } });
  }
  await recordMission({ eventName: "mission_unknown_selected", missionSessionId: task.missionSessionId, childProfileId: childProfile.id, outcome: "unknown_supported", metadata: { missionTaskId: task.id, taskOrder: task.taskOrder } });
  await maybeCompleteMission(task.missionSessionId, childProfile.id);
  return stateForMission(task.missionSessionId, childProfile.id, { outcome: "unknown_supported", correct: false, message: "Kein Problem. Wir zeigen dir den sicheren Lösungsweg.", hintText: task.hintText, penaltyApplied: false });
}

async function maybeCompleteMission(missionSessionId: string, childProfileId: string) {
  const mission = await getMissionSessionGraph(missionSessionId, childProfileId);
  if (!mission || mission.status === "completed" || mission.tasks.some((task) => !task.completedAt)) return;
  await completeMissionInternal(missionSessionId, childProfileId);
}

async function completeMissionInternal(missionSessionId: string, childProfileId: string) {
  const mission = await prisma.missionSession.findFirst({ where: { id: missionSessionId, childProfileId } });
  if (!mission) throw new Error("Mission not found for authorized child profile");
  await ensureMissionCollectibleCatalog();
  const collectible = await prisma.collectibleDefinition.findFirstOrThrow({
    where: { curriculumSkillId: mission.curriculumSkillId, deterministicTemplateId: mission.deterministicTemplateId, reviewStatus: "reviewed" },
    orderBy: { createdAt: "asc" },
  });
  await prisma.$transaction(async (tx) => {
    await tx.missionSession.update({ where: { id: mission.id }, data: { status: "completed", currentTaskIndex: mission.totalTasks - 1, completedAt: new Date() } });
    await tx.childProgressRecord.upsert({
      where: { missionSessionId: mission.id },
      update: { completedTaskCount: mission.totalTasks, practicedTopic: mission.skillLabel },
      create: { childProfileId, missionSessionId: mission.id, curriculumSkillId: mission.curriculumSkillId, practicedTopic: mission.skillLabel, completedTaskCount: mission.totalTasks },
    });
    await tx.childCollectibleUnlock.upsert({
      where: { childProfileId_collectibleDefinitionId_sourceMissionSessionId: { childProfileId, collectibleDefinitionId: collectible.id, sourceMissionSessionId: mission.id } },
      update: {},
      create: { childProfileId, collectibleDefinitionId: collectible.id, sourceMissionSessionId: mission.id },
    });
  });
  await recordMission({ eventName: "mission_completed", missionSessionId, childProfileId, outcome: "completed", metadata: { totalTasks: mission.totalTasks, curriculumSkillId: mission.curriculumSkillId } });
  await recordMission({ eventName: "reward_unlocked", missionSessionId, childProfileId, outcome: "unlocked", metadata: { collectibleDefinitionId: collectible.id, rewardType: "collectible_card" } });
}
