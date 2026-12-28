/**
 * Reads /review on a LOCAL build for all 51 places at phone and computer width, and takes
 * the before/after proof pictures. Invented answers. Every non-local request is blocked and
 * /api/* is stubbed, so nothing is recorded anywhere.
 *
 *   PLAYWRIGHT=<dir of playwright-core> BEFORE=http://127.0.0.1:3413 AFTER=http://127.0.0.1:3412 \
 *   OUT=<picture dir> npx tsx docs/WILLPA1/walk.ts
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { sheetMismatches, type SheetStep } from "../../src/lib/__tests__/sheetMatchesWill";
import { getAllStates } from "../../src/lib/stateData";
import { EMPTY_ANSWERS, type WillAnswers } from "../../src/lib/types";

const { PLAYWRIGHT, BEFORE, AFTER, OUT } = process.env;
if (!PLAYWRIGHT || !BEFORE || !AFTER || !OUT) throw new Error("set PLAYWRIGHT, BEFORE, AFTER, OUT");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { chromium } = createRequire(`${process.cwd()}/`)(PLAYWRIGHT) as any;

const SIZES = { phone: { width: 390, height: 844 }, computer: { width: 1366, height: 768 } };

const base = (o: Partial<WillAnswers> = {}): WillAnswers => ({
  ...EMPTY_ANSWERS, state: "KY", fullName: { first: "Demo", middle: "R", last: "Invented" }, city: "Sampleville", county: "Sample",
  dateOfBirth: "1980-01-01", maritalStatus: "single", hasChildren: false,
  executor: { name: "Ex Ample", relationship: "friend", cityState: "" },
  residuaryType: "single", residuaryBeneficiaries: [{ name: "Test Person", relationship: "friend", percentage: 100 }], ...o,
});

const ROWS: Record<string, WillAnswers> = {
  "IW-01": base({ hasPets: true, pets: [{ description: "My cat, Widget", caretaker: { name: "", relationship: "" }, careFund: false }] }),
  "IW-02": base({ state: "PA" }),
  "IW-03": base({ includeDigitalAssets: true, digitalInstructions: "Delete my social media accounts" }),
  "IW-04": base({
    executor: { name: "Demo R Sampleton", relationship: "spouse", cityState: "" },
    residuaryBeneficiaries: [{ name: "Mocka J Sampleton", relationship: "daughter", percentage: 100 }],
  }),
};

async function main() {
  mkdirSync(OUT!, { recursive: true });
  const browser = await chromium.launch();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function review(site: string, size: keyof typeof SIZES, answers: WillAnswers): Promise<any> {
    const context = await browser.newContext({ viewport: SIZES[size] });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await context.route("**/*", (route: any) => {
      const url = new URL(route.request().url());
      if (url.origin !== site) return route.abort();
      if (url.pathname.startsWith("/api/")) return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
      return route.continue();
    });
    await context.addInitScript(`sessionStorage.setItem("idonthaveawill_answers", ${JSON.stringify(JSON.stringify(answers))})`);
    const page = await context.newPage();
    await page.goto(`${site}/review`);
    await page.locator("article.will-document, ul.list-disc").first().waitFor({ timeout: 20000 });
    return page;
  }

  const which = (process.env.ONLY ?? "walk,pictures").split(",");

  if (which.includes("walk")) {
    let bad = 0;
    for (const size of Object.keys(SIZES) as (keyof typeof SIZES)[]) {
      for (const s of getAllStates()) {
        const page = await review(AFTER!, size, base({ state: s.abbreviation }));
        for (const b of await page.locator("ol > li > button[aria-expanded]").all()) await b.click();
        const willText: string = await page.locator("article.will-document").innerText();
        const steps: SheetStep[] = await page.locator("ol > li").evaluateAll((items: HTMLElement[]) =>
          items.map((li) => ({
            title: li.querySelector("h3")?.textContent ?? "",
            // requirement, then the "how to do this" paragraph
            text: [li.querySelector("button p"), li.querySelector('[role="region"] p')].map((p) => p?.textContent ?? "").join(" "),
          })));
        if (steps.length < 5 || steps.some((x) => x.text.trim() === "")) throw new Error(`${s.abbreviation} ${size}: sheet not read`);
        const found = sheetMismatches(willText, steps);
        if (found.length) bad++;
        console.log(`${s.abbreviation} ${size} steps=${steps.length} ${found.length ? "MISMATCH: " + found.join(" | ") : "agree"}`);
        await page.context().close();
      }
    }
    console.log(`walk done: ${getAllStates().length} places x 2 widths, ${bad} mismatching reads`);
  }

  if (which.includes("pictures")) {
    for (const [row, answers] of Object.entries(ROWS)) {
      for (const [when, site] of [["before", BEFORE!], ["after", AFTER!]]) {
        for (const size of Object.keys(SIZES) as (keyof typeof SIZES)[]) {
          const page = await review(site, size, answers);
          const file = `${OUT}/${row}-${when}-${size}.png`;
          const made = (await page.locator("article.will-document").count()) > 0;
          if (!made) {
            await page.screenshot({ path: file });
          } else if (row === "IW-02") {
            // From the will's closing paragraph to the end of signing step 5.
            const top = await page.getByText("IN WITNESS WHEREOF").boundingBox();
            const end = await page.locator("ol > li").nth(4).boundingBox();
            const y = await page.evaluate("window.scrollY") as number;
            await page.screenshot({ path: file, fullPage: true, clip: { x: 0, y: top!.y + y - 20, width: SIZES[size].width, height: end!.y + end!.height - top!.y + 40 } });
          } else if (row === "IW-03") {
            await page.locator("article.will-document").screenshot({ path: file });
          } else {
            const hole = row === "IW-01" ? "assume the care" : "Sampleton";
            await page.locator("article.will-document p", { hasText: hole }).first().evaluate((el: Element) => el.scrollIntoView({ block: "center" }));
            await page.waitForTimeout(300);
            await page.screenshot({ path: file });
          }
          console.log(`${row} ${when} ${size} will_made=${made}`);
          await page.context().close();
        }
      }
    }
  }
  await browser.close();
}

main();
