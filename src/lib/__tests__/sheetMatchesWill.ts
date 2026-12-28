/**
 * Does the signing sheet promise what the finished will contains, and the reverse?
 * Works on plain text, so the same rules run on generateWill() output (unit test)
 * and on the text read off the rendered /review page (docs/WILLPA1/walk.ts).
 */
export interface SheetStep {
  title: string;
  /** requirement + how-to */
  text: string;
}

export function sheetMismatches(willText: string, steps: SheetStep[]): string[] {
  const out: string[] = [];
  const sheet = steps.map((s) => `${s.title}\n${s.text}`).join("\n");
  const both = (label: string, promised: boolean, printed: boolean) => {
    if (promised && !printed) out.push(`sheet promises ${label}; the will has none`);
    if (printed && !promised) out.push(`will has ${label}; the sheet never mentions it`);
  };

  both(
    "a self-proving affidavit",
    /includes a self-proving affidavit|self-proving affidavit section/i.test(sheet),
    /SELF-PROVING AFFIDAVIT/.test(willText),
  );

  // Witness signature lines of the will itself (the affidavit repeats them).
  const lines = (willText.split("SELF-PROVING AFFIDAVIT")[0].match(/Witness \d+ Signature/g) ?? []).length;
  both(
    "witness signature lines",
    /have your witnesses sign|witness signature lines|sign the will themselves/i.test(sheet),
    lines > 0,
  );
  const asked = sheet.match(/Find (\d+)(?: qualified)? witnesses/);
  if (lines > 0 && asked && Number(asked[1]) !== lines) out.push(`sheet asks for ${asked[1]} witnesses; the will has ${lines} lines`);

  const notaryLine = /_{5,}\s*\n\s*Notary Public/.test(willText);
  both(
    "a notary",
    steps.some((s) => /notar/i.test(s.title) && !/no notary/i.test(s.title)),
    notaryLine,
  );

  // The will's own words.
  if (/duly sworn|undersigned authority/.test(willText) && !notaryLine) {
    out.push("will says it is sworn to an authority; no officer has a line to sign");
  }
  return out;
}
