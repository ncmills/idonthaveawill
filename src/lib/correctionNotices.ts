/**
 * IDHAW-WRONG-LAW-P0 (CONTROL ruling, 2026-11-28): states where a context-free review against the
 * official statute text found this page states the law wrongly (REVIEW-1325/idhaw56.md section 2).
 * A notice sits at the top of each listed state page until its correction lands. Corrected and
 * independently audited on 2026-11-28 (PR 61, now the general notice): MO HI MI MN NC NH TX VA DC SD KS SC AK NV OK CT IL FL MT. Additive only:
 * nothing on the page is removed by this file. Remove a state from this list in the same PR that
 * lands its correction, never before.
 */
export interface CorrectionNotice {
  /** What on the page is being corrected, in plain words. */
  topic: string;
  /** Official statute pages to check before relying on the page (verified 200 on 2026-11-28). */
  sources: { label: string; url: string }[];
}

export const CORRECTION_NOTICES: Record<string, CorrectionNotice> = {
  PA: {
    topic: "who may make a will",
    sources: [{ label: "20 Pa.C.S. § 2501", url: "https://www.legis.state.pa.us/WU01/LI/LI/CT/HTM/20/00.025.001.000..HTM" }],
  },
  UT: {
    topic: "who may make a will",
    sources: [{ label: "Utah Code § 75-2-501", url: "https://le.utah.gov/xcode/Title75/Chapter2/C75-2-S501_2025050720250507.html" }],
  },
  ME: {
    topic: "which sections cover self-proved wills and revocation",
    sources: [
      { label: "18-C M.R.S. § 2-503 (self-proved will)", url: "https://legislature.maine.gov/statutes/18-C/title18-Csec2-503.html" },
      { label: "18-C M.R.S. § 2-506 (revocation)", url: "https://legislature.maine.gov/statutes/18-C/title18-Csec2-506.html" },
    ],
  },
  VT: {
    topic: "self-proved wills and gifts to a witness",
    sources: [
      { label: "14 V.S.A. § 5", url: "https://legislature.vermont.gov/statutes/section/14/001/00005" },
      { label: "14 V.S.A. § 10", url: "https://legislature.vermont.gov/statutes/section/14/001/00010" },
    ],
  },
  RI: {
    topic: "gifts to a witness (they are void), which sections cover oral wills and revocation, self-proving and the spouse's share",
    sources: [
      { label: "R.I. Gen. Laws § 33-5-6 (military service and mariners)", url: "https://webserver.rilegislature.gov/Statutes/TITLE33/33-5/33-5-6.htm" },
      { label: "R.I. Gen. Laws § 33-5-10 (revocation)", url: "https://webserver.rilegislature.gov/Statutes/TITLE33/33-5/33-5-10.htm" },
      { label: "R.I. Gen. Laws § 33-6-1 (gifts to a witness)", url: "https://webserver.rilegislature.gov/Statutes/TITLE33/33-6/33-6-1.htm" },
    ],
  },
  NE: {
    topic: "the rules for handwritten (holographic) wills",
    sources: [{ label: "Neb. Rev. Stat. § 30-2328", url: "https://nebraskalegislature.gov/laws/statutes.php?statute=30-2328" }],
  },
  MA: {
    topic: "when witnesses must sign, gifts to a witness and the spouse's share",
    sources: [{ label: "M.G.L. c. 190B § 2-502", url: "https://malegislature.gov/Laws/GeneralLaws/PartII/TitleII/Chapter190B/Section2-502" },
      { label: "M.G.L. c. 191 § 15", url: "https://malegislature.gov/Laws/GeneralLaws/PartII/TitleII/Chapter191/Section15" }],
  },
  IA: {
    topic: "minors, witnesses, gifts to a witness, revocation and the spouse's share",
    sources: [
      { label: "Iowa Code § 633.281", url: "https://www.legis.iowa.gov/docs/code/633.281.pdf" },
      { label: "Iowa Code § 633.238", url: "https://www.legis.iowa.gov/docs/code/633.238.pdf" },
    ],
  },
  OH: {
    topic: "gifts to a witness, oral wills, the spouse's share, revocation and self-proving",
    sources: [
      { label: "ORC 2107.15", url: "https://codes.ohio.gov/ohio-revised-code/section-2107.15" },
      { label: "ORC 2106.01", url: "https://codes.ohio.gov/ohio-revised-code/section-2106.01" },
      { label: "ORC 2107.33", url: "https://codes.ohio.gov/ohio-revised-code/section-2107.33" },
    ],
  },
  WA: {
    topic: "gifts to a witness and oral wills",
    sources: [
      { label: "RCW 11.12.160", url: "https://app.leg.wa.gov/RCW/default.aspx?cite=11.12.160" },
      { label: "RCW 11.12.025", url: "https://app.leg.wa.gov/RCW/default.aspx?cite=11.12.025" },
    ],
  },
  IN: {
    topic: "self-proved wills, gifts to a witness and minors in military service",
    sources: [
      { label: "Ind. Code title 29 (see 29-1-5)", url: "https://iga.in.gov/ic/2026/Title_29.html" },
    ],
  },
  DE: {
    topic: "the spouse's elective share",
    sources: [
      { label: "12 Del. C. chapter 9", url: "https://delcode.delaware.gov/title12/c009/index.html" },
    ],
  },
  MD: {
    topic: "electronic wills and handwritten wills",
    sources: [
      { label: "Md. Est. & Trusts § 4-102", url: "https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=get&section=4-102&enactments=false" },
      { label: "Md. Est. & Trusts § 4-103", url: "https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=get&section=4-103&enactments=false" },
    ],
  },
  NY: {
    topic: "self-proved wills, the electronic-wills date and oral wills",
    sources: [
      { label: "SCPA § 1406", url: "https://www.nysenate.gov/legislation/laws/SCP/1406" },
      { label: "EPTL § 3-2.1", url: "https://www.nysenate.gov/legislation/laws/EPT/3-2.1" },
    ],
  },
  KY: {
    topic: "witnesses, gifts to a witness, electronic wills and handwritten wills",
    sources: [
      { label: "KRS 394.040", url: "https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=36237" },
      { label: "KRS 394.210", url: "https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=36260" },
    ],
  },
  ND: {
    topic: "the spouse's elective share and notarized wills",
    sources: [
      { label: "N.D.C.C. chapter 30.1-05", url: "https://ndlegis.gov/cencode/t30-1c05.pdf" },
      { label: "N.D.C.C. chapter 30.1-08", url: "https://ndlegis.gov/cencode/t30-1c08.pdf" },
    ],
  },
};

/**
 * Every other state: the review found errors in most states it checked (35 states confirmed by 2026-11-28; GA NJ LA OR NM WY MS not yet checked), so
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
