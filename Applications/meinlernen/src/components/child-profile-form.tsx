"use client";

import type { createChildProfile } from "@/src/features/profiles/actions";

type ChildProfileFormProps = {
  action: (formData: FormData) => ReturnType<typeof createChildProfile>;
};

export function ChildProfileForm({ action }: ChildProfileFormProps) {
  return (
    <form className="formGrid" action={action}>
      <div className="field">
        <label className="label" htmlFor="nickname">
          Spitzname
        </label>
        <input className="input" id="nickname" name="nickname" type="text" autoComplete="off" required />
      </div>

      <div className="field">
        <label className="label" htmlFor="grade">
          Klassenstufe
        </label>
        <select className="select" id="grade" name="grade" defaultValue="" required>
          <option value="" disabled>
            Bitte wählen
          </option>
          <option value="3">3. Klasse</option>
          <option value="4">4. Klasse</option>
          <option value="5">5. Klasse</option>
          <option value="6">6. Klasse</option>
        </select>
      </div>

      <div className="field">
        <label className="label" htmlFor="interests">
          Interessen
        </label>
        <textarea
          className="textarea"
          id="interests"
          name="interests"
          placeholder="Zum Beispiel Tiere, Fussball oder Weltraum"
          required
        />
      </div>

      <p className="helper">Die Interessen werden in Phase 1 bewusst von Eltern eingetragen.</p>

      <button className="primaryButton" type="submit">
        Weiter zum Kinderbereich
      </button>
    </form>
  );
}
