import { test, type Browser, type Page } from "@playwright/test";
import {
  createRoom,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
} from "../../tests/visual/helpers";
import { ENDS, PHONE, playOut, settled } from "../results-2-0/ends";

/** Each title direction in the real screens. `OUT` takes the pictures. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
const WORN: Record<string, [string, string]> = {
  C: ["First Victory", "#9ee6a8"],
  R: ["Cragbreaker", "#e5bc73"],
  E: ["Mountain Conqueror", "#ffcf66"],
  L: ["Lone Mountain", "#c9a46a"],
  M: ["Stormbreaker of the Spire", "#8edfff"],
};
const SIZES = { 852: [852, 393], 667: [667, 375] } as const;
type Width = keyof typeof SIZES;

async function phone(browser: Browser, width: Width, patch?: object) {
  const [w, h] = SIZES[width];
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript((p) => {
    localStorage.setItem("ea-locale", "vi");
    if (p) (window as any).__accountPatch = p;
  }, patch);
  return { context, page };
}
const start = (page: Page, d: number) =>
  page.evaluate(
    async ({ here, d }) => {
      const places = await import(/* @vite-ignore */ `${here}/places.ts`);
      places.start(d);
      (window as any).__places = places;
    },
    { here: HERE, d },
  );
const shot = (page: Page, name: string) =>
  page.screenshot({ path: `${OUT}/place-${name}.png` });

for (const d of [1, 2] as const) {
  for (const width of [852, 667] as const)
    test(`menus ${d} ${width}`, async ({ browser }) => {
      const [title, titleColor] = WORN.R;
      const { context, page } = await phone(browser, width, {
        title,
        titleColor,
      });
      await openLobby(page);
      await start(page, d);
      for (const [tier, worn] of Object.entries(WORN)) {
        await page.evaluate(
          (worn) =>
            (window as any).__places.put(
              document.querySelector("#account-profile")!.parentElement!,
              "beforeend",
              "lobby",
              worn,
            ),
          worn,
        );
        await page.waitForTimeout(150);
        await shot(page, `lobby-${d}-${width}-${tier}`);
      }
      await page.evaluate(() => document.querySelector(".tp-lobby")!.remove());
      await page.click("#account-profile");
      await page.locator(".pf-card-title .title-tag").waitFor();
      await page.waitForTimeout(700);
      for (const [tier, worn] of Object.entries(WORN)) {
        await page.evaluate(
          (worn) => (window as any).__places.wearInProfile(worn),
          worn,
        );
        await page.waitForTimeout(150);
        await shot(page, `profile-${d}-${width}-${tier}`);
      }
      await context.close();
    });
  for (const width of [852, 667] as const)
    test(`match ${d} ${width}`, async ({ browser }) => {
      const { context, page } = await phone(browser, width);
      await openLobby(page);
      await page.evaluate(
        (worn) => {
          const w = window as any;
          w.__room("pvp", { mode: "ffa", phase: "briefing" });
          w.__snap.players.forEach((p: any, i: number) =>
            Object.assign(p, { title: worn[i][0], titleColor: worn[i][1] }),
          );
        },
        [WORN.M, WORN.L, WORN.E, WORN.R],
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await start(page, d);
      await page.locator(".rv-card").first().waitFor();
      await page.waitForTimeout(2500);
      // The cards are drawn again as their art arrives: until ours stay.
      for (let i = 0; i < 4; i++) {
        await page.evaluate(
          (worn) =>
            document
              .querySelectorAll(".rv-card .rv-player")
              .forEach((e, i) =>
                (window as any).__places.put(e, "beforebegin", "card", worn[i]),
              ),
          [WORN.M, WORN.L, WORN.E, WORN.R],
        );
        await page.waitForTimeout(250);
      }
      await page.evaluate(
        (worn) =>
          document
            .querySelectorAll(".rv-card .rv-player")
            .forEach((e, i) =>
              (window as any).__places.put(e, "beforebegin", "card", worn[i]),
            ),
        [WORN.M, WORN.L, WORN.E, WORN.R],
      );
      await shot(page, `cards-${d}-${width}`);
      await page.evaluate(() => {
        const w = window as any;
        w.__snap.phase = "playing";
        const at = [
          [760, 700],
          [1030, 660],
          [500, 660],
          [300, 820],
        ];
        w.__snap.players.forEach((p: any, i: number) =>
          Object.assign(p, { x: at[i][0], y: at[i][1], vx: 0, vy: 0 }),
        );
        w.__push();
      });
      for (let i = 0; i < 10; i++) {
        await page.evaluate(() => (window as any).__push());
        await page.waitForTimeout(300);
      }
      await shot(page, `fight-${d}-${width}`);
      await context.close();
    });
  test(`results ${d}`, async ({ browser }) => {
    const { context, page } = await phone(browser, 852);
    await playOut(
      page,
      ENDS.find((e) => e.name === "duel-win")!,
      {
        ...PHONE,
        lang: "vi",
      },
    );
    await settled(page);
    await start(page, d);
    for (const tier of ["R", "L", "M"]) {
      await page.evaluate(
        (worn) =>
          (window as any).__places.put(
            document.querySelector(".rx-stage")!.parentElement!,
            "beforeend",
            "results",
            worn,
          ),
        WORN[tier],
      );
      await page.waitForTimeout(150);
      await shot(page, `results-${d}-852-${tier}`);
    }
    await context.close();
  });
}
