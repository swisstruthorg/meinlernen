import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PrismaClient } from "@prisma/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const cookieValue = vi.hoisted(() => ({ current: "test-parent-session" as string | undefined }));

vi.mock("server-only", () => ({}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: vi.fn(() => (cookieValue.current ? { value: cookieValue.current } : undefined)),
  })),
}));

let tempDir: string;
let databaseUrl: string;
let prisma: PrismaClient;

beforeEach(() => {
  vi.resetModules();
  cookieValue.current = "test-parent-session";
  tempDir = mkdtempSync(join(tmpdir(), "meinlernen-mission-loop-"));
  databaseUrl = `file:${join(tempDir, "test.db")}`;
  process.env.DATABASE_URL = databaseUrl;
  execFileSync("npx", ["prisma", "migrate", "deploy", "--schema", "prisma/schema.prisma"], {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: "pipe",
  });
  prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
});

afterEach(async () => {
  await prisma.$disconnect();
  const { prisma: appPrisma } = await import("@/src/lib/prisma");
  await appPrisma.$disconnect();
  rmSync(tempDir, { recursive: true, force: true });
});

async function seedChildAndMissionSelection() {
  const parent = await prisma.parentAccount.create({ data: { sessionKey: "test-parent-session" } });
  const child = await prisma.childProfile.create({
    data: {
      parentId: parent.id,
      nickname: "Mila",
      grade: 4,
      interests: "Tiere und Fussball",
    },
  });

  const { seedReviewedFractionsSlice } = await import("@/src/features/curriculum/queries");
  const { selectMissionForChild } = await import("@/src/features/mission-selection/selectors");
  await seedReviewedFractionsSlice();
  const selectedMission = await selectMissionForChild(child);

  return { parent, child, selectedMission };
}

