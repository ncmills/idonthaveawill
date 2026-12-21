import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { Packer } from "docx";
import { generateWill } from "../willGenerator";
import { EMPTY_ANSWERS } from "../types";
import type { GeneratedWill, WillAnswers } from "../types";
import { buildWordDocument } from "../downloadWord";
import { buildPdfDocument, sanitizeForWinAnsi } from "../downloadPdf";

// The Word and PDF downloads must open as real files AND carry the same will text the
// review page shows (WillPreview renders exactly these fields, in this order).

function answers(over: Partial<WillAnswers> = {}): WillAnswers {
  return {
    ...EMPTY_ANSWERS,
    state: "TX",
    fullName: { first: "José", middle: "", last: "O’Brien" },
    city: "Austin",
    county: "Travis",
    dateOfBirth: "1980-01-01",
    maritalStatus: "single",
    executor: { name: "Exec Person", relationship: "friend", cityState: "Austin, TX" },
    residuaryType: "split",
    residuaryBeneficiaries: [
      { name: "Alice A", relationship: "sister", percentage: 50 },
      { name: "Bob B", relationship: "brother", percentage: 50 },
    ],
    ...over,
  };
}

/** Every string the page shows for a will, in page order. */
function pageParts(w: GeneratedWill): string[] {
  return [
    w.title,
    w.preamble,
    ...w.articles.flatMap((a) => [a.heading, a.content]),
    w.testimonium,
    w.signatureBlock,
    w.witnessBlock,
    w.selfProvingAffidavit ?? "",
    w.notarialAttestation ?? "",
  ].filter((s) => s.trim() !== "");
}

const squash = (s: string) => s.replace(/\s+/g, "").toLowerCase();

async function wordText(w: GeneratedWill): Promise<string> {
  const buf = await Packer.toBuffer(buildWordDocument(w));
  assert.equal(buf.subarray(0, 2).toString("latin1"), "PK", "docx must be a zip container");
  const zip = await JSZip.loadAsync(buf);
  const xml = await zip.file("word/document.xml")?.async("string");
  assert.ok(xml && xml.includes("<w:body"), "docx must contain word/document.xml with a body");
  return [...xml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)]
    .map((m) =>
      m[1]
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, "&"),
    )
    .join("\n");
}

function pdfText(w: GeneratedWill): string {
  const bytes = Buffer.from(buildPdfDocument(w).output("arraybuffer"));
  const raw = bytes.toString("latin1");
  assert.ok(raw.startsWith("%PDF-"), "pdf must start with %PDF-");
  assert.ok(raw.trimEnd().endsWith("%%EOF"), "pdf must end with %%EOF");
  assert.match(raw, /\/Type\s*\/Page\b/, "pdf must contain at least one page");
  return [...raw.matchAll(/\(((?:\\[\s\S]|[^\\)])*)\)\s*Tj/g)]
    .map((m) =>
      m[1].replace(/\\([0-7]{1,3}|[\s\S])/g, (_x, c: string) =>
        /^[0-7]+$/.test(c) ? String.fromCharCode(parseInt(c, 8)) : c,
      ),
    )
    .join("\n");
}

test("Word download opens and contains every part of the will the page shows", async () => {
  const will = generateWill(answers());
  const got = squash(await wordText(will));
  for (const part of pageParts(will)) {
    assert.ok(got.includes(squash(part)), `Word file is missing page text: ${part.slice(0, 80)}`);
  }
});

test("PDF download opens and contains every part of the will the page shows", () => {
  const will = generateWill(answers());
  const got = squash(pdfText(will));
  for (const part of pageParts(will)) {
    // The PDF's only declared difference: text is folded to WinAnsi-safe characters.
    const want = squash(sanitizeForWinAnsi(part));
    assert.ok(got.includes(want), `PDF file is missing page text: ${part.slice(0, 80)}`);
  }
});

test("PDF never turns a character the page shows into a stray '?'", () => {
  const will = generateWill(answers());
  const page = pageParts(will).map(sanitizeForWinAnsi).join("\n");
  const qPage = (page.match(/\?/g) ?? []).length;
  const qPdf = (pdfText(will).match(/\?/g) ?? []).length;
  assert.equal(qPdf, qPage, "PDF has '?' marks that are not in the page text (lost characters)");
});

test("downloads cover a multi-state will with witness and notary blocks (LA)", async () => {
  const will = generateWill(answers({ state: "LA", county: "Orleans", city: "New Orleans" }));
  const word = squash(await wordText(will));
  const pdf = squash(pdfText(will));
  for (const part of pageParts(will)) {
    assert.ok(word.includes(squash(part)), `Word (LA) missing: ${part.slice(0, 80)}`);
    assert.ok(pdf.includes(squash(sanitizeForWinAnsi(part))), `PDF (LA) missing: ${part.slice(0, 80)}`);
  }
});
