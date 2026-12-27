/**
 * Films "Gone fishing" (Tue 5 Jan) upright to OUT/raw/fishing.mp4, whole: the
 * cast, the wait, the friend walking off, the bite, the game's own fight
 * close-up, the leap, the friend back. fishing-edit.ts cuts the fight short.
 *
 * Sunbara is the page's own player (only they see their line) and plays with
 * the game's own keys. Laid, as the Orb Ball takes lay the ball: when the
 * fish bites, which one the game's draw gives (the Solar Marlin, a Legendary
 * of the day) and the shortest waits the game has between nibbles.
 *
 *   npx playwright test --config scripts/instagram/reels-2-0/playwright.config.ts \
 *     fishing.spec.ts --trace off       (STILLS=<n>: every n-th frame instead)
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { film, step } from "../../app-store/preview/film";
import { FPS, OUT, PART } from "./plan";
import {
  everybodyReady,
  gather,
  openThePlaza,
  stopTheClock,
} from "./plaza-page";
import type { Place, PlazaScene } from "./plaza-scene";

const FRIEND = "Zip";
/** On the dock's inner end, beside the angler (PLAZA_DOCK.stand 2028, 1417). */
const BESIDE: Place = [1978, 1421];
const SCENE: PlazaScene = {
  seconds: 0,
  warm: 1,
  tod: 0.42,
  seed: 3,
  me: "sunbara",
  look: { over: [2050, 1400] },
  people: [{ id: FRIEND, character: "voltkit", from: BESIDE }],
};
/** The film's moments (s). */
const AT = {
  cast: 0.1,
  /** The friend turns its back and strolls off, up the grass. */
  leaves: 3.55,
  bite: 5.05,
  /** After the leap ends: the friend runs back, stops, claps; 😎. */
  back: 0.1,
  clap: 1.55,
  cool: 2.35,
};
/** Off the dock onto the path, then up the grass with its back to us. */
const AWAY: Place[] = [
  [1940, 1405],
  [1896, 1262],
];
const STROLL = 0.38;

/** The picture: its middle, and how close (times the game's nearest). */
type Shot = { x: number; y: number; zoom: number };
const WIDE: Shot = { x: 2042, y: 1375, zoom: 1 };
const LEAP: Shot = { x: 2085, y: 1378, zoom: 1.35 };
const PAIR: Shot = { x: 2030, y: 1380, zoom: 1.2 };

const stills = Number(process.env.STILLS) || 0;

