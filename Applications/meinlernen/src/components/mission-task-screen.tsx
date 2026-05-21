import type { MissionLoopState, MissionTaskState } from "@/src/features/mission-loop/schema";

type MissionTaskScreenProps = {
  missionState: MissionLoopState;
  currentTask: MissionTaskState | null;
  onSubmit: (formData: FormData) => Promise<void>;
  onHint: (formData: FormData) => Promise<void>;
  onUnknown: (formData: FormData) => Promise<void>;
  onContinue: (formData: FormData) => Promise<void>;
};

function feedbackHeadline(outcome?: "correct" | "incorrect" | "hint" | "unknown_supported" | "completed") {
  if (outcome === "correct") return "Richtig";
  if (outcome === "hint") return "Hinweis";
  if (outcome === "unknown_supported") return "Gut weitergemacht";
  return "Noch nicht ganz";
}

export function MissionTaskScreen({ missionState, currentTask, onSubmit, onHint, onUnknown, onContinue }: MissionTaskScreenProps) {
  const completedCount = missionState.tasks.filter((task) => task.completedAt).length;
  const feedback = missionState.latestFeedback;

  if (missionState.status === "completed") {
    return (
      <main className="shell childShell">
        <section className="missionCard successCard" aria-labelledby="mission-success-title">
          <p className="eyebrow">{completedCount} von {missionState.totalTasks} Aufgaben geschafft</p>
          <h1 className="title" id="mission-success-title">Mission geschafft</h1>
          <p className="copy">Du hast {missionState.skillLabel} geübt und deine Antworten sicher abgeschlossen.</p>
          {missionState.latestUnlockedCollectible ? (
            <article className="collectibleReveal" aria-label="Sammelkarte freigeschaltet">
              <p className="eyebrow">Sammelkarte</p>
              <h2 className="missionTitle">{missionState.latestUnlockedCollectible.label}</h2>
              <p className="copy">{missionState.latestUnlockedCollectible.description}</p>
            </article>
          ) : null}
          <a className="primaryButton" href="/child">Zurück zur Übersicht</a>
        </section>
      </main>
    );
  }

  if (!currentTask) {
    return (
      <main className="shell childShell">
        <section className="missionCard">
          <h1 className="title">Deine Mission konnte gerade nicht geladen werden.</h1>
          <p className="copy">Versuche es noch einmal. Wenn das Problem bleibt, hol bitte eine erwachsene Person dazu.</p>
          <a className="primaryButton" href="/child">Zur Übersicht</a>
        </section>
      </main>
    );
  }

  return (
    <main className="shell childShell">
      <section className="missionCard taskScreen" aria-labelledby="task-title">
        <header className="taskProgressHeader">
          <p className="eyebrow">Aufgabe {currentTask.taskOrder + 1} von {missionState.totalTasks}</p>
          <div className="progressTrack" aria-label={`${completedCount} von ${missionState.totalTasks} Aufgaben geschafft`}>
            <span className="progressFill" style={{ width: `${Math.round((completedCount / missionState.totalTasks) * 100)}%` }} />
          </div>
        </header>

        <section className="taskPrompt">
          <h1 className="missionTitle" id="task-title">Mission: {missionState.skillLabel}</h1>
          <p className="taskQuestion">{currentTask.prompt}</p>
        </section>

        <form className="answerArea" action={onSubmit}>
          <input type="hidden" name="missionTaskId" value={currentTask.id} />
          <label className="label" htmlFor="answer">Antwort</label>
          <input className="input answerInput" id="answer" name="answer" type="text" inputMode="text" placeholder="Zum Beispiel 1/2" required />
          <button className="primaryButton" type="submit">Antwort prüfen</button>
        </form>

        <div className="supportActions" aria-label="Unterstützung">
          <form action={onHint}>
            <input type="hidden" name="missionTaskId" value={currentTask.id} />
            <button className="secondaryButton" type="submit">Hinweis</button>
          </form>
          <form action={onUnknown}>
            <input type="hidden" name="missionTaskId" value={currentTask.id} />
            <button className="secondaryButton" type="submit">Ich weiss es nicht</button>
          </form>
        </div>

        <section className="feedbackArea" aria-live="polite">
          {feedback ? (
            <div className="feedbackPanel">
              <h2 className="missionTitle">{feedbackHeadline(feedback.outcome)}</h2>
              <p className="copy">{feedback.message}</p>
              {feedback.hintText ? <p className="copy">Tipp: {feedback.hintText}</p> : null}
              {feedback.outcome === "correct" || feedback.outcome === "unknown_supported" ? (
                <form action={onContinue}>
                  <button className="primaryButton" type="submit">
                    {completedCount >= missionState.totalTasks ? "Mission abschliessen" : "Weiter"}
                  </button>
                </form>
              ) : null}
            </div>
          ) : (
            <p className="helper">Prüfe deine Antwort oder nutze einen Hinweis. Das hilft dir ohne Abzug.</p>
          )}
        </section>
      </section>
    </main>
  );
}
