/**
 * Films the launch Reel's "18 fighters" shot (README.md here): the game's
 * own Fighters screen, its grid of cards filling the picture three abreast,
 * scrolled slowly from the first card to the last. Writes
 * OUT/raw/fighters.mp4 at 1080 x 1280.
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/launch-reel/playwright.config.ts fighters.spec.ts
 *
 * STILLS=<n> writes every n-th frame as a PNG instead.
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { CHARACTERS } from "../../../packages/shared/src/index";
import { assertNoFontFallback } from "../../../tests/visual/font-fallback";
import { openLobby, settle } from "../../../tests/visual/helpers";
import { film, freezeClock } from "../../app-store/preview/film";
import { player } from "../../app-store/scenes";
import { FPS, OUT, PAGE, PART } from "./plan";
import { secondsOf } from "./timing";

const stills = Number(process.env.STILLS) || 0;
/** Seconds the first and the last rows stand still. */
const HOLD = 0.5;

/** The grid alone, over the page's filmed part; the panel round it hidden. */
const GRID_ONLY = `
  body * { visibility: hidden; }
  .reel-grid, .reel-grid * { visibility: visible; }
  .reel-grid {
    position: fixed !important; z-index: 9999; overflow: hidden !important;
    left: var(--reel-x) !important; top: var(--reel-y) !important;
    width: ${PART.width}px !important; height: ${PART.height}px !important;
    max-width: none !important; max-height: none !important;
    margin: 0 !important; padding: 0 !important;
  }
  .reel-grid .roster-grid {
    grid-template-columns: repeat(3, 1fr) !important; gap: 10px !important;
    /* The shot's line hangs over the picture's top edge (words.ts). */
    padding: 40px 12px 12px !important; margin: 0 !important;
  }
  /* A fighter's own shadow dims the end of its name at this size. */
  .reel-grid .roster-card-text { position: relative; z-index: 1; }
  /* What this made-up account owns and plays says nothing to a viewer. */
  .reel-grid .roster-card-foot > :not(.roster-range) { display: none !important; }
`;

/** Turns the open Fighters screen into the grid alone; how far it scrolls. */
async function gridAlone(page: Page) {
  await page.addStyleTag({ content: GRID_ONLY });
  return page.evaluate((part) => {
    const grid = document.querySelector<HTMLElement>(".roster-grid");
    const box = grid?.parentElement;
    if (!grid || !box)
      throw new Error("no .roster-grid on the Fighters screen");
    box.classList.add("reel-grid");
    // No card is chosen: the frame would point at one fighter.
    for (const card of grid.querySelectorAll('[aria-pressed="true"]'))
      card.setAttribute("aria-pressed", "false");
    // An ancestor with a transform moves what "fixed" means: measured once.
    box.style.setProperty("--reel-x", "0px");
    box.style.setProperty("--reel-y", "0px");
    const at = box.getBoundingClientRect();
    box.style.setProperty("--reel-x", `${part.x - at.x}px`);
    box.style.setProperty("--reel-y", `${part.y - at.y}px`);
    return box.scrollHeight - box.clientHeight;
  }, PART);
}

/** Eased only at its two ends: steady in between, so the eye can read. */
function progress(f: number, frames: number) {
  const t = (f / FPS - HOLD) / (frames / FPS - 2 * HOLD);
  const x = Math.max(0, Math.min(1, t));
  const ramp = 0.18;
  const area = 1 - ramp;
  if (x < ramp) return (x * x) / (2 * ramp) / area;
  if (x > 1 - ramp) return 1 - ((1 - x) * (1 - x)) / (2 * ramp) / area;
  return (x - ramp / 2) / area;
}

test("fighters", async ({ browser }) => {
  test.setTimeout(1_800_000);
  const context = await browser.newContext({
    viewport: { width: PAGE.width, height: PAGE.height },
    deviceScaleFactor: PAGE.scale,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await player(page);
    // Every fighter as it comes: no skin the harness's account wears.
    await page.addInitScript(() => {
      const w = window as any;
      w.__economyPatch = { ...w.__economyPatch, owned: [], looks: {} };
    });
    await page.clock.install();
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="fighters"]');
    const cards = page.locator("[data-roster-card]");
    await expect(cards).toHaveCount(Object.keys(CHARACTERS).length);
    await settle(page);
    const far = await gridAlone(page);
    await assertNoFontFallback(page, "fighters");
    await freezeClock(page);
    const frames = Math.round((secondsOf("fighters") + 0.5) * FPS);
    const scroll = (p: Page, f: number) =>
      p.evaluate(
        (y) => document.querySelector(".reel-grid")!.scrollTo(0, y),
        far * progress(f, frames - 0.5 * FPS),
      );
    if (stills) mkdirSync(`${OUT}/stills/fighters`, { recursive: true });
    await film(
      page,
      stills ? null : `${OUT}/raw/fighters.mp4`,
      frames,
      scroll,
      async (p, f) => {
        if (stills && f % stills === 0)
          await p.screenshot({
            path: `${OUT}/stills/fighters/${String(f).padStart(3, "0")}.png`,
            clip: PART,
          });
      },
      PART,
    );
    console.log(`fighters: ${frames} frames, ${far} px of scroll`);
  } finally {
    await context.close();
  }
});
