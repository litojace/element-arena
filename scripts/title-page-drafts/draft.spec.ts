import { test, type Page } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";

/** The two drafts in the real Profile panel. `OUT` takes the pictures,
 *  `ONLY=A1,B2` some of them. */
const OUT = process.env.OUT || "test-results/title-page-drafts";
const ONLY = process.env.ONLY?.split(",");
const HERE = `/@fs${process.cwd()}/scripts/title-page-drafts`;
const SIZES = [
  { name: "667", width: 667, height: 375, lang: "vi" },
  { name: "667es", width: 667, height: 375, lang: "es" },
  { name: "852", width: 852, height: 393, lang: "vi", island: true },
  { name: "ipad", width: 1180, height: 820, lang: "vi" },
  { name: "desktop", width: 1440, height: 900, lang: "vi" },
];
const SHOTS: Record<string, ["A" | "B", object]> = {
  "A1-mine": ["A", { kind: "mine", picked: "Lone Mountain" }],
  "A2-worn": ["A", { kind: "raid", picked: "Mountain Conqueror", scroll: 860 }],
  "A3-near": ["A", { kind: "near", picked: "Arena Legend" }],
  "A4-badges": ["A", { kind: "badges", picked: "Stormbreaker of the Spire" }],
  "A5-try": ["A", { kind: "mine", picked: "Lone Mountain", trying: true }],
  "A6-secret": ["A", { kind: "secret", picked: "secret-0" }],
  "A7-ended": [
    "A",
    { kind: "events", picked: "Legendary Grandmaster", scroll: 9999 },
  ],
  "A8-newcomer": [
    "A",
    { kind: "mine", picked: "First Victory", newcomer: true },
  ],
  "A9-all": ["A", { kind: "all", picked: "Nothing Left to Prove" }],
  "B1-mine": ["B", { kind: "mine", picked: "Lone Mountain" }],
  "B2-raid": ["B", { kind: "raid", picked: "Living Cragstone" }],
  "B3-near": ["B", { kind: "near", picked: "Arena Legend" }],
};
export async function openTitles(page: Page, lang: string, island = false) {
  await skipTour(page);
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  await openLobby(page);
  if (island) await setInsets(page, ISLAND);
  await page.click("#account-profile");
  await page.locator('[data-ui-profile-tab="titles"]').click();
  await page.waitForTimeout(800);
}
for (const s of SIZES)
  test(`draft ${s.name}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: 2,
      hasTouch: s.width < 1000,
      isMobile: s.width < 1000,
    });
    const page = await context.newPage();
    await openTitles(page, s.lang, s.island);
    for (const [name, [direction, view]] of Object.entries(SHOTS)) {
      if (ONLY && !ONLY.some((o) => name.startsWith(o))) continue;
      await page.evaluate(
        async ({ here, direction, view }) => {
          const { mount } = await import(/* @vite-ignore */ `${here}/mount.ts`);
          mount(direction, view);
        },
        {
          here: HERE,
          direction,
          view: {
            lang: s.lang,
            roomy: s.height > 500,
            ...view,
          },
        },
      );
      await page.waitForTimeout(450);
      await page.screenshot({ path: `${OUT}/${s.name}-${name}.png` });
    }
    await context.close();
  });
