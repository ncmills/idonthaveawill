import type { WillAnswers } from "./types";

/**
 * The backup names the will prints, for the review list. Same conditions as
 * willGenerator.ts: the residuary backup prints for a single residuary
 * beneficiary, or for a split whose rule is "specific_person"; a gift backup
 * prints when its disposition is "specific_person" and a name is given.
 * Anything the will does not print is null.
 */
export function reviewBackups(answers: WillAnswers): { residuary: string | null; gifts: (string | null)[] } {
  const alt = answers.residuaryAlternate?.name;
  let residuary: string | null = null;
  if (alt && answers.residuaryType === "single" && answers.residuaryBeneficiaries[0]) {
    residuary = alt;
  } else if (alt && answers.residuaryType === "split" && answers.residuaryAlternateRule === "specific_person") {
    residuary = alt;
  }

  const gifts = answers.specificBequests.map((b) =>
    b.alternateDisposition === "specific_person" && b.alternatePerson?.name ? b.alternatePerson.name : null,
  );

  return { residuary, gifts };
}
