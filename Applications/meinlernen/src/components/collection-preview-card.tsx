import type { ChildLearningSummary } from "@/src/features/mission-loop/schema";

type CollectionPreviewCardProps = {
  learningSummary: (ChildLearningSummary & { trustFacts?: readonly string[] }) | null;
};

export function CollectionPreviewCard({ learningSummary }: CollectionPreviewCardProps) {
  const collectionPreview = learningSummary?.collectionPreview ?? [];
  const totalCollectiblesEarned = learningSummary?.totalCollectiblesEarned ?? 0;

  return (
    <section className="collectionCard" aria-labelledby="collection-title">
      <p className="eyebrow">Sammlung</p>
      <h2 className="missionTitle" id="collection-title">
        Sammelkarten-Regal
      </h2>
      <p className="copy">
        {totalCollectiblesEarned > 0
          ? `${totalCollectiblesEarned} Sammelkarte${totalCollectiblesEarned === 1 ? "" : "n"} freigeschaltet.`
          : "Noch keine Sammelkarte freigeschaltet. Die nächste Mission kann eine neue Karte bringen."}
      </p>
      {collectionPreview.length > 0 ? (
        <ul className="collectionList" aria-label="Freigeschaltete Sammelkarten Vorschau">
          {collectionPreview.map((item) => (
            <li className="collectionItem" key={item.unlockId}>
              <p className="eyebrow">Sammelkarte</p>
              <h3 className="missionTitle">{item.label}</h3>
              <p className="copy">{item.description}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
