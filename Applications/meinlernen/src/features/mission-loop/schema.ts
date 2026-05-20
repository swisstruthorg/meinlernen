import { z } from "zod";

export const missionActionAnswerSchema = z
  .object({
    numerator: z.number().int().nonnegative(),
    denominator: z.number().int().positive(),
  })
  .strict();

export const submitMissionAnswerInputSchema = z
  .object({
    missionTaskId: z.string().min(1),
    answer: z.string().min(1),
  })
  .strict();
export type SubmitMissionAnswerInput = z.infer<typeof submitMissionAnswerInputSchema>;

export const supportMissionTaskInputSchema = z
  .object({
    missionTaskId: z.string().min(1),
  })
  .strict();
export type SupportMissionTaskInput = z.infer<typeof supportMissionTaskInputSchema>;

export const missionTaskStateSchema = z
  .object({
    id: z.string(),
    taskOrder: z.number().int().min(0),
    prompt: z.string(),
    answerFormat: z.string(),
    completedAt: z.date().nullable(),
    attempts: z.array(
      z.object({
        id: z.string(),
        attemptType: z.enum(["answer", "hint", "unknown"]),
        isCorrect: z.boolean(),
        submittedAnswer: z.string().nullable(),
        attemptNumber: z.number().int().min(1),
        createdAt: z.date(),
      }),
    ),
  })
  .strict();
export type MissionTaskState = z.infer<typeof missionTaskStateSchema>;

export const collectiblePreviewItemSchema = z
  .object({
    unlockId: z.string(),
    collectibleId: z.string(),
    slug: z.string(),
    label: z.string(),
    description: z.string(),
    imageAlt: z.string(),
    unlockedAt: z.date(),
  })
  .strict();
export type CollectiblePreviewItem = z.infer<typeof collectiblePreviewItemSchema>;

export const missionFeedbackSchema = z
  .object({
    outcome: z.enum(["correct", "incorrect", "hint", "unknown_supported", "completed"]),
    correct: z.boolean(),
    message: z.string(),
    hintText: z.string().optional(),
    penaltyApplied: z.literal(false),
  })
  .strict();
export type MissionFeedback = z.infer<typeof missionFeedbackSchema>;

export const missionLoopStateSchema = z
  .object({
    missionId: z.string(),
    childProfileId: z.string(),
    skillLabel: z.string(),
    currentTaskIndex: z.number().int().min(0),
    totalTasks: z.number().int().positive(),
    tasks: z.array(missionTaskStateSchema),
    latestFeedback: missionFeedbackSchema.nullable(),
    status: z.enum(["active", "completed"]),
    completedAttemptsCount: z.number().int().nonnegative(),
    latestUnlockedCollectible: collectiblePreviewItemSchema.nullable(),
    collectionPreview: z.array(collectiblePreviewItemSchema),
  })
  .strict();
export type MissionLoopState = z.infer<typeof missionLoopStateSchema>;

export const childLearningSummarySchema = z
  .object({
    childProfileId: z.string(),
    recentProgress: z.array(
      z.object({
        missionSessionId: z.string(),
        practicedTopic: z.string(),
        skillLabel: z.string(),
        completedTaskCount: z.number().int().nonnegative(),
        completedAt: z.date(),
      }),
    ),
    collectionPreview: z.array(collectiblePreviewItemSchema),
    latestUnlockedCollectible: collectiblePreviewItemSchema.nullable(),
    totalCollectiblesEarned: z.number().int().nonnegative(),
    completedMissionCount: z.number().int().nonnegative(),
  })
  .strict();
export type ChildLearningSummary = z.infer<typeof childLearningSummarySchema>;

export const parentTrustSummarySchema = z
  .object({
    practicedTopic: z.string().nullable(),
    latestCompletionAt: z.date().nullable(),
    trustFacts: z.array(z.enum(["Geprüft", "Lehrplan-bezogen", "Deterministisch geprüft", "Werbefrei", "Kindgerecht"])),
  })
  .strict();
export type ParentTrustSummary = z.infer<typeof parentTrustSummarySchema>;

export type LegacyFractionAnswer = { numerator: number; denominator: number };
export type LegacyMissionAttemptResult = {
  correct: boolean;
  usedHint?: boolean;
  usedUnknown?: boolean;
  penaltyApplied: false;
  retryCount: number;
  outcome: "correct" | "incorrect" | "unknown_supported";
};
