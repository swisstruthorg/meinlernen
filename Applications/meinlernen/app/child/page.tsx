import { MissionHomeCard } from "@/src/components/mission-home-card";
import { getLatestChildProfileForParent } from "@/src/features/profiles/queries";

export default async function ChildPage() {
  const childProfile = await getLatestChildProfileForParent();

  return (
    <main className="shell childShell">
      <section className="stack childIntro">
        <p className="eyebrow">Bereit für Mathe</p>
        <h1 className="title">
          {childProfile ? `${childProfile.nickname}, deine Mission wartet` : "Willkommen im Lernmodus"}
        </h1>
        <p className="copy">
          {childProfile
            ? `Startklar für die ${childProfile.grade}. Klasse mit ${childProfile.interests}.`
            : "Ein klarer nächster Schritt führt direkt in die erste Mission."}
        </p>
      </section>
      <MissionHomeCard childProfile={childProfile} />
    </main>
  );
}
