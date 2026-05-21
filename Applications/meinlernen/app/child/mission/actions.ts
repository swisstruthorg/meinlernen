"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  markMissionUnknown,
  requestMissionHint,
  startOrResumeMission,
  submitMissionAnswer,
} from "@/src/features/mission-loop/actions";

function revalidateMissionRoutes() {
  revalidatePath("/child");
  revalidatePath("/child/mission");
}

function missionFeedbackUrl(params: Record<string, string>) {
  return `/child/mission?${new URLSearchParams(params).toString()}`;
}

export async function startMissionAction() {
  await startOrResumeMission();
  revalidateMissionRoutes();
  redirect("/child/mission");
}

export async function submitMissionAnswerForm(formData: FormData) {
  const missionTaskId = String(formData.get("missionTaskId") ?? "");
  const answer = String(formData.get("answer") ?? "");

  const missionState = await submitMissionAnswer({ missionTaskId, answer });
  revalidateMissionRoutes();

  const feedback = missionState.latestFeedback;
  if (feedback) {
    redirect(
      missionFeedbackUrl({
        outcome: feedback.outcome,
        message: feedback.message,
        hint: feedback.hintText ?? "",
      }),
    );
  }

  redirect("/child/mission");
}

export async function requestMissionHintForm(formData: FormData) {
  const missionTaskId = String(formData.get("missionTaskId") ?? "");

  const missionState = await requestMissionHint({ missionTaskId });
  revalidateMissionRoutes();

  const feedback = missionState.latestFeedback;
  redirect(
    missionFeedbackUrl({
      outcome: feedback?.outcome ?? "hint",
      message: feedback?.message ?? "Hier ist ein Tipp ohne Abzug.",
      hint: feedback?.hintText ?? "",
    }),
  );
}

export async function markMissionUnknownForm(formData: FormData) {
  const missionTaskId = String(formData.get("missionTaskId") ?? "");

  const missionState = await markMissionUnknown({ missionTaskId });
  revalidateMissionRoutes();

  const feedback = missionState.latestFeedback;
  redirect(
    missionFeedbackUrl({
      outcome: feedback?.outcome ?? "unknown_supported",
      message: feedback?.message ?? "Kein Problem. Wir zeigen dir den sicheren Lösungsweg.",
      hint: feedback?.hintText ?? "",
    }),
  );
}

export async function continueMissionForm() {
  await startOrResumeMission();
  revalidateMissionRoutes();
  redirect("/child/mission");
}
