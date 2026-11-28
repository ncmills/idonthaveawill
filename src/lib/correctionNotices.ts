/**
 * IDHAW-WRONG-LAW-P0 (CONTROL ruling, 2026-11-28): states where a context-free review against the
 * official statute text found this page states the law wrongly (REVIEW-1325/idhaw56.md section 2).
 * A notice sits at the top of each listed state page until its correction lands. Additive only:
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
  MO: {
    topic: "who may make a will and who may be a witness",
    sources: [
      { label: "Mo. Rev. Stat. § 474.310", url: "https://revisor.mo.gov/main/OneSection.aspx?section=474.310" },
      { label: "Mo. Rev. Stat. § 474.320", url: "https://revisor.mo.gov/main/OneSection.aspx?section=474.320" },
    ],
  },
  PA: {
    topic: "who may make a will",
    sources: [{ label: "20 Pa.C.S. § 2501", url: "https://www.legis.state.pa.us/WU01/LI/LI/CT/HTM/20/00.025.001.000..HTM" }],
  },
  HI: {
    topic: "who may make a will",
    sources: [{ label: "HRS § 560:2-501", url: "https://data.capitol.hawaii.gov/hrscurrent/Vol12_Ch0501-0588/HRS0560/HRS_0560-0002-0501.htm" }],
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
    topic: "which sections cover oral wills and revocation",
    sources: [
      { label: "R.I. Gen. Laws § 33-5-6 (military service and mariners)", url: "https://webserver.rilegislature.gov/Statutes/TITLE33/33-5/33-5-6.htm" },
      { label: "R.I. Gen. Laws § 33-5-10 (revocation)", url: "https://webserver.rilegislature.gov/Statutes/TITLE33/33-5/33-5-10.htm" },
    ],
  },
  NE: {
    topic: "the rules for handwritten (holographic) wills",
    sources: [{ label: "Neb. Rev. Stat. § 30-2328", url: "https://nebraskalegislature.gov/laws/statutes.php?statute=30-2328" }],
  },
  MA: {
    topic: "when witnesses must sign",
    sources: [{ label: "M.G.L. c. 190B § 2-502", url: "https://malegislature.gov/Laws/GeneralLaws/PartII/TitleII/Chapter190B/Section2-502" }],
  },
  DC: {
    topic: "how a will can be revoked",
    sources: [{ label: "D.C. Code § 18-109", url: "https://code.dccouncil.gov/us/dc/council/code/sections/18-109" }],
  },
};

export function getCorrectionNotice(abbreviation: string): CorrectionNotice | undefined {
  return CORRECTION_NOTICES[abbreviation];
}
