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
import { bareFight } from "./bare-fight";
import { OUT } from "./plan";
import { sharpCourt } from "./sharp-court";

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
  // with room for the camera to move while it floats.
  "battle-text.ts": [
    [
      "  if (!metrics) {",
      `  const seen = scene.cameras.main.worldView;
  const room = (seen.width * ${share} - label.width) / 2 - ${WORD_ROOM};
  if (room > 0)
    label.x = Math.max(seen.centerX - room, Math.min(seen.centerX + room, x));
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
  "battle/ult-name/show.ts": [
    [
      "toPage(spot.x, spot.y, view, stage)",
      `toPage(spot.x, spot.y - ${lift}, view, stage)`,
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

export type Look = {
  /** The browser page's size, in CSS px, and its pixels per CSS px. */
  page: { width: number; height: number; scale: number };
  /** The width of the page the picture shows, in CSS px. */
  seen: number;
  /** Ultimates' names this much higher (world units; default 0). */
  liftNames?: number;
  /** Only the art (bare-fight.ts): no names, numbers, rings or marks. */
  bare?: boolean;
  /** `bare`, but with the numbers of what each hit took and each healing gave. */
  numbers?: boolean;
  /** false: no ultimates' names either. */
  ultNames?: boolean;
  /** The ground round a duel court as sharp as the court (sharp-court.ts). */
  sharp?: boolean;
  /** The film's own patches to the served client, in place of these here
   * (patchesFor), which are for the game after 1.2 and a cut-out picture. */
  patches?: Patches;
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
      look.patches ??
        patchesFor((look.seen - 24) / look.page.width, look.liftNames ?? 0),
      look.bare ? bareFight(look.numbers) : {},
      look.sharp ? sharpCourt : {},
    );
    await page.clock.install();
    if (pick.battle.kind === "spire") await openLobby(page);
    else await openHub(page);
    await startBattle(page, pick.battle, dump, dumps);
    await onlyTheFight(page);
    const hidden = [
      look.bare && ".player-nameplate",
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
