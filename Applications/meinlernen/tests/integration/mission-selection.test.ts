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
  tempDir = mkdtempSync(join(tmpdir(), "meinlernen-mission-selection-"));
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

describe("PROF-03 mission selection", () => {
  test("selectMissionForChild consumes persisted grade and interests on the real child-home path", async () => {
    const parent = await prisma.parentAccount.create({ data: { sessionKey: "test-parent-session" } });
    const child = await prisma.childProfile.create({
      data: {
        parentId: parent.id,
        nickname: "Mila",
        grade: 4,
        interests: "Pferde, Fussball und geheime Lieblingsorte",
      },
    });

    const { seedReviewedFractionsSlice } = await import("@/src/features/curriculum/queries");
    const { getChildPageData } = await import("@/src/features/child/page-data");
    await seedReviewedFractionsSlice();

    const pageData = await getChildPageData();

    expect(pageData.childProfile?.id).toBe(child.id);
    expect(pageData.selectedMission).toMatchObject({
      childProfileId: child.id,
      grade: 4,
      skill: expect.objectContaining({
        topic: "fractions",
        reviewStatus: "reviewed",
      }),
      template: expect.objectContaining({
        acceptedAnswerFormat: "fraction_pair",
      }),
    });
    expect(pageData.selectedMission?.selectionFactors.normalizedInterests).toContain("animals");
    expect(pageData.selectedMission?.selectionFactors.normalizedInterests).toContain("football");
  });

  test("raw free-text interests are normalized before selector metadata or observability is recorded", async () => {
    const parent = await prisma.parentAccount.create({ data: { sessionKey: "test-parent-session" } });
    await prisma.childProfile.create({
      data: {
        parentId: parent.id,
        nickname: "Mila",
        grade: 4,
        interests: "Pferde, Drachen und geheime Lieblingsorte",
      },
    });

    const { seedReviewedFractionsSlice } = await import("@/src/features/curriculum/queries");
    const { getChildPageData } = await import("@/src/features/child/page-data");
    await seedReviewedFractionsSlice();

    const pageData = await getChildPageData();
    const metadata = pageData.selectedMission?.observabilityMetadata;

    expect(metadata).toMatchObject({
      grade: 4,
      normalizedInterests: expect.arrayContaining(["animals", "fantasy"]),
    });
    expect(JSON.stringify(metadata)).not.toContain("Pferde");
    expect(JSON.stringify(metadata)).not.toContain("Drachen");
    expect(JSON.stringify(metadata)).not.toContain("Lieblingsorte");

    const events = await prisma.observabilityEvent.findMany({ where: { eventName: "mission_selected" } });
    expect(events).toHaveLength(1);
    expect(events[0].entityType).toBe("child_profile");
    const eventMetadata = JSON.parse(events[0].metadata) as Record<string, unknown>;
    expect(eventMetadata.normalizedInterests).toEqual(expect.arrayContaining(["animals", "fantasy"]));
    expect(events[0].metadata).not.toContain("Pferde");
    expect(events[0].metadata).not.toContain("Drachen");
    expect(events[0].metadata).not.toContain("Lieblingsorte");
  });

  test("selected missions come only from reviewed curriculum and deterministic templates", async () => {
    const parent = await prisma.parentAccount.create({ data: { sessionKey: "test-parent-session" } });
    const child = await prisma.childProfile.create({
      data: { parentId: parent.id, nickname: "Lio", grade: 4, interests: "Weltraum" },
    });
    await prisma.curriculumSkill.create({
      data: {
        slug: "unreviewed-decoy",
        topic: "fractions",
        childLabel: "Ungeprüfte Mission",
        sourceReference: "internal-decoy",
        reviewStatus: "draft",
        gradeSuitability: JSON.stringify([4]),
        difficultyBand: "introductory",
        competencyReference: "decoy",
        prerequisites: JSON.stringify([]),
        templates: {
          create: {
            slug: "unreviewed-template",
            promptTitle: "Ungeprüfte Aufgabe",
            parameters: JSON.stringify({ allowedDenominators: [2], maxVisualPartitions: 2 }),
            solutionLogic: JSON.stringify({ type: "equal_parts_visual_count", strategy: "decoy" }),
            acceptedAnswerFormat: "fraction_pair",
            hints: JSON.stringify(["decoy"]),
            validation: JSON.stringify({ requiresWholePartition: true, acceptedNumeratorsByDenominator: { "2": [1] } }),
          },
        },
      },
    });

    const { seedReviewedFractionsSlice } = await import("@/src/features/curriculum/queries");
    const { selectMissionForChild } = await import("@/src/features/mission-selection/selectors");
    await seedReviewedFractionsSlice();

    const mission = await selectMissionForChild(child);

    expect(mission.skill.reviewStatus).toBe("reviewed");
    expect(mission.skill.slug).not.toBe("unreviewed-decoy");
    expect(mission.template.slug).not.toBe("unreviewed-template");
    expect(mission.skill.gradeSuitability).toContain(4);
  });
});
