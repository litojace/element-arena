/**
 * Opens a dumped fight (cast.ts) in the real client, ready to be filmed:
 * its art loaded, only the fight on screen. Used by the Reel's fights
 * (record.spec.ts) and its cover (cover.spec.ts).
 */
import type { Browser, Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { openHub, openLobby } from "../../../tests/visual/helpers";
import type { Battle, Spot } from "../../app-store/preview/battle-sim";
import {
  startBattle,
  steerCamera,
  type Patches,
} from "../../app-store/preview/battles";
import { middayZone, player } from "../../app-store/scenes";
import { bareFight, type Numbers } from "./bare-fight";
import { OUT } from "./plan";

/** World units a floating word keeps from the picture's sides as it starts. */
const WORD_ROOM = 12;

/**
 * The film's own patches to the served client (battles.ts, PATCHES), for a
 * picture that shows `share` of the page's width, ultimates' names `lift`
 * world units higher.
 */
const patchesFor = (
  share: number,
  lift: number,
): Record<string, [string, string, string][]> => ({
  // Nobody watching the Reel is in the fight: no "YOU" on a plate.
  "player-nameplate.ts": [
    ["const nameText = own ?", "const nameText = false ?", "the YOU line"],
  ],
  // A combo's name or a number starts inside the part of the screen shown,
  // with room for the camera to move while it floats. One of a fighter who is
  // out of that part would float there with nobody under it: it doesn't show.
  "battle-text.ts": [
    [
      "  if (!metrics) {",
      `  const seen = scene.cameras.main.worldView;
  const room = (seen.width * ${share} - label.width) / 2 - ${WORD_ROOM};
  if (room > 0)
    label.x = Math.max(seen.centerX - room, Math.min(seen.centerX + room, x));
  if (Math.abs(x - seen.centerX) > (seen.width * ${share}) / 2) label.setVisible(false);
  if (!metrics) {`,
      "a floating word's place",
    ],
  ],
  // The game keeps an ultimate's name inside the screen; here, inside the
  // part of the screen the Reel shows.
  "battle/ult-callout.ts": [
    [
      "{ x: 0, width: viewWidth }",
      `{ x: (viewWidth * (1 - ${share})) / 2, width: viewWidth * ${share} }`,
      "the callout's room",
    ],
  ],
  // A curse's stacks sit on top of a raider's plate; a boss film hides the
  // plates, so they come down to the head.
  "raid-gloomshade-art.ts": [["p.y - 112,", "p.y - 80,", "a curse's stacks"]],
  "battle/ult-name/show.ts": [
    [
      "y: at.y - (plateSeen ? 0 : PLATE_HEIGHT)",
      `y: at.y - ${lift} * scale - (plateSeen ? 0 : PLATE_HEIGHT)`,
      "the callout's height",
    ],
  ],
});

/**
 * Leaves the court, the fighters' names and health and the ultimates' names;
 * hides every other part of the page (score, boss bar, party, controls,
 * hints), which the near-square picture would cut through.
 */
async function onlyTheFight(page: Page) {
  await page.evaluate(() => {
    for (
      let el = document.getElementById("game");
      el;
      el = el.parentElement as HTMLElement
    )
      el.classList.add("reel-stage");
  });
  await page.addStyleTag({
    content: `.reel-stage > :not(.reel-stage, .player-nameplate, [class*="ult-callout"], canvas, style, script) { visibility: hidden !important; opacity: 0 !important; }
      .reel-stage > :not(.reel-stage, .player-nameplate, [class*="ult-callout"], canvas, style, script) * { visibility: hidden !important; }`,
  });
}

/** The fighters' names and health bars, this many times their size on a phone
 * (style.css, `.battle-nameplate`), on the same spots over their heads. */
const largerPlates = (page: Page, larger: number) => {
  const px = (n: number) => `${n * larger}px !important`;
  return page.addStyleTag({
    content: `.battle-nameplate.battle-nameplate { max-width: none; }
      .battle-nameplate.battle-nameplate .player-name { font-size: ${px(12)}; }
      .battle-nameplate.battle-nameplate .fighter-health { width: ${px(64)}; height: ${px(9)}; }
      .battle-nameplate.battle-nameplate .fighter-low { width: ${px(14)}; height: ${px(14)}; margin-left: ${px(-51)}; font-size: ${px(12)}; }`,
  });
};

/** Where the game's own boss bar shows on a film (CSS px of the page), and how
 * many times its size on a phone it is drawn. */
export type BossBar = {
  left: number;
  top: number;
  width: number;
  larger: number;
};

/** The pale chunk behind a hit (raid-health-trail.ts) starts as the bar comes:
 * what the boss lost before that nobody saw. */
const TRAIL_FROM_THE_BAR: Patches = {
  "raid-health-trail.ts": [
    [
      "if (!t || percent >= t.value) {",
      "if (!t || percent >= t.value || !window.__filmBossBar) {",
      "where a boss bar's trail starts",
    ],
  ],
};

/**
 * The boss's name and health bar, as the game draws them, laid where the film
 * wants them, once `showBossBar` says so.
 */
async function placeBossBar(page: Page, { left, top, width, larger }: BossBar) {
  const hud = "#raid-hud#raid-hud#raid-hud";
  // Over the game's own rules for a raid's HUD, `!important` too.
  const inFight = `body.battle-raid #battle ${hud}`;
  const parts = [
    ".raid-boss-heading > b",
    ".raid-boss-health",
    // The Storm Twins' own two, one under the other: beside each other they are
    // too narrow here for "REVIVES IN 7s".
    ".raid-twin-health",
  ];
  const shown = parts.flatMap((part) => [`${hud} ${part}`, `${hud} ${part} *`]);
  await page.addStyleTag({
    content: `${inFight} { position: fixed !important; inset: ${top}px auto auto ${left}px !important; width: ${width / larger}px !important; max-width: none !important; margin: 0 !important; padding: 0 !important; transform: scale(${larger}) !important; transform-origin: 0 0 !important; z-index: 9; opacity: var(--film-boss-bar, 0) !important; }
      ${shown.map((part) => `.reel-stage.reel-stage > ${part}`).join(",\n")} { visibility: visible !important; opacity: 1 !important; }
      ${inFight} .raid-twin-health { flex-direction: column !important; gap: 4px !important; }
      ${inFight} .raid-twin-bar { flex: none !important; }
      ${hud} .raid-boss-heading > b { -webkit-text-stroke: 3px var(--ink); paint-order: stroke fill; }`,
  });
}
/** How much of the boss bar shows, 0 to 1. */
export const showBossBar = (page: Page, share: number) =>
  page.evaluate((s) => {
    (window as { __filmBossBar?: boolean }).__filmBossBar = s > 0;
    document.documentElement.style.setProperty("--film-boss-bar", String(s));
  }, share);

export type Look = {
  /** The browser page's size, in CSS px, and its pixels per CSS px. */
  page: { width: number; height: number; scale: number };
  /** The width of the page the picture shows, in CSS px. */
  seen: number;
  /** Ultimates' names this much higher (world units; default 0). */
  liftNames?: number;
  /** Only the art (bare-fight.ts): no names, numbers, rings or marks. */
  bare?: boolean;
  /** `bare`, but with the numbers of what a hit took and a healing gave. */
  numbers?: Numbers;
  /** `bare`, but with the fighters' names and health over them, this many times
   * the game's size. */
  plates?: number;
  /** The boss's name and health bar, there (default: neither). */
  bossBar?: BossBar;
  /** false: no ultimates' names either. */
  ultNames?: boolean;
  /** The folder its dumps are in (default this Reel's). */
  out?: string;
};

/** The dumped fight, started and still running; close `context` after. */
export async function openFight(browser: Browser, dump: string, look: Look) {
  const dumps = `${look.out ?? OUT}/dumps`;
  const read = <T>(suffix: string): T =>
    JSON.parse(readFileSync(`${dumps}/${dump}${suffix}.json`, "utf8"));
  const pick = read<{ battle: Battle }>("-pick");
  const where = read<Spot[][]>("-spots");
  const context = await browser.newContext({
    viewport: { width: look.page.width, height: look.page.height },
    deviceScaleFactor: look.page.scale,
    isMobile: true,
    hasTouch: true,
    timezoneId: middayZone(),
  });
  try {
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await player(page);
    // An ultimate's name keeps 12 px clear of the picture's edges.
    await steerCamera(
      page,
      patchesFor((look.seen - 24) / look.page.width, look.liftNames ?? 0),
      look.bare ? bareFight(look.numbers) : {},
      look.bossBar ? TRAIL_FROM_THE_BAR : {},
    );
    await page.clock.install();
    if (pick.battle.kind === "spire") await openLobby(page);
    else await openHub(page);
    await startBattle(page, pick.battle, dump, dumps);
    await onlyTheFight(page);
    if (look.bossBar) await placeBossBar(page, look.bossBar);
    if (look.plates) await largerPlates(page, look.plates);
    const hidden = [
      look.bare && !look.plates && ".player-nameplate",
      look.ultNames === false && '[class*="ult-callout"]',
    ].filter((s) => typeof s === "string");
    for (const part of hidden)
      await page.addStyleTag({
        content: `${part}, ${part} * { visibility: hidden !important; }`,
      });
    return { page, context, where };
  } catch (e) {
    await context.close();
    throw e;
  }
}
