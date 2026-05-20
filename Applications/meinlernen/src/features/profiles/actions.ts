"use server";

import { redirect } from "next/navigation";

import { getParentSession } from "@/src/features/auth/session";
import { childProfileInputSchema } from "@/src/features/profiles/schema";
import { prisma } from "@/src/lib/prisma";

export async function createChildProfile(formData: FormData) {
  const rawInput = {
    nickname: formData.get("nickname"),
    grade: formData.get("grade"),
    interests: formData.get("interests"),
  };
  const parsed = childProfileInputSchema.parse(rawInput);
  const parentSession = await getParentSession();

  await prisma.parentAccount.upsert({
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
  });

  redirect("/child");
}
