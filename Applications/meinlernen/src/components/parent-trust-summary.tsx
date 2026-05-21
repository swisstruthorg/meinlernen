type ParentTrustSummaryProps = {
  practicedTopic: string | null;
  trustFacts: readonly string[];
};

export function ParentTrustSummary({ practicedTopic, trustFacts }: ParentTrustSummaryProps) {
  return (
    <section className="parentTrustCard" aria-labelledby="parent-trust-title">
      <p className="eyebrow">Für Eltern</p>
      <h1 className="title" id="parent-trust-title">
        Was heute geübt wurde
      </h1>
      <div className="parentTrustSummary">
        <p className="copy">
          {practicedTopic
            ? `Heute geübt: ${practicedTopic}.`
            : "Heute wurde noch keine Mission abgeschlossen."}
        </p>
      </div>
      <ul className="parentTrustFacts" aria-label="Trust Facts">
        {trustFacts.map((fact) => (
          <li className="factItem" key={fact}>
            <p className="label">{fact}</p>
          </li>
        ))}
      </ul>
      <a className="secondaryButton" href="/child">
        Zurück zum Kinderbereich
      </a>
    </section>
  );
}
