import { z } from "zod";

export const observabilityEventCategorySchema = z.enum(["setup", "validation", "provenance", "error", "mission", "reward"]);
export type ObservabilityEventCategory = z.infer<typeof observabilityEventCategorySchema>;

export const observabilityEventNameSchema = z.enum([
  "access_denied",
  "setup_completed",
  "setup_validation_failed",
  "setup_server_error",
  "child_handoff_ready",
  "mission_selected",
  "mission_started",
  "mission_resumed",
  "mission_answer_submitted",
  "mission_hint_requested",
  "mission_unknown_selected",
  "mission_completed",
  "reward_unlocked",
]);
export type ObservabilityEventName = z.infer<typeof observabilityEventNameSchema>;

export const observabilityOutcomeSchema = z.enum(["success", "rejected", "error", "ready", "denied", "selected", "started", "resumed", "correct", "incorrect", "hint", "unknown_supported", "completed", "unlocked"]);
export type ObservabilityOutcome = z.infer<typeof observabilityOutcomeSchema>;

export type SafeObservabilityMetadata = Record<string, string | number | boolean | string[] | null | undefined>;
