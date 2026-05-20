import "server-only";

import { getAuthorizedChildProfile } from "@/src/features/access/queries";
import { childLearningSummarySchema, parentTrustSummarySchema } from "@/src/features/mission-loop/schema";
import { getCollectionPreview } from "@/src/features/mission-loop/queries";
import { prisma } from "@/src/lib/prisma";

const TRUST_FACTS = ["Geprüft", "Lehrplan-bezogen", "Deterministisch geprüft", "Werbefrei", "Kindgerecht"] as const;

async function requireAuthorizedChild(childProfileId?: string) {
  const result = await getAuthorizedChildProfile({ childProfileId });
  if (result.status !== "authorized" || !result.childProfile) {
    throw new Error("Child profile is not authorized for this parent");
  }
  return result.childProfile;
}

export async function getChildLearningSummary(input: { childProfileId?: string } = {}) {
  const childProfile = await requireAuthorizedChild(input.childProfileId);
  const [progressRows, collectionPreview, totalCollectiblesEarned, completedMissionCount] = await Promise.all([
    prisma.childProgressRecord.findMany({
      where: { childProfileId: childProfile.id },
      include: { missionSession: true },
      orderBy: { completedAt: "desc" },
      take: 3,
    }),
    getCollectionPreview(childProfile.id, 3),
    prisma.childCollectibleUnlock.count({ where: { childProfileId: childProfile.id } }),
    prisma.missionSession.count({ where: { childProfileId: childProfile.id, status: "completed" } }),
  ]);

  return {
    ...childLearningSummarySchema.parse({
      childProfileId: childProfile.id,
      recentProgress: progressRows.map((row) => ({
        missionSessionId: row.missionSessionId,
        practicedTopic: row.practicedTopic,
        skillLabel: row.missionSession.skillLabel,
        completedTaskCount: row.completedTaskCount,
        completedAt: row.completedAt,
      })),
      collectionPreview,
      latestUnlockedCollectible: collectionPreview[0] ?? null,
      totalCollectiblesEarned,
      completedMissionCount,
    }),
    trustFacts: TRUST_FACTS,
  };
}

export async function buildParentTrustSummary(input: { childProfileId?: string } = {}) {
  const childProfile = await requireAuthorizedChild(input.childProfileId);
  const latestProgress = await prisma.childProgressRecord.findFirst({
    where: { childProfileId: childProfile.id },
    orderBy: { completedAt: "desc" },
  });

  return parentTrustSummarySchema.parse({
    practicedTopic: latestProgress?.practicedTopic ?? null,
    latestCompletionAt: latestProgress?.completedAt ?? null,
    trustFacts: TRUST_FACTS,
  });
}
