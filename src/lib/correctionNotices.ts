/**
 * IDHAW-WRONG-LAW-P0 (CONTROL ruling, 2026-11-28): states where a context-free review against the
 * official statute text found this page states the law wrongly (REVIEW-1325/idhaw56.md section 2).
 * A notice sits at the top of each listed state page until its correction lands. Corrected and
 * independently audited on 2026-11-28 (PR 61, now the general notice): MO HI MI MN NC NH TX VA DC SD KS SC AK NV OK CT IL FL MT NY; PR 63: UT; 2026-12-23: VT KY (checked word for word against the statute sections the notice linked, plus 14 V.S.A. 1, 11, 108 and KRS 394.020, .030, .080, .225, .700 to .715). Additive only:
 * nothing on the page is removed by this file. Remove a state from this list in the same PR that
 * lands its correction, never before.
 */
export interface CorrectionNotice {
  /** What on the page is being corrected, in plain words. */
  topic: string;
  /** Official statute pages to check before relying on the page (verified 200 on 2026-11-28). */
  sources: { label: string; url: string }[];
}

export const CORRECTION_NOTICES: Record<string, CorrectionNotice> = {};

/**
 * Every other state: the review found errors in most states it checked (43 states confirmed by 2026-11-28; WV and parts of GA MS AR not yet verified against the official text), so
 * until a state's full check and correction land, its pages carry this general notice. topic null
 * = general; the page's own statute citations link the official text.
 */
export const GENERAL_NOTICE: CorrectionNotice = { topic: "", sources: [] };

export function getCorrectionNotice(abbreviation: string): CorrectionNotice | undefined {
  return CORRECTION_NOTICES[abbreviation];
}

/** The notice to show on a state page: the state's specific one, else the general one. */
export function noticeFor(abbreviation: string): CorrectionNotice {
  return CORRECTION_NOTICES[abbreviation] ?? GENERAL_NOTICE;
}

/** The notice's sentence before the links. */
export function noticeSentence(n: CorrectionNotice, stateName: string): string {
  return n.topic
    ? `Part of what it says about ${n.topic} in ${stateName} may be wrong. Check the official statute before relying on it:`
    : `We are checking every state page against the official statutes. Check your state's official statute before relying on this page.`;
}

/** The bold lead: a listed state is being corrected; any other state is being checked. */
export function noticeLead(n: CorrectionNotice): string {
  return n.topic ? "We are correcting this page." : "We are checking this page.";
}
