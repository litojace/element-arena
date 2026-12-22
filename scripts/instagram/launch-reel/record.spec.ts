/**
 * Films the launch Reel's fights (README.md here): each dumped fight
 * (cast.ts) replayed in the real client, frame by frame, its near-square
 * middle written to OUT/raw/<shot>.mp4 at 1080 x 1280.
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/launch-reel/playwright.config.ts record.spec.ts
 *
 * DUMPS=duel-1,raid-2 picks dumps (default: PICKED); STILLS=<n> writes
 * every n-th frame as OUT/stills/<dump>/<frame>.png instead of a film, to
 * choose between fights.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { assertNoFontFallback } from "../../../tests/visual/font-fallback";
import { openHub, openLobby } from "../../../tests/visual/helpers";
import type { Spot } from "../../app-store/preview/battle-sim";
import {
  cameraView,
  showSteered,
  startBattle,
  steerCamera,
} from "../../app-store/preview/battles";
import { direct } from "../../app-store/preview/director";
import { film, freezeClock, step } from "../../app-store/preview/film";
import { middayZone, player } from "../../app-store/scenes";
import type { Pick } from "./cast";
import { WARM } from "./cast-window";
import {
  CROP,
  FPS,
  FRAMING,
  OUT,
  PAGE,
  PART,
  ROOM,
  type FightName,
} from "./plan";
import { PICKED } from "./picked";

const dumps = process.env.DUMPS?.split(",") ?? Object.values(PICKED);
const stills = Number(process.env.STILLS) || 0;

/** The filmed part's share of the page's width, with room at each edge. */
const SEEN = (CROP.width - 24) / PAGE.width;
/** The film's own patches to the served client (battles.ts, PATCHES). */
const REEL_PATCHES: Record<string, [string, string, string][]> = {
  // Nobody watching the Reel is in the fight: no "YOU" on a plate.
  "player-nameplate.ts": [
    ["const nameText = own ?", "const nameText = false ?", "the YOU line"],
  ],
  // The game keeps an ultimate's name inside the screen; here, inside the
  // part of the screen the Reel shows.
  "battle/ult-callout.ts": [
    [
      "x: view.x - stage.width / 2 / view.zoomX,",
      `x: view.x - (stage.width * ${SEEN}) / 2 / view.zoomX,`,
      "the callout's left limit",
    ],
    [
      "width: stage.width / view.zoomX",
      `width: (stage.width * ${SEEN}) / view.zoomX`,
      "the callout's room",
    ],
  ],
};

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

/** The director's camera for a dumped fight, framed for the Reel's picture. */
async function cameraFor(page: Page, name: FightName, where: Spot[][]) {
  const game = await cameraView(page);
  const { closest, widest, landmark } = FRAMING[name];
  const kept: Spot[] = landmark
    ? [{ id: "landmark", alive: true, boss: false, ...landmark }]
    : [];
  const inView = where.map((frame) => [...frame, ...kept]);
  const track = direct(inView, {
    view: { width: (widest * CROP.width) / CROP.height, height: widest },
    maxZoom: widest / closest,
    wholeParty: true,
    margin: ROOM,
  });
  // The director zooms from the widest view; the game's camera from its own.
  const own = (game.height * CROP.height) / PAGE.height / widest;
  return track.map((s) => ({ ...s, z: s.z * own }));
}

for (const dump of dumps)
  test(dump, async ({ browser }) => {
    test.setTimeout(1_800_000);
    const name = dump.split("-")[0] as FightName;
    const read = <T>(suffix: string): T =>
      JSON.parse(readFileSync(`${OUT}/dumps/${dump}${suffix}.json`, "utf8"));
    const pick = read<Pick>("-pick");
    const where = read<Spot[][]>("-spots");
    const context = await browser.newContext({
      viewport: { width: PAGE.width, height: PAGE.height },
      deviceScaleFactor: PAGE.scale,
      isMobile: true,
      hasTouch: true,
      timezoneId: middayZone(),
    });
    try {
      const page = await context.newPage();
      page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
      await player(page);
      await steerCamera(page, REEL_PATCHES);
      await page.clock.install();
      if (pick.battle.kind === "spire") await openLobby(page);
      else await openHub(page);
      await startBattle(page, pick.battle, dump, `${OUT}/dumps`);
      await onlyTheFight(page);
      // The clock stops before the warm-up, so every snapshot arrives 1/FPS
      // apart (scripts/app-store/preview/record.spec.ts).
      await freezeClock(page);
      const track = await cameraFor(page, name, where);
      for (let f = 0; f < WARM; f++) {
        await showSteered(page, f, track[f]);
        await step(page);
      }
      await page.waitForTimeout(1500);
      await assertNoFontFallback(page, dump);
      const frames = where.length - WARM;
      if (stills) {
        mkdirSync(`${OUT}/stills/${dump}`, { recursive: true });
        await film(
          page,
          null,
          frames,
          (p, f) => showSteered(p, WARM + f, track[WARM + f]),
          async (p, f) => {
            if (f % stills === 0)
              await p.screenshot({
                path: `${OUT}/stills/${dump}/${String(f).padStart(3, "0")}.png`,
                clip: PART,
                animations: "allow",
              });
          },
        );
      } else
        await film(
          page,
          `${OUT}/raw/${name}.mp4`,
          frames,
          (p, f) => showSteered(p, WARM + f, track[WARM + f]),
          undefined,
          PART,
        );
      console.log(`${dump}: ${frames} frames (${(frames / FPS).toFixed(1)} s)`);
    } finally {
      await context.close();
    }
  });
