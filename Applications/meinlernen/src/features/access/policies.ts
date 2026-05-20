import type { AccessDenialReason, AuthorizedChildProfileResult } from "@/src/features/access/schema";

export const ACCESS_DENIED_EVENT = "access_denied";

export function denyChildProfileAccess(reason: AccessDenialReason): AuthorizedChildProfileResult {
  return {
    status: "denied",
    childProfile: null,
    reason,
  };
}

export function isAnonymousParentSession(sessionKey?: string | null): boolean {
  return !sessionKey;
}

export function buildSafeAccessDeniedMetadata(reason: AccessDenialReason) {
  return {
    reason,
  };
}
