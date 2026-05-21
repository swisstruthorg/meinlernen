import { ParentTrustSummary } from "@/src/components/parent-trust-summary";
import { buildParentTrustSummary } from "@/src/features/progress/summary";

export default async function ParentPage() {
  const trustSummary = await buildParentTrustSummary();

  return (
    <main className="shell childShell">
      <ParentTrustSummary
        practicedTopic={trustSummary.practicedTopic}
        trustFacts={trustSummary.trustFacts}
      />
    </main>
  );
}
