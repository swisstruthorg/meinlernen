"use client";

type MissionHomeCardProps = {
  childProfile?: {
    nickname: string;
    grade: number;
    interests: string;
  } | null;
};

export function MissionHomeCard({ childProfile }: MissionHomeCardProps) {
  return (
    <section className="missionCard">
      <p className="eyebrow">Heute bereit</p>
      <h2 className="missionTitle">Bruchteile entdecken</h2>
      {childProfile ? (
        <p className="copy">
          {childProfile.nickname} übt in der {childProfile.grade}. Klasse mit Themen rund um {childProfile.interests}.
        </p>
      ) : (
        <p className="copy">Ein großer Touch-Start führt direkt in die erste Übungseinheit.</p>
      )}
      <button className="primaryButton" type="button">
        Mission starten
      </button>
    </section>
  );
}
