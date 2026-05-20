import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PrismaClient } from "@prisma/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const cookieValue = vi.hoisted(() => ({ current: "owning-parent-session" as string | undefined }));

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
  cookieValue.current = "owning-parent-session";
  tempDir = mkdtempSync(join(tmpdir(), "meinlernen-access-"));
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

async function seedOwnedProfiles() {
  const owningParent = await prisma.parentAccount.create({ data: { sessionKey: "owning-parent-session" } });
  const otherParent = await prisma.parentAccount.create({ data: { sessionKey: "other-parent-session" } });
  const ownedChild = await prisma.childProfile.create({
    data: { parentId: owningParent.id, nickname: "Mila", grade: 4, interests: "Pferde und geheime Lieblingsorte" },
  });
  const otherChild = await prisma.childProfile.create({
    data: { parentId: otherParent.id, nickname: "Lio", grade: 3, interests: "Weltraum" },
  });

  return { owningParent, otherParent, ownedChild, otherChild };
}

describe("parent-owned child-profile access boundaries", () => {
  test("the correct parent can read their child profile through the runtime query path", async () => {
    const { ownedChild } = await seedOwnedProfiles();
    const { getAuthorizedChildProfile } = await import("@/src/features/access/queries");

    const result = await getAuthorizedChildProfile({ childProfileId: ownedChild.id });

    expect(result.status).toBe("authorized");
    expect(result.childProfile).toMatchObject({ id: ownedChild.id, nickname: "Mila", grade: 4 });
  });

  test("an anonymous request cannot read a child profile", async () => {
    const { ownedChild } = await seedOwnedProfiles();
    cookieValue.current = undefined;
    const { getAuthorizedChildProfile } = await import("@/src/features/access/queries");

    const result = await getAuthorizedChildProfile({ childProfileId: ownedChild.id });

    expect(result).toMatchObject({ status: "denied", reason: "anonymous_parent" });
    expect(result.childProfile).toBeNull();
  });

  test("a different parent cannot read another parent's child profile", async () => {
    const { ownedChild } = await seedOwnedProfiles();
    cookieValue.current = "other-parent-session";
    const { getAuthorizedChildProfile } = await import("@/src/features/access/queries");

    const result = await getAuthorizedChildProfile({ childProfileId: ownedChild.id });

    expect(result).toMatchObject({ status: "denied", reason: "not_found_or_not_owned" });
    expect(result.childProfile).toBeNull();
  });

  test("the database-backed read path scopes by parent ownership instead of child ID alone", async () => {
    const { ownedChild } = await seedOwnedProfiles();
    cookieValue.current = "other-parent-session";
    const { getAuthorizedChildProfile } = await import("@/src/features/access/queries");

    const result = await getAuthorizedChildProfile({ childProfileId: ownedChild.id });
    const broadReadWouldLeak = await prisma.childProfile.findUnique({ where: { id: ownedChild.id } });

    expect(broadReadWouldLeak?.nickname).toBe("Mila");
    expect(result.childProfile).toBeNull();
    expect(result.reason).toBe("not_found_or_not_owned");
  });

  test("denied access persists a safe observability event without raw interests or unnecessary child PII", async () => {
    const { ownedChild } = await seedOwnedProfiles();
    cookieValue.current = "other-parent-session";
    const { getAuthorizedChildProfile } = await import("@/src/features/access/queries");

    await getAuthorizedChildProfile({ childProfileId: ownedChild.id });

    const events = await prisma.observabilityEvent.findMany({ where: { eventName: "access_denied" } });
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      eventName: "access_denied",
      entityType: "child_profile",
      entityId: ownedChild.id,
      outcome: "denied",
    });
    expect(events[0].metadata).toContain("not_found_or_not_owned");
    expect(events[0].metadata).not.toContain("Pferde");
    expect(events[0].metadata).not.toContain("Mila");
  });
});
