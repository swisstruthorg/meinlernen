import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PrismaClient } from "@prisma/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const redirectMock = vi.hoisted(() =>
  vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
);

const cookieValue = vi.hoisted(() => ({ current: "test-parent-session" as string | undefined }));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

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
  redirectMock.mockClear();
  cookieValue.current = "test-parent-session";
  tempDir = mkdtempSync(join(tmpdir(), "meinlernen-observability-"));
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

describe("PLAT-03 observability ledger", () => {
  test("setup completion emits a setup_completed event with internal IDs and no raw free-text interests", async () => {
    const { createChildProfile } = await import("@/src/features/profiles/actions");
    const formData = new FormData();
    formData.set("nickname", "Mila");
    formData.set("grade", "4");
    formData.set("interests", "Pferde, geheime Lieblingsorte und mein Freitext");

    await expect(createChildProfile(formData)).rejects.toThrow("NEXT_REDIRECT:/child");

    const events = await prisma.observabilityEvent.findMany({ where: { eventName: "setup_completed" } });
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      eventName: "setup_completed",
      entityType: "child_profile",
      outcome: "success",
    });
    expect(events[0].entityId).toMatch(/^c[a-z0-9]+$/i);

    const metadata = JSON.parse(events[0].metadata) as Record<string, unknown>;
    expect(metadata.parentSessionKey).toBeUndefined();
    expect(metadata.nickname).toBeUndefined();
    expect(metadata.interests).toBeUndefined();
    expect(metadata.interestPreview).toBeUndefined();
    expect(metadata.grade).toBe(4);
    expect(metadata.parentId).toEqual(expect.any(String));
    expect(events[0].metadata).not.toContain("Pferde");
    expect(events[0].metadata).not.toContain("Lieblingsorte");
    expect(events[0].metadata).not.toContain("Freitext");
  });

  test("validation failures persist a safe validation event without raw interest text", async () => {
    const { createChildProfile } = await import("@/src/features/profiles/actions");
    const formData = new FormData();
    formData.set("nickname", "Mila");
    formData.set("grade", "9");
    formData.set("interests", "Drachen, Pferde und geheime Lieblingsorte");

    await expect(createChildProfile(formData)).rejects.toThrow();

    const events = await prisma.observabilityEvent.findMany({ where: { eventName: "setup_validation_failed" } });
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      eventName: "setup_validation_failed",
      entityType: "setup_submission",
      outcome: "rejected",
    });

    const metadata = JSON.parse(events[0].metadata) as { fieldErrors?: unknown; invalidFields?: unknown };
    expect(Array.isArray(metadata.invalidFields)).toBe(true);
    expect(metadata.invalidFields).toContain("grade");
    expect(JSON.stringify(metadata.fieldErrors ?? {})).not.toContain("Drachen");
    expect(events[0].metadata).not.toContain("Pferde");
    expect(events[0].metadata).not.toContain("Lieblingsorte");
  });

  test("server-action failures persist a safe error event without unnecessary child PII", async () => {
    const profilesModule = await import("@/src/features/profiles/actions");
    const observabilityModule = await import("@/src/features/observability/events");
    const prismaModule = await import("@/src/lib/prisma");

    const createSpy = vi
      .spyOn(prismaModule.prisma.parentAccount, "upsert")
      .mockRejectedValueOnce(new Error("database offline for Mila Pferde"));
    const recordSpy = vi.spyOn(observabilityModule, "recordServerErrorEvent");

    const formData = new FormData();
    formData.set("nickname", "Mila");
    formData.set("grade", "4");
    formData.set("interests", "Pferde, Drachen und geheime Lieblingsorte");

    await expect(profilesModule.createChildProfile(formData)).rejects.toThrow("database offline for Mila Pferde");

    expect(recordSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        eventName: "setup_server_error",
        entityType: "setup_submission",
        outcome: "error",
      }),
    );

    const events = await prisma.observabilityEvent.findMany({ where: { eventName: "setup_server_error" } });
    expect(events).toHaveLength(1);
    const metadata = JSON.parse(events[0].metadata) as Record<string, unknown>;
    expect(metadata.errorCode).toBe("child_profile_create_failed");
    expect(metadata.message).toBeUndefined();
    expect(metadata.nickname).toBeUndefined();
    expect(metadata.interests).toBeUndefined();
    expect(events[0].metadata).not.toContain("Mila");
    expect(events[0].metadata).not.toContain("Pferde");

    createSpy.mockRestore();
  });

  test("child handoff emits a provenance-ready event with internal IDs and safe metadata only", async () => {
    const parent = await prisma.parentAccount.create({ data: { sessionKey: "test-parent-session" } });
    const child = await prisma.childProfile.create({
      data: {
        parentId: parent.id,
        nickname: "Mila",
        grade: 4,
        interests: "Pferde, Drachen und geheime Lieblingsorte",
      },
    });

    const pageDataModule = await import("@/src/features/child/page-data");
    await pageDataModule.getChildPageData();

    const events = await prisma.observabilityEvent.findMany({ where: { eventName: "child_handoff_ready" } });
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      eventName: "child_handoff_ready",
      entityType: "child_profile",
      entityId: child.id,
      outcome: "ready",
    });

    const metadata = JSON.parse(events[0].metadata) as Record<string, unknown>;
    expect(metadata.grade).toBe(4);
    expect(metadata.parentId).toBe(parent.id);
    expect(metadata.nickname).toBeUndefined();
    expect(metadata.interests).toBeUndefined();
    expect(events[0].metadata).not.toContain("Pferde");
    expect(events[0].metadata).not.toContain("Lieblingsorte");
  });
});
