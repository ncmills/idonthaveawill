import type { StateRequirements } from "./types";

/**
 * The presence wording of the attestation clause, derived from the state's
 * cited `witness_requirements.presence_rules` text (the statute summary in
 * data/states). Three shapes exist in the data:
 *  - mutual: witnesses sign in the presence of each other (FL, NM, VT)
 *  - testator: witnesses sign in the testator's presence
 *  - acknowledgment: witness need only have witnessed the signing OR the
 *    testator's acknowledgment of the signature/will (UPC-style states);
 *    those statutes do not require signing in the testator's presence, so the
 *    clause must not recite that they did.
 */
export type PresenceMode = "mutual" | "testator" | "acknowledgment";

export function presenceMode(presenceRules: string): PresenceMode {
  const p = presenceRules.toLowerCase();
  if (p.includes("of each other")) return "mutual";
  if (/(witnesses?|attest\w*|subscri\w*|sign)[^.]*\b(in|within) the (presence of the testator|testator'?s presence)/.test(p)
    || /in the testator'?s presence|in the presence of the testator/.test(p)) {
    return "testator";
  }
  return "acknowledgment";
}

export function attestationPresencePhrase(stateReqs: StateRequirements): string {
  const mode = presenceMode(stateReqs.witness_requirements.presence_rules);
  if (mode === "mutual") return " and in the presence of each other";
  return "";
}

/** The clause fragment between "at the Testator's request" and "have subscribed". */
export function attestationWitnessClause(stateReqs: StateRequirements): string {
  const mode = presenceMode(stateReqs.witness_requirements.presence_rules);
  if (mode === "acknowledgment") {
    return " and after witnessing the Testator's signing or the Testator's acknowledgment of the signature or of the will";
  }
  return ` and in the Testator's presence${attestationPresencePhrase(stateReqs)}`;
}
