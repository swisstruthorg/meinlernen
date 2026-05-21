import { redirect } from "next/navigation";

import {
  continueMissionForm,
  markMissionUnknownForm,
  requestMissionHintForm,
  submitMissionAnswerForm,
} from "@/app/child/mission/actions";
import { MissionTaskScreen } from "@/src/components/mission-task-screen";
import { getLatestMissionState, startOrResumeMission } from "@/src/features/mission-loop/actions";

const allowedOutcomes = new Set(["correct", "incorrect", "hint", "unknown_supported"]);

function getFeedbackFromSearchParams(searchParams?: Record<string, string | string[] | undefined>) {
  const outcome = searchParams?.outcome;
  const message = searchParams?.message;
  const hint = searchParams?.hint;

  if (typeof outcome !== "string" || typeof message !== "string" || !allowedOutcomes.has(outcome)) {
    return null;
  }

  return {
    outcome,
    correct: outcome === "correct",
    message,
    hintText: typeof hint === "string" && hint.length > 0 ? hint : undefined,
    penaltyApplied: false,
  };
}

export default async function ChildMissionPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const missionState = await getLatestMissionState();

  if (!missionState) {
    redirect("/child");
  }

  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const latestFeedback = getFeedbackFromSearchParams(resolvedSearchParams);
  const normalizedMissionState =
    missionState.status === "active" && missionState.tasks[missionState.currentTaskIndex]?.completedAt
      ? await startOrResumeMission()
      : missionState;
  const viewState = latestFeedback ? { ...normalizedMissionState, latestFeedback } : normalizedMissionState;
  const currentTask = viewState.tasks[viewState.currentTaskIndex] ?? null;

  return (
    <MissionTaskScreen
      missionState={viewState}
      currentTask={currentTask}
      onSubmit={submitMissionAnswerForm}
      onHint={requestMissionHintForm}
      onUnknown={markMissionUnknownForm}
      onContinue={continueMissionForm}
    />
  );
}
