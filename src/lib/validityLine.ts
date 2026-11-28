import type { StateSlim } from "./stateDataClient";

/**
 * The headline "when is this will valid" line on /review.
 *
 * Derived only from the state's data (data/states/all_states.json ->
 * all_states_slim.json), never hand-written per state:
 * - notarization.required (LA notarial testament, La. C.C. art. 1576):
 *   "a notary and N witnesses".
 * - notarization.alternative_to_witnesses (CO, CRS 15-11-502(1)(c)):
 *   "N witnesses, or ... before a notary".
 * - witness_requirements.count of 0 (PA): no witness wording.
 */
export function validityLine(
  s: Pick<StateSlim, "witnessCount" | "notaryRequired"> &
    Partial<Pick<StateSlim, "notaryAlternativeToWitnesses">>,
): string {
  const n = s.witnessCount;
  const w = n > 0 ? `${n} witness${n !== 1 ? "es" : ""}` : "";
  if (s.notaryRequired) {
    return w
      ? `It becomes valid only after you sign it before a notary and ${w}. Steps are below.`
      : "It becomes valid only after you sign it before a notary. Steps are below.";
  }
  if (!w) return "It becomes valid only after you sign it. Steps are below.";
  if (s.notaryAlternativeToWitnesses) {
    return `It becomes valid only after you sign it with ${w}, or acknowledge it before a notary instead. Steps are below.`;
  }
  return `It becomes valid only after you sign it with ${w}. Steps are below.`;
}
