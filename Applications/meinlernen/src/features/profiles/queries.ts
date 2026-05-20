import { getAuthorizedChildProfile } from "@/src/features/access/queries";

export async function getLatestChildProfileForParent() {
  const result = await getAuthorizedChildProfile({});

  if (result.status === "denied") {
    return null;
  }

  return result.childProfile;
}
