import { test, type Page } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";

/** The two drafts, put into the real Ranks panel; prints what is cut. */
const OUT = process.env.OUT || "test-results/ranking-drafts";
const HERE = `/@fs${process.cwd()}/scripts/ranking-drafts`;
const SIZES = [
  { name: "667", width: 667, height: 375, lang: "vi" },
  { name: "667es", width: 667, height: 375, lang: "es" },
  { name: "852", width: 852, height: 393, lang: "vi", island: true },
  { name: "ipad", width: 1180, height: 820, lang: "vi" },
  { name: "desktop", width: 1440, height: 900, lang: "vi" },
];
const SHOTS: [name: string, way: "A" | "wall" | "podium", view: object][] = [
  ["A1-mine", "A", { page: "mine", scope: "ladder" }],
  ["A1-mine-end", "A", { page: "mine", scope: "ladder", end: true }],
  ["A2-week", "A", { page: "week", scope: "ladder" }],
  ["A3-week-friends", "A", { page: "week", scope: "friends" }],
  ["A4-week-everyone", "A", { page: "week", scope: "everyone" }],
  ["A5-week-closed", "A", { page: "week", scope: "everyone", quiet: true }],
  ["A6-raids", "A", { page: "raids", scope: "bosses" }],
  ["A7-champions", "A", { page: "champions", scope: "ladder" }],
  ["A8-pvp", "A", { page: "pvp", scope: "ladder" }],
  ["A9-spire", "A", { page: "spire", scope: "ladder" }],
  ["A10-race", "A", { page: "spire", scope: "race" }],
  ["A11-together", "A", { page: "friends", scope: "ladder" }],
  ["A12-medals", "A", { page: "collector", scope: "ladder" }],
  ["B1-wall", "wall", { page: "mine", scope: "ladder" }],
  ["B2-week", "podium", { page: "week", scope: "friends" }],
];
const draft = (page: Page, way: string, view: object) =>
  page.evaluate(
    async ({ here, way, view }) => {
      const load = (p: string) => import(/* @vite-ignore */ p);
      await load(`${here}/draft.css`);
      const { FACES } = await load(`${here}/faces.ts`);
      const v = { ...view, faces: FACES };
      const body = document.querySelector<HTMLElement>(
        ".ranks-panel .ui-panel-body",
      )!;
      body.classList.add("rd-body");
      const a = await load(`${here}/view-a.ts`);
      document.querySelector(".ranks-panel .ui-panel-head .ui-seg")?.remove();
      document
        .querySelector(".ranks-panel .ui-panel-head .ui-icon-btn")!
        .insertAdjacentHTML(
          "beforebegin",
          way === "wall" ? "" : a.draftTabs(v),
        );
      body.innerHTML =
        way === "A"
          ? a.railDraft(v)
          : way === "wall"
            ? (await load(`${here}/view-b.ts`)).wallDraft(v)
            : (await load(`${here}/view-b.ts`)).podiumDraft(v);
      await document.fonts.ready;
      await Promise.all(
        [...body.querySelectorAll("img")].map((i) =>
          i.decode().catch(() => {}),
        ),
      );
      body
        .querySelector('.rd-rail [aria-pressed="true"]')
        ?.scrollIntoView({ block: "nearest" });
      body
        .querySelector(".rd-rank.is-now")
        ?.scrollIntoView({ block: "center" });
      if ("end" in view) body.querySelector("[data-list]")!.scrollTop = 9999;
      // What is cut, spills out of the panel, or is too small to tap.
      const room = body.getBoundingClientRect();
      const out: string[] = [];
      for (const el of body.querySelectorAll<HTMLElement>("*")) {
        if (el.closest("svg")) continue;
        const box = el.getBoundingClientRect();
        const who = `${el.className || el.tagName} "${el.textContent?.trim().slice(0, 24)}"`;
        if (
          !el.children.length &&
          el.textContent &&
          el.scrollWidth > el.clientWidth + 1 &&
          el.clientWidth
        )
          out.push(`cut ${who}`);
        if (box.right > room.right + 1) out.push(`wide ${who}`);
        if (el.matches("button:not(.rk-tier)") && box.height < 43.5)
          out.push(`low ${who} ${box.height}`);
      }
      const list = body.querySelector<HTMLElement>("[data-list]");
      return [...out, `list ${list?.clientHeight}/${list?.scrollHeight}`];
    },
    { here: HERE, way, view },
  );
for (const s of SIZES)
  test(`draft ${s.name}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: 2,
      hasTouch: s.width < 1000,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(
      (l) => localStorage.setItem("ea-locale", l),
      s.lang,
    );
    await openLobby(page);
    if (s.island) await setInsets(page, ISLAND);
    await page.click('.lobby-rail [data-lobby-action="ranks"]');
    await page.waitForTimeout(900);
    const only = process.env.ONLY?.split(",");
    for (const [name, way, view] of SHOTS) {
      if (only && !only.some((o) => name.startsWith(o))) continue;
      const found = await draft(page, way, { ...view, lang: s.lang });
      console.log(s.name, name, found.join(" | "));
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${OUT}/${s.name}-${name}.png` });
    }
    await context.close();
  });
