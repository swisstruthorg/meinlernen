import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PrismaClient } from "@prisma/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

let tempDir: string;
let databaseUrl: string;
let prisma: PrismaClient;

beforeEach(() => {
  vi.resetModules();
  tempDir = mkdtempSync(join(tmpdir(), "meinlernen-curriculum-"));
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
  if (prisma) {
    await prisma.$disconnect();
  }

  try {
    const { prisma: appPrisma } = await import("@/src/lib/prisma");
    await appPrisma.$disconnect();
  } catch {
    // Ignore cleanup when app Prisma was never imported because RED setup failed early.
  }

  rmSync(tempDir, { recursive: true, force: true });
});

describe("reviewed fractions curriculum/template seed", () => {
  test("seeds exactly one reviewed fractions micro-skill for the locked Phase 1 slice", async () => {
    const { seedReviewedFractionsSlice } = await import("@/src/features/curriculum/queries");

    await seedReviewedFractionsSlice();

    const skills = await prisma.curriculumSkill.findMany();
    expect(skills).toHaveLength(1);
    expect(skills[0]).toMatchObject({
      slug: "fractions-basics-half-quarter",
      topic: "fractions",
      reviewStatus: "reviewed",
      sourceReference: expect.stringContaining("Lehrplan 21"),
    });
  });

  test("persists reviewed curriculum metadata including child label, grade suitability, difficulty band, prerequisite shape, and competency reference", async () => {
    const { seedReviewedFractionsSlice, getReviewedCurriculumSlice } = await import("@/src/features/curriculum/queries");

    await seedReviewedFractionsSlice();
    const slice = await getReviewedCurriculumSlice();

    expect(slice).toHaveLength(1);
    expect(slice[0]).toMatchObject({
      slug: "fractions-basics-half-quarter",
      childLabel: "Bruchteile entdecken",
      reviewStatus: "reviewed",
      sourceReference: expect.stringContaining("Lehrplan 21"),
      competencyReference: expect.any(String),
      difficultyBand: "introductory",
    });
    expect(slice[0].gradeSuitability).toEqual([3, 4]);
    expect(slice[0].prerequisites).toEqual([]);
  });

  test("links at least one deterministic template to the reviewed skill with typed metadata for later runtime lookup", async () => {
    const { seedReviewedFractionsSlice, getReviewedCurriculumSlice } = await import("@/src/features/curriculum/queries");
    const { getTemplatesForSkillSlug } = await import("@/src/features/templates/queries");

    await seedReviewedFractionsSlice();
    const [skill] = await getReviewedCurriculumSlice();
    const templates = await getTemplatesForSkillSlug(skill.slug);

    expect(templates.length).toBeGreaterThanOrEqual(1);
    expect(templates[0]).toMatchObject({
      skillSlug: "fractions-basics-half-quarter",
      acceptedAnswerFormat: "fraction_pair",
      solutionLogic: expect.objectContaining({
        type: "equal_parts_visual_count",
      }),
      validation: expect.objectContaining({
        requiresWholePartition: true,
      }),
    });
    expect(templates[0].parameters).toEqual(
      expect.objectContaining({
        allowedDenominators: [2, 4],
      }),
    );
    expect(templates[0].hints).toEqual(expect.arrayContaining([expect.stringContaining("gleich grosse Teile")]));
  });
});
