import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PrismaClient } from "@prisma/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { childProfileInputSchema } from "@/src/features/profiles/schema";

const redirectMock = vi.hoisted(() => vi.fn((path: string) => {
  throw new Error(`NEXT_REDIRECT:${path}`);
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: vi.fn(() => ({ value: "test-parent-session" })),
  })),
}));

let tempDir: string;
let databaseUrl: string;
let prisma: PrismaClient;

beforeEach(() => {
  vi.resetModules();
  redirectMock.mockClear();
  tempDir = mkdtempSync(join(tmpdir(), "meinlernen-profile-"));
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

describe("profile persistence handoff", () => {
  test("valid parent submission creates one pseudonymous child profile with the D-02 fields", async () => {
    const { createChildProfile } = await import("@/src/features/profiles/actions");
    const formData = new FormData();
    formData.set("nickname", "Mila");
    formData.set("grade", "4");
    formData.set("interests", "Tiere und Fussball");

    await expect(createChildProfile(formData)).rejects.toThrow("NEXT_REDIRECT:/child");

    const profiles = await prisma.childProfile.findMany({ include: { parent: true } });
    expect(profiles).toHaveLength(1);
    expect(profiles[0]).toMatchObject({
      nickname: "Mila",
      grade: 4,
      interests: "Tiere und Fussball",
    });
    expect(profiles[0].parent.sessionKey).toBe("test-parent-session");
    expect(Object.keys(profiles[0])).not.toContain("firstName");
    expect(Object.keys(profiles[0])).not.toContain("email");
  });

  test("profile validation rejects extra fields including browser-supplied ownership", () => {
    expect(() =>
      childProfileInputSchema.parse({
        nickname: "Mila",
        grade: "4",
        interests: "Tiere",
        parentId: "browser-owner",
      }),
    ).toThrow();
  });

  test("createChildProfile ignores browser-supplied ownership and persists only server-owned fields", async () => {
    const { createChildProfile } = await import("@/src/features/profiles/actions");
    const formData = new FormData();
    formData.set("nickname", "Mila");
    formData.set("grade", "4");
    formData.set("interests", "Tiere");
    formData.set("parentId", "browser-owner");

    await expect(createChildProfile(formData)).rejects.toThrow("NEXT_REDIRECT:/child");

    const profiles = await prisma.childProfile.findMany({ include: { parent: true } });
    expect(profiles).toHaveLength(1);
    expect(profiles[0].parent.sessionKey).toBe("test-parent-session");
    expect(profiles[0].parentId).not.toBe("browser-owner");
  });

  test("child handoff read path returns only the current parent persisted profile", async () => {
    const owningParent = await prisma.parentAccount.create({ data: { sessionKey: "test-parent-session" } });
    const otherParent = await prisma.parentAccount.create({ data: { sessionKey: "other-parent-session" } });
    await prisma.childProfile.create({
      data: { parentId: otherParent.id, nickname: "Lio", grade: 3, interests: "Weltraum" },
    });
    await prisma.childProfile.create({
      data: { parentId: owningParent.id, nickname: "Mila", grade: 4, interests: "Tiere und Fussball" },
    });

    const { getLatestChildProfileForParent } = await import("@/src/features/profiles/queries");
    const profile = await getLatestChildProfileForParent();
    expect(profile).toMatchObject({
      nickname: "Mila",
      grade: 4,
      interests: "Tiere und Fussball",
    });
    expect(profile?.nickname).not.toBe("Lio");
  });
});
