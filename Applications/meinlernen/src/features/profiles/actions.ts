"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getParentSession } from "@/src/features/auth/session";
import {
  recordServerErrorEvent,
  recordSetupCompletedEvent,
  recordSetupValidationFailedEvent,
} from "@/src/features/observability/events";
import { childProfileInputSchema } from "@/src/features/profiles/schema";
import { prisma } from "@/src/lib/prisma";

export async function createChildProfile(formData: FormData) {
  const rawInput = {
    nickname: formData.get("nickname"),
    grade: formData.get("grade"),
    interests: formData.get("interests"),
  };

  const parsedResult = childProfileInputSchema.safeParse(rawInput);
  if (!parsedResult.success) {
    await recordSetupValidationFailedEvent({ fieldErrors: z.flattenError(parsedResult.error).fieldErrors });
    throw parsedResult.error;
  }

  const parsed = parsedResult.data;
  const parentSession = await getParentSession();

  try {
    const parent = await prisma.parentAccount.upsert({
      where: { sessionKey: parentSession.sessionKey },
      create: {
        sessionKey: parentSession.sessionKey,
        childProfiles: {
          create: parsed,
        },
      },
      update: {
        childProfiles: {
          create: parsed,
        },
      },
      include: {
        childProfiles: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    const childProfile = parent.childProfiles[0];
    await recordSetupCompletedEvent({
      childProfileId: childProfile.id,
      parentId: parent.id,
      grade: childProfile.grade,
    });
  } catch (error) {
    await recordServerErrorEvent({
      eventName: "setup_server_error",
      entityType: "setup_submission",
      entityId: "setup_submission",
      outcome: "error",
      errorCode: "child_profile_create_failed",
    });
    throw error;
  }

  redirect("/child");
}
