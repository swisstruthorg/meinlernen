import "server-only";

import { getAuthorizedChildProfile } from "@/src/features/access/queries";
import { getActiveMissionState } from "@/src/features/mission-loop/actions";
import { getChildLearningSummary } from "@/src/features/progress/summary";
import { selectMissionForChild } from "@/src/features/mission-selection/selectors";
import { recordChildHandoffReadyEvent } from "@/src/features/observability/events";

export async function getChildPageData() {
  const authorizedProfile = await getAuthorizedChildProfile({});
  const childProfile = authorizedProfile.status === "authorized" ? authorizedProfile.childProfile : null;
  const [selectedMission, activeMission, learningSummary] = childProfile
    ? await Promise.all([
        selectMissionForChild(childProfile),
        getActiveMissionState(),
        getChildLearningSummary({ childProfileId: childProfile.id }),
      ])
    : [null, null, null];

  if (childProfile) {
    await recordChildHandoffReadyEvent({
      childProfileId: childProfile.id,
      parentId: childProfile.parentId,
      grade: childProfile.grade,
    });
  }

  return { childProfile, selectedMission, activeMission, learningSummary };
}
