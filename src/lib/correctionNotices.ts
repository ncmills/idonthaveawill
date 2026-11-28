// CONTROL IDHAW-WRONG-LAW-P0 (2026-11-28): states where a context-free review
// checked our state row against the official statute text and found it wrong
// (REVIEW-1325/idhaw56.md section 2). Each state page shows a notice at the top
// until its correction lands. Every url below was fetched on 2026-11-28 and
// shows the named section on the official legislature or council site.
// Remove a state only in the PR that corrects its row.

export interface CorrectionSource {
  /** What on the page is being corrected, in plain words. */
  topic: string;
  citation: string;
  url: string;
}

export const CORRECTION_NOTICES: Record<string, CorrectionSource[]> = {
  MO: [
    { topic: "Who may make a will (minors)", citation: "Mo. Rev. Stat. § 474.310", url: "https://revisor.mo.gov/main/OneSection.aspx?section=474.310" },
    { topic: "Witness requirements", citation: "Mo. Rev. Stat. § 474.320", url: "https://revisor.mo.gov/main/OneSection.aspx?section=474.320" },
  ],
  PA: [
    { topic: "Who may make a will (minors)", citation: "20 Pa.C.S. § 2501", url: "https://www.legis.state.pa.us/WU01/LI/LI/CT/HTM/20/00.025.001.000..HTM" },
  ],
  HI: [
    { topic: "Who may make a will (minors)", citation: "HRS § 560:2-501", url: "https://data.capitol.hawaii.gov/hrscurrent/Vol12_Ch0501-0588/HRS0560/HRS_0560-0002-0501.htm" },
  ],
  UT: [
    { topic: "Who may make a will (minors)", citation: "Utah Code § 75-2-501", url: "https://le.utah.gov/xcode/Title75/Chapter2/C75-2-S501_2025050720250507.html" },
  ],
  ME: [
    { topic: "Self-proved wills", citation: "18-C M.R.S. § 2-503", url: "https://legislature.maine.gov/statutes/18-C/title18-Csec2-503.html" },
    { topic: "Who may witness a will", citation: "18-C M.R.S. § 2-504", url: "https://legislature.maine.gov/statutes/18-C/title18-Csec2-504.html" },
    { topic: "Revoking a will", citation: "18-C M.R.S. § 2-506", url: "https://legislature.maine.gov/statutes/18-C/title18-Csec2-506.html" },
  ],
  VT: [
    { topic: "Signing and self-proving a will", citation: "14 V.S.A. § 5", url: "https://legislature.vermont.gov/statutes/section/14/001/00005" },
    { topic: "Self-proved wills", citation: "14 V.S.A. § 108", url: "https://legislature.vermont.gov/statutes/section/14/003/00108" },
    { topic: "Gifts to a witness", citation: "14 V.S.A. § 10", url: "https://legislature.vermont.gov/statutes/section/14/001/00010" },
  ],
  RI: [
    { topic: "Oral wills (military and mariners)", citation: "R.I. Gen. Laws § 33-5-6", url: "https://webserver.rilegislature.gov/Statutes/TITLE33/33-5/33-5-6.htm" },
    { topic: "Revoking a will", citation: "R.I. Gen. Laws § 33-5-10", url: "https://webserver.rilegislature.gov/Statutes/TITLE33/33-5/33-5-10.htm" },
  ],
  NE: [
    { topic: "Handwritten (holographic) wills", citation: "Neb. Rev. Stat. § 30-2328", url: "https://nebraskalegislature.gov/laws/statutes.php?statute=30-2328" },
  ],
  MA: [
    { topic: "Witness signing", citation: "M.G.L. c. 190B § 2-502", url: "https://malegislature.gov/Laws/GeneralLaws/PartII/TitleII/Chapter190B/Section2-502" },
  ],
  DC: [
    { topic: "Revoking a will", citation: "D.C. Code § 18-109", url: "https://code.dccouncil.gov/us/dc/council/code/sections/18-109" },
  ],
};

export function getCorrectionNotice(abbreviation: string): CorrectionSource[] | null {
  return CORRECTION_NOTICES[abbreviation] ?? null;
}
