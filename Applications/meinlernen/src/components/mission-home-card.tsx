import type { MissionLoopState } from "@/src/features/mission-loop/schema";

type ServerAction = (formData: FormData) => Promise<void>;

type MissionHomeCardProps = {
  childProfile?: {
    nickname: string;
    grade: number;
    interests: string;
  } | null;
  activeMission?: MissionLoopState | null;
  selectedSkillLabel?: string | null;
  action: ServerAction;
};

export function MissionHomeCard({ childProfile, activeMission, selectedSkillLabel, action }: MissionHomeCardProps) {
  const ctaLabel = activeMission ? "Mission fortsetzen" : "Mission starten";
  const skillLabel = activeMission?.skillLabel ?? selectedSkillLabel ?? "Bruchteile";
  const completedCount = activeMission?.tasks.filter((task) => task.completedAt).length ?? 0;

  return (
    <section className="missionCard">
      <p className="eyebrow">Heute bereit</p>
      <h2 className="missionTitle">{skillLabel} entdecken</h2>
      {childProfile ? (
        <p className="copy">
          {childProfile.nickname} übt in der {childProfile.grade}. Klasse mit Themen rund um {childProfile.interests}.
        </p>
      ) : (
        <p className="copy">Ein grosser Touch-Start führt direkt in die erste Übungseinheit.</p>
      )}
      {activeMission ? (
        <p className="copy">
          Aufgabe {Math.min(activeMission.currentTaskIndex + 1, activeMission.totalTasks)} von {activeMission.totalTasks}. Zuletzt geübt: {skillLabel}. {completedCount} von {activeMission.totalTasks} geschafft.
        </p>
      ) : null}
      <form action={action}>
        <button className="primaryButton" type="submit">
          {ctaLabel}
        </button>
      </form>
    </section>
  );
}
