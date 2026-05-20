import { prisma } from "@/src/lib/prisma";
import { getParentSession } from "@/src/features/auth/session";

export async function getLatestChildProfileForParent() {
  const parentSession = await getParentSession();
  const parent = await prisma.parentAccount.findUnique({
    where: { sessionKey: parentSession.sessionKey },
    select: { id: true },
  });

  if (!parent) {
    return null;
  }

  return prisma.childProfile.findFirst({
    where: { parentId: parent.id },
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      nickname: true,
      grade: true,
      interests: true,
    },
  });
}
