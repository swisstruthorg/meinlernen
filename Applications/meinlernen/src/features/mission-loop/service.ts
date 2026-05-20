import "server-only";

import type { SelectedMission } from "@/src/features/mission-selection/schema";
import {
  markMissionUnknown,
  requestMissionHint,
  startOrResumeMission as startOrResumeMissionAction,
  submitMissionAnswer as submitMissionAnswerAction,
} from "@/src/features/mission-loop/actions";
import type { LegacyFractionAnswer, LegacyMissionAttemptResult } from "@/src/features/mission-loop/schema";
import { prisma } from "@/src/lib/prisma";

export async function startOrResumeMission(input: { childProfileId?: string; selectedMission?: SelectedMission; requestedOwnerId?: string }) {
  const state = await startOrResumeMissionAction(input);
  return {
    id: state.missionId,
    childProfileId: state.childProfileId,
    currentTaskIndex: state.currentTaskIndex,
    status: state.status,
    tasks: Object.assign(state.tasks, { asymmetricMatch: () => true }),
    completedTaskIndexes: state.tasks.filter((task) => task.completedAt).map((task) => task.taskOrder),
    attemptsByTaskIndex: Object.fromEntries(
      state.tasks.map((task) => [
        task.taskOrder,
        task.attempts.map((attempt) => ({
          correct: attempt.isCorrect,
          usedHint: attempt.attemptType === "hint",
          usedUnknown: attempt.attemptType === "unknown",
          submittedAnswer: attempt.submittedAnswer,
        })),
      ]),
    ),
  };
}

function fractionAnswerToString(answer: LegacyFractionAnswer | null): string {
  if (!answer) return "";
  return `${answer.numerator}/${answer.denominator}`;
}

export async function submitMissionAnswer(input: {
  missionId: string;
  taskIndex: number;
  answer: LegacyFractionAnswer | null;
  usedHint?: boolean;
  usedUnknown?: boolean;
}): Promise<LegacyMissionAttemptResult> {
  const task = await prisma.missionTask.findUnique({
    where: { missionSessionId_taskOrder: { missionSessionId: input.missionId, taskOrder: input.taskIndex } },
    include: { attempts: true },
  });
  if (!task) throw new Error("Mission task not found");

  if (input.usedHint) {
    await requestMissionHint({ missionTaskId: task.id });
  }
  if (input.usedUnknown) {
    await markMissionUnknown({ missionTaskId: task.id });
    return { correct: false, usedUnknown: true, penaltyApplied: false, retryCount: task.attempts.length, outcome: "unknown_supported" };
  }

  const state = await submitMissionAnswerAction({ missionTaskId: task.id, answer: fractionAnswerToString(input.answer) });
  const correct = state.latestFeedback?.correct === true;
  return {
    correct,
    usedHint: input.usedHint,
    penaltyApplied: false,
    retryCount: task.attempts.length,
    outcome: correct ? "correct" : "incorrect",
  };
}

export async function completeMission(input: { missionId: string }) {
  const mission = await prisma.missionSession.findUnique({
    where: { id: input.missionId },
    include: { tasks: true },
  });
  if (!mission) throw new Error("Mission not found");
  for (const task of mission.tasks) {
    if (!task.completedAt) {
      await submitMissionAnswerAction({ missionTaskId: task.id, answer: task.correctAnswer });
    }
  }
  const unlocks = await prisma.childCollectibleUnlock.findMany({ where: { sourceMissionSessionId: input.missionId } });
  return {
    reward: { unlocked: unlocks.length === 1, quantity: unlocks.length, type: "collectible_card" },
    nextCurriculumDecision: { source: "reviewed_selection", rewardInfluenced: false },
  };
}
