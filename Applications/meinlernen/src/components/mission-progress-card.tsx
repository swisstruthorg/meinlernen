import type { MissionLoopState } from "@/src/features/mission-loop/schema";

type MissionProgressCardProps = {
  activeMission: MissionLoopState | null;
  recentProgress?: {
    practicedTopic: string;
    completedTaskCount: number;
  }[];
};

export function MissionProgressCard({ activeMission, recentProgress = [] }: MissionProgressCardProps) {
  const completedCount = activeMission?.tasks.filter((task) => task.completedAt).length ?? 0;
  const totalTasks = activeMission?.totalTasks ?? 5;
  const latestProgress = recentProgress[0] ?? null;

  return (
    <section className="progressCard" aria-labelledby="progress-title">
      <p className="eyebrow">Fortschritt</p>
      <h2 className="missionTitle" id="progress-title">
        Heute geübt
      </h2>
      {activeMission ? (
        <p className="copy">
          Aufgabe {Math.min(activeMission.currentTaskIndex + 1, activeMission.totalTasks)} von {activeMission.totalTasks}: {activeMission.skillLabel}
        </p>
      ) : latestProgress ? (
        <p className="copy">
          Geschafft: {latestProgress.completedTaskCount} Aufgaben zu {latestProgress.practicedTopic}.
        </p>
      ) : (
        <p className="copy">Noch keine abgeschlossene Mission heute. Starte mit einer geprüften Aufgabe.</p>
      )}
      <div className="progressTrack" aria-label={`${completedCount} von ${totalTasks} Aufgaben geschafft`}>
        <span className="progressFill" style={{ width: `${Math.round((completedCount / totalTasks) * 100)}%` }} />
      </div>
    </section>
  );
}
