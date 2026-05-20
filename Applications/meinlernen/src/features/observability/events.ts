import "server-only";

import type { SelectedMission } from "@/src/features/mission-selection/schema";
import { redactObservabilityMetadata, safeValidationMetadata } from "@/src/features/observability/redaction";
import type { ObservabilityEventName, ObservabilityOutcome, SafeObservabilityMetadata } from "@/src/features/observability/schema";
import { prisma } from "@/src/lib/prisma";

export type ObservabilityEventInput = {
  eventName: ObservabilityEventName | "access_denied";
  entityType: string;
  entityId: string;
  outcome: ObservabilityOutcome;
  metadata?: Record<string, unknown>;
};

export async function recordObservabilityEvent({
  eventName,
  entityType,
  entityId,
  outcome,
  metadata,
}: ObservabilityEventInput) {
  const safeMetadata = redactObservabilityMetadata(metadata);

  await prisma.observabilityEvent.create({
    data: {
      eventName,
      entityType,
      entityId,
      outcome,
      metadata: JSON.stringify(safeMetadata),
    },
  });
}

export async function recordSetupCompletedEvent(input: {
  childProfileId: string;
  parentId: string;
  grade: number;
}) {
  await recordObservabilityEvent({
    eventName: "setup_completed",
    entityType: "child_profile",
    entityId: input.childProfileId,
    outcome: "success",
    metadata: {
      parentId: input.parentId,
      grade: input.grade,
    },
  });
}

export async function recordSetupValidationFailedEvent(input: { fieldErrors: Record<string, string[] | undefined> }) {
  await recordObservabilityEvent({
    eventName: "setup_validation_failed",
    entityType: "setup_submission",
    entityId: "setup_submission",
    outcome: "rejected",
    metadata: safeValidationMetadata(input.fieldErrors),
  });
}

export async function recordServerErrorEvent(input: {
  eventName: "setup_server_error";
  entityType: string;
  entityId: string;
  outcome: "error";
  errorCode: string;
  metadata?: SafeObservabilityMetadata;
}) {
  await recordObservabilityEvent({
    eventName: input.eventName,
    entityType: input.entityType,
    entityId: input.entityId,
    outcome: input.outcome,
    metadata: {
      ...input.metadata,
      errorCode: input.errorCode,
    },
  });
}

export async function recordChildHandoffReadyEvent(input: {
  childProfileId: string;
  parentId: string;
  grade: number;
}) {
  await recordObservabilityEvent({
    eventName: "child_handoff_ready",
    entityType: "child_profile",
    entityId: input.childProfileId,
    outcome: "ready",
    metadata: {
      parentId: input.parentId,
      grade: input.grade,
    },
  });
}

export async function recordMissionSelectedEvent(mission: SelectedMission) {
  await recordObservabilityEvent({
    eventName: "mission_selected",
    entityType: "child_profile",
    entityId: mission.childProfileId,
    outcome: "selected",
    metadata: mission.observabilityMetadata,
  });
}

export async function recordMission(input: {
  eventName:
    | "mission_started"
    | "mission_resumed"
    | "mission_answer_submitted"
    | "mission_hint_requested"
    | "mission_unknown_selected"
    | "mission_completed"
    | "reward_unlocked";
  missionSessionId: string;
  childProfileId: string;
  outcome: ObservabilityOutcome;
  metadata?: SafeObservabilityMetadata;
}) {
  await recordObservabilityEvent({
    eventName: input.eventName,
    entityType: "mission_session",
    entityId: input.missionSessionId,
    outcome: input.outcome,
    metadata: {
      childProfileId: input.childProfileId,
      ...input.metadata,
    },
  });
}
