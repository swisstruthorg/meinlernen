import { ChildProfileForm } from "@/src/components/child-profile-form";
import { createChildProfile } from "@/src/features/profiles/actions";

export default function SetupPage() {
  return (
    <main className="shell">
      <section className="panel stack">
        <p className="eyebrow">Eltern-Setup</p>
        <h1 className="title">Lernprofil vorbereiten</h1>
        <p className="copy">
          Gib nur Spitzname, Klassenstufe und Interessen ein. Danach übernimmt dein Kind direkt.
        </p>
        <ChildProfileForm action={createChildProfile} />
      </section>
    </main>
  );
}