test("fishing", async ({ browser }) => {
  test.setTimeout(3_600_000);
  const { page, context } = await openThePlaza(browser, SCENE);
  try {
    await gather(page, SCENE);
    await everybodyReady(
      page,
      SCENE.people.map((p) => p.character),
    );
    await page.evaluate(() => {
      const w = window as any;
      w.__plazaBiteAfter = 600_000;
      w.__plazaBiteHold = true;
      w.__plazaBubbles = true;
      w.__plazaPosition(2028, 1417);
    });
    await stopTheClock(page, SCENE);

    let shot = { ...WIDE },
      down = false,
      bitten = false,
      leapt: number | null = null,
      waited = "";
    const phases: { t: number; phase: string }[] = [];
    const friend = { hop: [] as number[], leg: 0, clapped: false, cool: false };

    const live = async (f: number) => {
      const t = f / FPS;
      const m = await page.evaluate((id) => {
        const w = window as any,
          fm = w.__plaza.fishingMode,
          b = w.__plazaWorld.bodyOf(id);
        return { phase: fm.phase, fz: fm.fz, fight: fm.fight, x: b.x, y: b.y };
      }, FRIEND);
      if (m.phase !== waited) phases.push({ t, phase: (waited = m.phase) });
      // Into fishing mode before the film, then the cast.
      if (f === -Math.round(0.8 * FPS) || f === Math.round(AT.cast * FPS))
        await page.keyboard.press("e");
      if (f === Math.round(1 * FPS))
        await page.evaluate(() => {
          for (const v of (window as any).__plazaWorld.visitors.values())
            if (v.line) v.line.fish = "solar-marlin";
        });
      if (f >= Math.round(AT.bite * FPS) && !bitten) {
        bitten = true;
        await page.evaluate(() => (window as any).__plazaBiteNow());
      }
      // The "!" stands a moment before the reel.
      const biteAt = phases.find((p) => p.phase === "bite")?.t;
      if (m.phase === "bite" && biteAt !== undefined && t - biteAt >= 0.75)
        await page.keyboard.press(" ");
      if (m.phase === "fight" && m.fight?.result === "going") {
        const want = m.fight.tension < (m.fight.lo + m.fight.hi) / 2;
        if (want !== down) {
          down = want;
          await (want ? page.keyboard.down(" ") : page.keyboard.up(" "));
        }
      } else if (down && m.phase !== "fight") {
        down = false;
        await page.keyboard.up(" ");
      }
      if (m.phase === "leap" && leapt === null) leapt = t;

      // The friend.
      let stick: Place = [0, 0],
        jump = false,
        emote: string | null = null;
      const go = ([x, y]: Place, pace: number): Place | null => {
        const dx = x - m.x,
          dy = y - m.y,
          d = Math.hypot(dx, dy);
        return d < 7 ? null : [(dx / d) * pace, (dy / d) * pace];
      };
      if (leapt === null) {
        const hops = await nibbles(page);
        if (t < AT.leaves && hops > friend.hop.length) {
          friend.hop.push(t);
          jump = true;
        }
        if (t >= AT.leaves && friend.leg < AWAY.length) {
          const way = go(AWAY[friend.leg], STROLL);
          if (way) stick = way;
          else friend.leg++;
        }
      } else {
        const s = t - leapt - 0.9;
        if (s >= AT.back) {
          const goal: Place = m.x < 1925 && m.y < 1395 ? AWAY[0] : BESIDE;
          stick = go(goal, 1) ?? [0, 0];
        }
        if (s >= AT.clap && !friend.clapped) {
          friend.clapped = true;
          emote = "👏";
        }
        if (s >= AT.cool && !friend.cool) {
          friend.cool = true;
          await myEmote(page, "😎");
        }
      }

      // The picture: wide, in for the leap, then on the two of them.
      const want = leapt === null ? WIDE : t - leapt < 1.0 ? LEAP : PAIR;
      // The leap opens already close (a cut from the fight lands on it).
      const k = leapt !== null && t - leapt < 0.05 ? 1 : 0.08;
      shot = {
        x: shot.x + (want.x - shot.x) * k,
        y: shot.y + (want.y - shot.y) * k,
        zoom: shot.zoom + (want.zoom - shot.zoom) * k,
      };
      await page.evaluate(
        ({ shot, fz, id, stick, jump, emote }) => {
          const w = window as any,
            world = w.__plazaWorld;
          w.__plazaLook = [shot.x, shot.y];
          w.__plazaZoomMul = shot.zoom / fz;
          world.input(id, stick[0], stick[1]);
          if (jump) world.jump(id);
          if (emote) world.emote(id, emote, Date.now());
        },
        { shot, fz: m.fz, id: FRIEND, stick, jump, emote },
      );
      if (process.env.FISH_DEBUG && f % 6 === 0)
        console.log(t.toFixed(2), m.phase, Math.round(m.x), Math.round(m.y));
    };

    for (let f = -Math.round(SCENE.warm * FPS); f < 0; f++) {
      await live(f);
      await step(page);
    }
    const folder = `${OUT}/stills/fishing`;
    if (stills) mkdirSync(folder, { recursive: true });
    // Until the reactions are over: how long the fight takes is the game's.
    const seconds = Number(process.env.SECONDS) || 19;
    const frames = await film(
      page,
      stills ? null : `${OUT}/raw/fishing.mp4`,
      Math.round(seconds * FPS),
      async (_, f) => void (await live(f)),
      async (_, f) => {
        if (stills && f % stills === 0)
          await page.screenshot({
            path: `${folder}/${String(f).padStart(4, "0")}.png`,
            clip: PART,
            animations: "allow",
          });
      },
      PART,
    );
    mkdirSync(`${OUT}/raw`, { recursive: true });
    writeFileSync(
      `${OUT}/raw/fishing.json`,
      JSON.stringify({ phases, hops: friend.hop, leapt }, null, 1),
    );
    console.log(
      `fishing: ${frames} frames`,
      JSON.stringify(phases),
      friend.hop,
    );
  } finally {
    await context.close();
  }
});

/** How many nibbles there have been (the FILMED patch counts them). */
const nibbles = (page: Page): Promise<number> =>
  page.evaluate(() => (window as any).__nibbles ?? 0);

/** The page's own player's emote, as their Emote button gives it. */
const myEmote = (page: Page, e: string) =>
  page.evaluate((e) => (window as any).__myEmote(e), e);
