import { z } from "zod";

export const observabilityEventCategorySchema = z.enum(["setup", "validation", "provenance", "error"]);
export type ObservabilityEventCategory = z.infer<typeof observabilityEventCategorySchema>;

export const observabilityEventNameSchema = z.enum([
  "access_denied",
  "setup_completed",
  "setup_validation_failed",
  "setup_server_error",
  "child_handoff_ready",
  "mission_selected",
]);
export type ObservabilityEventName = z.infer<typeof observabilityEventNameSchema>;

export const observabilityOutcomeSchema = z.enum(["success", "rejected", "error", "ready", "denied", "selected"]);
export type ObservabilityOutcome = z.infer<typeof observabilityOutcomeSchema>;

export type SafeObservabilityMetadata = Record<string, string | number | boolean | string[] | null | undefined>;