describe("Phase 2 mission loop contracts", () => {
  test("D-01 startOrResumeMission creates one active five-to-eight-task mission and opens at task 0", async () => {
    const { child, selectedMission } = await seedChildAndMissionSelection();
    const { startOrResumeMission } = await import("@/src/features/mission-loop/service");

    const mission = await startOrResumeMission({ childProfileId: child.id, selectedMission });

    expect(mission).toMatchObject({
      childProfileId: child.id,
      currentTaskIndex: 0,
      status: "active",
    });
    expect(Array.isArray(mission.tasks)).toBe(true);
    expect(mission.tasks.length).toBeGreaterThanOrEqual(5);
    expect(mission.tasks.length).toBeLessThanOrEqual(8);
  });

  test("D-02 resume preserves completed attempts and returns the next unfinished task", async () => {
    const { child, selectedMission } = await seedChildAndMissionSelection();
    const { startOrResumeMission, submitMissionAnswer } = await import("@/src/features/mission-loop/service");

    const startedMission = await startOrResumeMission({ childProfileId: child.id, selectedMission });
    await submitMissionAnswer({
      missionId: startedMission.id,
      taskIndex: 0,
      answer: { numerator: 1, denominator: 2 },
    });
    await submitMissionAnswer({
      missionId: startedMission.id,
      taskIndex: 1,
      answer: { numerator: 2, denominator: 4 },
      usedHint: true,
    });

    const resumedMission = await startOrResumeMission({ childProfileId: child.id, selectedMission });

    expect(resumedMission.id).toBe(startedMission.id);
    expect(resumedMission.currentTaskIndex).toBe(2);
    expect(resumedMission.completedTaskIndexes).toEqual([0, 1]);
    expect(resumedMission.attemptsByTaskIndex[1]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ usedHint: true }),
      ]),
    );
  });

  test("D-03 and D-04 submitMissionAnswer stores correctness, retries, hints, and no-penalty unknown choices", async () => {
    const { child, selectedMission } = await seedChildAndMissionSelection();
    const { startOrResumeMission, submitMissionAnswer } = await import("@/src/features/mission-loop/service");

    const mission = await startOrResumeMission({ childProfileId: child.id, selectedMission });

    const incorrectAttempt = await submitMissionAnswer({
      missionId: mission.id,
      taskIndex: 0,
      answer: { numerator: 3, denominator: 4 },
    });
    const hintAttempt = await submitMissionAnswer({
      missionId: mission.id,
      taskIndex: 0,
      answer: { numerator: 1, denominator: 2 },
      usedHint: true,
    });
    const unknownAttempt = await submitMissionAnswer({
      missionId: mission.id,
      taskIndex: 1,
      answer: null,
      usedUnknown: true,
    });

    expect(incorrectAttempt).toMatchObject({ correct: false, retryCount: 0, outcome: "incorrect" });
    expect(hintAttempt).toMatchObject({ correct: true, usedHint: true, outcome: "correct" });
    expect(unknownAttempt).toMatchObject({
      correct: false,
      usedUnknown: true,
      penaltyApplied: false,
      outcome: "unknown_supported",
    });
  });

  test("T-02-01 parent scoping prevents the browser from choosing another family's mission owner", async () => {
    const { child, selectedMission } = await seedChildAndMissionSelection();
    const otherParent = await prisma.parentAccount.create({ data: { sessionKey: "other-parent-session" } });
    const otherChild = await prisma.childProfile.create({
      data: { parentId: otherParent.id, nickname: "Lio", grade: 4, interests: "Weltraum" },
    });
    const { startOrResumeMission } = await import("@/src/features/mission-loop/service");

    cookieValue.current = "other-parent-session";

    await expect(
      startOrResumeMission({
        childProfileId: child.id,
        selectedMission,
        requestedOwnerId: otherChild.parentId,
      }),
    ).rejects.toThrow(/owned|authorized|denied/i);
  });

  test("D-05 and PROG-05 completeMission unlocks exactly one collectible without changing curriculum sequencing", async () => {
    const { child, selectedMission } = await seedChildAndMissionSelection();
    const { startOrResumeMission, completeMission } = await import("@/src/features/mission-loop/service");

    const mission = await startOrResumeMission({ childProfileId: child.id, selectedMission });
    const completion = await completeMission({ missionId: mission.id });

    expect(completion.reward).toMatchObject({ unlocked: true, quantity: 1, type: "collectible_card" });
    expect(completion.nextCurriculumDecision).toMatchObject({
      source: "reviewed_selection",
      rewardInfluenced: false,
    });
  });

  test("T-02-02 getChildLearningSummary returns progress, collection preview, and trust facts without raw child PII", async () => {
    const { child, selectedMission } = await seedChildAndMissionSelection();
    const { startOrResumeMission, completeMission } = await import("@/src/features/mission-loop/service");
    const { getChildLearningSummary, buildParentTrustSummary } = await import("@/src/features/progress/summary");

    const mission = await startOrResumeMission({ childProfileId: child.id, selectedMission });
    await completeMission({ missionId: mission.id });
    const summary = await getChildLearningSummary({ childProfileId: child.id });
    const parentTrust = await buildParentTrustSummary({ childProfileId: child.id });

    expect(summary).toMatchObject({
      childProfileId: child.id,
      recentProgress: [expect.objectContaining({ practicedTopic: "Bruchteile entdecken", completedTaskCount: 5 })],
      collectionPreview: [expect.objectContaining({ label: "Bruch-Entdecker Karte" })],
      latestUnlockedCollectible: expect.objectContaining({ label: "Bruch-Entdecker Karte" }),
      totalCollectiblesEarned: 1,
      trustFacts: expect.arrayContaining([
        "Geprüft",
        "Lehrplan-bezogen",
        "Deterministisch geprüft",
        "Werbefrei",
        "Kindgerecht",
      ]),
    });
    expect(parentTrust).toMatchObject({
      practicedTopic: "Bruchteile entdecken",
      trustFacts: ["Geprüft", "Lehrplan-bezogen", "Deterministisch geprüft", "Werbefrei", "Kindgerecht"],
    });
    expect(JSON.stringify(summary)).not.toContain("Tiere und Fussball");
    expect(JSON.stringify(summary)).not.toContain("Mila");
  });
});
