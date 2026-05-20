import {
  deterministicTemplateSeedSchema,
  type DeterministicTemplateSeed,
} from "@/src/features/templates/schema";

const fractionsTemplateSlice = [
  {
    slug: "identify-half-quarter-from-equal-parts",
    skillSlug: "fractions-basics-half-quarter",
    promptTitle: "Erkenne Halbe und Viertel",
    parameters: {
      allowedDenominators: [2, 4],
      maxVisualPartitions: 4,
    },
    solutionLogic: {
      type: "equal_parts_visual_count",
      strategy: "Count equal parts in one whole and compare selected parts with denominator metadata.",
    },
    acceptedAnswerFormat: "fraction_pair",
    hints: [
      "Zähle zuerst, ob alle gleich grosse Teile sind.",
      "Der Nenner sagt dir, in wie viele gleich grosse Teile das Ganze geteilt ist.",
    ],
    validation: {
      requiresWholePartition: true,
      acceptedNumeratorsByDenominator: {
        "2": [1],
        "4": [1, 2, 3],
      },
    },
  },
] satisfies DeterministicTemplateSeed[];

export const reviewedFractionsTemplateSeeds = fractionsTemplateSlice.map((template) =>
  deterministicTemplateSeedSchema.parse(template),
);
