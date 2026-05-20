import "server-only";

import { getAuthorizedChildProfile } from "@/src/features/access/queries";
import { selectMissionForChild } from "@/src/features/mission-selection/selectors";
import { recordChildHandoffReadyEvent } from "@/src/features/observability/events";

export async function getChildPageData() {
  const authorizedProfile = await getAuthorizedChildProfile({});
  const childProfile = authorizedProfile.status === "authorized" ? authorizedProfile.childProfile : null;
  const selectedMission = childProfile ? await selectMissionForChild(childProfile) : null;

  if (childProfile) {
    await recordChildHandoffReadyEvent({
      childProfileId: childProfile.id,
      parentId: childProfile.parentId,
      grade: childProfile.grade,
    });
  }

  return { childProfile, selectedMission };
}
