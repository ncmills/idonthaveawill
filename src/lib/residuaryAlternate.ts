import type { WillAnswers } from "./types";

type Rule = NonNullable<WillAnswers["residuaryAlternateRule"]>;
export interface AlternateOption { value: Rule | ""; label: string }

/**
 * Residuary-alternate choices offered on the split-residuary step.
 * Louisiana: the LA generator writes only a named alternate; the repo has no
 * cited Louisiana lapse/accretion data, so "split among others" and "their
 * children" are not offered there (SN idhaw55 OPEN-LA). The Civil Code decides.
 */
export function residuaryAlternateOptions(state: string): AlternateOption[] {
  if (state === "LA") {
    return [
      { value: "", label: "Let Louisiana's Civil Code decide (no choice is written into a Louisiana will)" },
      { value: "specific_person", label: "Name someone specific" },
    ];
  }
  return [
    { value: "split_among_others", label: "Split their share among the others" },
    { value: "their_children", label: "Their share goes to their children" },
    { value: "specific_person", label: "Name someone specific" },
  ];
}

/** The rule stored when the user picks a split residuary. */
export function defaultResiduaryAlternateRule(state: string): WillAnswers["residuaryAlternateRule"] {
  return state === "LA" ? undefined : "split_among_others";
}

/** ", my <relationship>" or "" when the relationship is blank. */
export function relationshipPhrase(relationship: string | undefined): string {
  const r = (relationship ?? "").trim();
  return r ? `, my ${r}` : "";
}

/** relationshipPhrase for the middle of a sentence: closes its comma too. */
export function relationshipAside(relationship: string | undefined): string {
  const phrase = relationshipPhrase(relationship);
  return phrase ? `${phrase},` : "";
}

/** The Louisiana forms: ", <relationship> of the Testator", or "" when blank. */
export function ofTestator(relationship: string | undefined): string {
  const r = (relationship ?? "").trim();
  return r ? `, ${r} of the Testator` : "";
}

export function ofTestatorAside(relationship: string | undefined): string {
  const phrase = ofTestator(relationship);
  return phrase ? `${phrase},` : "";
}
