import { startMissionAction } from "@/app/child/mission/actions";
import { CollectionPreviewCard } from "@/src/components/collection-preview-card";
import { MissionHomeCard } from "@/src/components/mission-home-card";
import { MissionProgressCard } from "@/src/components/mission-progress-card";
import { getChildPageData } from "@/src/features/child/page-data";

export default async function ChildPage() {
  const { childProfile, selectedMission, activeMission, learningSummary } = await getChildPageData();

  return (
    <main className="shell childShell">
      <section className="stack childIntro">
        <p className="eyebrow">Bereit für Mathe</p>
        <h1 className="title">
          {childProfile ? `${childProfile.nickname}, deine Mission wartet` : "Willkommen im Lernmodus"}
        </h1>
        <p className="copy">
          {childProfile
            ? `Startklar für die ${childProfile.grade}. Klasse mit einer geprüften Mission zu ${selectedMission?.skill.childLabel ?? "Bruchteilen"}.`
            : "Ein klarer nächster Schritt führt direkt in die erste Mission."}
        </p>
      </section>
      <MissionHomeCard
        childProfile={childProfile}
        activeMission={activeMission}
        selectedSkillLabel={selectedMission?.skill.childLabel ?? null}
        action={startMissionAction}
      />
      <MissionProgressCard activeMission={activeMission} recentProgress={learningSummary?.recentProgress} />
      <CollectionPreviewCard learningSummary={learningSummary} />
      <a className="parentEntry" href="/parent">
        Für Eltern
      </a>
    </main>
  );
}
