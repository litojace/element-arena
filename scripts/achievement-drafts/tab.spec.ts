import { test, type Page } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";

/** The two drafts of the tab, put into the real Journey panel. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
const SIZES = [
  { name: "667", width: 667, height: 375, lang: "vi" },
  { name: "667es", width: 667, height: 375, lang: "es" },
  { name: "852", width: 852, height: 393, lang: "vi", island: true },
  { name: "ipad", width: 1180, height: 820, lang: "vi" },
  { name: "desktop", width: 1440, height: 900, lang: "vi" },
];
async function draft(page: Page, direction: "A" | "B", view: object) {
  await page.evaluate(
    async ({ here, direction, view }) => {
      const load = (p: string) => import(/* @vite-ignore */ p);
      await load(`${here}/draft.css`);
      const d = await load(`${here}/view.ts`);
      const { RAID_PORTRAIT } = await load(`${here}/faces.ts`);
      const v = { ...view, faces: RAID_PORTRAIT };
      const out = direction === "A" ? d.listDraft(v) : d.shelfDraft(v);
      const room = document.querySelector<HTMLElement>(".journey-room")!;
      const tabs = room.querySelector<HTMLElement>(".ui-tabs")!;
      if (!tabs.querySelector("[data-draft]")) {
        tabs
          .querySelectorAll("button")
          .forEach((b) => b.setAttribute("aria-selected", "false"));
        tabs.insertAdjacentHTML(
          "beforeend",
          `<button type="button" role="tab" aria-selected="true" data-draft>${d.tabWord(v)}</button>`,
        );
      }
      const body = room.querySelector<HTMLElement>(".ui-panel-body")!;
      body.scrollTop = 0;
      body.dataset.tab = "medals";
      body.innerHTML = out.body;
      room.querySelector(".ui-panel-foot")!.outerHTML = out.foot;
      await load(`${here}/titles-page.css`);
      const { dressTitle } = await load(`${here}/titles.ts`);
      body
        .querySelectorAll<HTMLElement>(".ac-titles .title-tag")
        .forEach((t) => dressTitle(t, 1));
      const rail = body.querySelector<HTMLElement>(".ac-rail"),
        on = rail?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (rail && on)
        rail.scrollTop =
          on.offsetTop - (rail.clientHeight - on.offsetHeight) / 2;
    },
    { here: HERE, direction, view },
  );
  await page.waitForTimeout(700);
}
for (const s of SIZES)
  test(`tab ${s.name}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: 2,
      hasTouch: s.width < 1000,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(
      (id) => localStorage.setItem("ea-locale", id),
      s.lang,
    );
    await openLobby(page);
    if (s.island) await setInsets(page, ISLAND);
    await page.click("#lobby-journey");
    await page.waitForTimeout(900);
    const shot = (n: string) =>
      page.screenshot({ path: `${OUT}/tab-${s.name}-${n}.png` });
    const base = {
      lang: s.lang,
      section: "all",
      sort: "near",
      phone: s.height < 500,
    };
    await draft(page, "A", base);
    await shot("A1-all");
    await draft(page, "A", { ...base, section: "raids", sort: "easy" });
    await shot("A2-raids");
    await draft(page, "A", { ...base, section: "battle", claimed: true });
    await shot("A3-claimed");
    await draft(page, "A", { ...base, section: "gifts" });
    await shot("A4-gifts");
    await draft(page, "A", { ...base, section: "champions" });
    await shot("A5-champions");
    await draft(page, "A", {
      ...base,
      section: "champions",
      family: "signature",
      claimed: true,
    });
    await shot("A6-signature");
    await page
      .locator(".ac-tiles")
      .evaluate((e) => e.scrollIntoView({ block: "start" }));
    await shot("A6-signature-down");
    await draft(page, "A", { ...base, section: "courts" });
    await shot("A7-courts");
    await draft(page, "A", { ...base, section: "secrets" });
    await shot("A8-secrets");
    for (const titles of ["tier", "kind"]) {
      await draft(page, "A", { ...base, section: "titles", titles });
      await shot(`A9-titles-${titles}`);
    }
    await draft(page, "B", base);
    await shot("B1-all");
    await draft(page, "B", { ...base, picked: "keepers", section: "story" });
    await shot("B2-picked");
    await context.close();
  });
