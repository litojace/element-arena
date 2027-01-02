import { expect, test, type Page } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { clearanceProblems } from "../../tests/visual/clearance";
import { measure } from "../../tests/visual/word-contrast";
import { dressedInk } from "./title-ink";

/** The suite's own contrast and clearance checks, on the recommended drafts. */
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
const VIEWS = [
  { section: "all", sort: "near" },
  { section: "raids", sort: "easy" },
  { section: "battle", sort: "near", claimed: true },
  { section: "gifts", sort: "near" },
];
async function show(page: Page, view: object) {
  await page.evaluate(
    async ({ here, view }) => {
      const load = (p: string) => import(/* @vite-ignore */ p);
      await load(`${here}/draft.css`);
      const d = await load(`${here}/view.ts`);
      const { RAID_PORTRAIT } = await load(`${here}/faces.ts`);
      const out = d.listDraft({ ...view, faces: RAID_PORTRAIT });
      const room = document.querySelector<HTMLElement>(".journey-room")!;
      const body = room.querySelector<HTMLElement>(".ui-panel-body")!;
      body.dataset.tab = "medals";
      body.innerHTML = out.body;
      room.querySelector(".ui-panel-foot")!.outerHTML = out.foot;
    },
    { here: HERE, view },
  );
  await page.waitForTimeout(300);
}
for (const lang of ["vi", "es", "en"])
  test(`words of the tab in ${lang}`, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
      hasTouch: true,
    });
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    await openLobby(page);
    await page.click("#lobby-journey");
    await page.waitForTimeout(900);
    const found: string[] = [];
    for (const v of VIEWS) {
      await show(page, { ...v, lang, phone: true });
      const name = `${lang} ${v.section}`;
      found.push(
        ...(await clearanceProblems(page)).map((p) => `${name}: touch: ${p}`),
        ...(await measure(page, name)),
      );
    }
    console.log(found.join("\n") || `CLEAN ${lang}`);
    expect(found).toEqual([]);
    await page.close();
  });
test("direction 1's letters against their own ink", () => {
  // A dressed title stands in an ink rim, so that is what its letters are
  // read against (poster-contrast.spec.ts reads a 2 px outline so).
  const low = dressedInk().filter((r) => r.ratio < 4.5);
  console.log(
    dressedInk()
      .map((r) => `${r.tier} ${r.color} ${r.ratio.toFixed(1)}`)
      .join("\n"),
  );
  expect(low).toEqual([]);
});
