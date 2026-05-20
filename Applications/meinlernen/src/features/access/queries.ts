import { getParentSession } from "@/src/features/auth/session";
import {
  ACCESS_DENIED_EVENT,
  buildSafeAccessDeniedMetadata,
  denyChildProfileAccess,
  isAnonymousParentSession,
} from "@/src/features/access/policies";
import {
  authorizedChildProfileInputSchema,
  type AuthorizedChildProfileResult,
} from "@/src/features/access/schema";
import { recordObservabilityEvent } from "@/src/features/observability/events";
import { prisma } from "@/src/lib/prisma";

export async function getAuthorizedChildProfile(input: {
  childProfileId?: string;
}): Promise<AuthorizedChildProfileResult> {
  const parsed = authorizedChildProfileInputSchema.parse(input);
  const parentSession = await getParentSession();

  if (isAnonymousParentSession(parentSession.sessionKey)) {
    if (parsed.childProfileId) {
      await recordObservabilityEvent({
        eventName: ACCESS_DENIED_EVENT,
        entityType: "child_profile",
        entityId: parsed.childProfileId,
        outcome: "denied",
        metadata: buildSafeAccessDeniedMetadata("anonymous_parent"),
      });
    }

    return denyChildProfileAccess("anonymous_parent");
  }

  const parent = await prisma.parentAccount.findUnique({
    where: { sessionKey: parentSession.sessionKey },
    select: { id: true },
  });

  if (!parent) {
    if (parsed.childProfileId) {
      await recordObservabilityEvent({
        eventName: ACCESS_DENIED_EVENT,
        entityType: "child_profile",
        entityId: parsed.childProfileId,
        outcome: "denied",
        metadata: buildSafeAccessDeniedMetadata("anonymous_parent"),
      });
    }

    return denyChildProfileAccess("anonymous_parent");
  }

  const childProfile = await prisma.childProfile.findFirst({
    where: {
      parentId: parent.id,
      ...(parsed.childProfileId ? { id: parsed.childProfileId } : {}),
    },
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      parentId: true,
      nickname: true,
      grade: true,
      interests: true,
    },
  });

  if (!childProfile) {
    if (parsed.childProfileId) {
      await recordObservabilityEvent({
        eventName: ACCESS_DENIED_EVENT,
        entityType: "child_profile",
        entityId: parsed.childProfileId,
        outcome: "denied",
        metadata: buildSafeAccessDeniedMetadata("not_found_or_not_owned"),
      });

      return denyChildProfileAccess("not_found_or_not_owned");
    }

    return denyChildProfileAccess("not_found_or_not_owned");
  }

  return {
    status: "authorized",
    childProfile,
  };
}
