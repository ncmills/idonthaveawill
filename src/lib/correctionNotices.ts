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
  DC: {
    topic: "how a will can be revoked",
    sources: [{ label: "D.C. Code § 18-109", url: "https://code.dccouncil.gov/us/dc/council/code/sections/18-109" }],
  },
  MI: {
    topic: "handwritten wills (Michigan requires a date), the spouse's elective share and self-proved wills",
    sources: [
      { label: "MCL 700.2502", url: "https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-700-2502" },
      { label: "MCL 700.2202", url: "https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-700-2202" },
    ],
  },
  MN: {
    topic: "self-proved wills and notarization",
    sources: [
      { label: "Minn. Stat. § 524.2-504", url: "https://www.revisor.mn.gov/statutes/cite/524.2-504" },
    ],
  },
  IA: {
    topic: "minors, witnesses, gifts to a witness, revocation and the spouse's share",
    sources: [
      { label: "Iowa Code § 633.281", url: "https://www.legis.iowa.gov/docs/code/633.281.pdf" },
      { label: "Iowa Code § 633.238", url: "https://www.legis.iowa.gov/docs/code/633.238.pdf" },
    ],
  },
  NC: {
    topic: "gifts to a witness and handwritten wills",
    sources: [
      { label: "N.C.G.S. § 31-10", url: "https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_31/GS_31-10.html" },
      { label: "N.C.G.S. § 31-3.4", url: "https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_31/GS_31-3.4.html" },
    ],
  },
  NH: {
    topic: "oral wills and remote witnessing",
    sources: [
      { label: "RSA 551:15", url: "https://gc.nh.gov/rsa/html/LVI/551/551-15.htm" },
      { label: "RSA 551:16", url: "https://gc.nh.gov/rsa/html/LVI/551/551-16.htm" },
    ],
  },
  TX: {
    topic: "gifts to a witness, self-proving and revocation",
    sources: [
      { label: "Tex. Est. Code ch. 254", url: "https://tcss.legis.texas.gov/resources/ES/htm/ES.254.htm" },
      { label: "Tex. Est. Code ch. 253", url: "https://tcss.legis.texas.gov/resources/ES/htm/ES.253.htm" },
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
  VA: {
    topic: "which sections cover witnesses and self-proving, and the spouse's elective share",
    sources: [
      { label: "Va. Code § 64.2-405", url: "https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-405/" },
      { label: "Va. Code § 64.2-452", url: "https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-452/" },
      { label: "Va. Code § 64.2-308.3", url: "https://law.lis.virginia.gov/vacode/title64.2/chapter3/section64.2-308.3/" },
    ],
  },
  WA: {
    topic: "gifts to a witness and oral wills",
    sources: [
      { label: "RCW 11.12.160", url: "https://app.leg.wa.gov/RCW/default.aspx?cite=11.12.160" },
      { label: "RCW 11.12.025", url: "https://app.leg.wa.gov/RCW/default.aspx?cite=11.12.025" },
    ],
  },
  NV: {
    topic: "electronic wills, self-proving and gifts to a witness",
    sources: [
      { label: "NRS chapter 133", url: "https://www.leg.state.nv.us/nrs/nrs-133.html" },
    ],
  },
  IN: {
    topic: "self-proved wills, gifts to a witness and minors in military service",
    sources: [
      { label: "Ind. Code title 29 (see 29-1-5)", url: "https://iga.in.gov/ic/2026/Title_29.html" },
    ],
  },
  SD: {
    topic: "self-proved wills and when witnesses must sign",
    sources: [
      { label: "SDCL 29A-2-502", url: "https://sdlegislature.gov/Statutes/29A-2-502" },
      { label: "SDCL 29A-2-504", url: "https://sdlegislature.gov/Statutes/29A-2-504" },
    ],
  },
  KS: {
    topic: "the spouse's elective share and oral wills",
    sources: [
      { label: "K.S.A. 59-6a202", url: "https://www.ksrevisor.gov/statutes/chapters/ch59/059_006a_0202.html" },
      { label: "K.S.A. 59-608", url: "https://www.ksrevisor.gov/statutes/chapters/ch59/059_006_0008.html" },
    ],
  },
  SC: {
    topic: "minors, which sections apply, self-proving and when witnesses sign",
    sources: [
      { label: "S.C. Code title 62, chapter 2", url: "https://www.scstatehouse.gov/code/t62c002.php" },
    ],
  },
  AK: {
    topic: "how a will can be revoked",
    sources: [
      { label: "AS 13.12.505-13.12.507", url: "https://www.akleg.gov/basis/statutes.asp?media=print&secStart=13.12.505&secEnd=13.12.507" },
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
  OK: {
    topic: "self-proved wills and oral wills",
    sources: [
      { label: "84 O.S. § 55", url: "https://www.oscn.net/applications/oscn/DeliverDocument.asp?CiteID=72959" },
      { label: "84 O.S. § 46", url: "https://www.oscn.net/applications/oscn/DeliverDocument.asp?CiteID=72954" },
    ],
  },
  NY: {
    topic: "self-proved wills, the electronic-wills date and oral wills",
    sources: [
      { label: "SCPA § 1406", url: "https://www.nysenate.gov/legislation/laws/SCP/1406" },
      { label: "EPTL § 3-2.1", url: "https://www.nysenate.gov/legislation/laws/EPT/3-2.1" },
    ],
  },
  CT: {
    topic: "the spouse's share and gifts to a witness",
    sources: [
      { label: "Conn. Gen. Stat. chapter 802a", url: "https://www.cga.ct.gov/2025/pub/chap_802a.htm" },
      { label: "Conn. Gen. Stat. chapter 802b", url: "https://www.cga.ct.gov/2025/pub/chap_802b.htm" },
    ],
  },
  IL: {
    topic: "self-proved wills, electronic wills and gifts to a witness",
    sources: [
      { label: "755 ILCS 5/4-6", url: "https://ilga.gov/Documents/legislation/ilcs/documents/075500050K4-6.htm" },
      { label: "755 ILCS 5/6-4", url: "https://ilga.gov/Documents/legislation/ilcs/documents/075500050K6-4.htm" },
    ],
  },
  FL: {
    topic: "electronic wills and revocation",
    sources: [
      { label: "Fla. Stat. § 732.506", url: "https://www.flsenate.gov/Laws/Statutes/2026/732.506" },
      { label: "Fla. Stat. § 732.522", url: "https://www.flsenate.gov/Laws/Statutes/2026/732.522" },
    ],
  },
  KY: {
    topic: "witnesses, gifts to a witness, electronic wills and handwritten wills",
    sources: [
      { label: "KRS 394.040", url: "https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=36237" },
      { label: "KRS 394.210", url: "https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=36260" },
    ],
  },
  MT: {
    topic: "the spouse's elective share and minors",
    sources: [
      { label: "MCA 72-2-232", url: "https://leg.mt.gov/bills/mca/title_0720/chapter_0020/part_0020/section_0320/0720-0020-0020-0320.html" },
      { label: "MCA 72-2-521", url: "https://leg.mt.gov/bills/mca/title_0720/chapter_0020/part_0050/section_0210/0720-0020-0050-0210.html" },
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
