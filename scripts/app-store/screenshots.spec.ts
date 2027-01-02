/**
 * App Store screenshots: real screens of the game (scenes.ts), captured at
 * the iPhone and iPad sizes App Store Connect asks for, then laid out as a
 * marketing set (docs/app-store-screenshots.md): a big headline, a
 * background in the shot's own colour with rays, the game screen tilted in
 * an ink frame, and a champion breaking out of it.
 *
 *   npx playwright test --config scripts/app-store/playwright.config.ts
 *
 * Raw captures go to app-store-screenshots/raw/<device>/, and the designed
 * ones to app-store-screenshots/<device>/: those are the files to upload.
 * FRAME_ONLY=1 lays the raw captures out again without playing the game
 * (to iterate on the design).
 */
import { test } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { SHOTS, page } from "./strip";
import { decodePng } from "../../tests/visual/png";
import { answerPingAtOnce, checkConnectionDot } from "./connection";
import { OUT } from "./out";
import { story } from "./story-scene";
import { party } from "./party-scene";
import { parkPointer } from "./pointer";
import { RAID } from "./raid-choice";
import { myPets, outfit } from "./wardrobe-scene";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import {
  DEVICES,
  INSET,
  IPAD_AGENT,
  SCENES,
  middayZone,
  play,
  player,
  spire,
  type Device,
  type Scene,
} from "./scenes";

/**
 * Each battle at its best moment (owner, 8 Dec: "the best moment of a
 * match, not a quiet one"): the skills that go off in the last ticks
 * before the capture ([player, tick, slot]; the ultimate if no slot), the cast swapped so the set shows
 * more champions (scene's fighter -> this one), and the raid squad on spots
 * clear of the boss so no name sits on it. `__looks` dresses a champion in one
 * of its skins. Read by scenes.ts in the page.
 */
const MOMENTS: Record<string, Record<string, unknown>> = {
  raid: {
    // Offsets from the boss: the player (the camera follows them), Frost,
    // Moss and Hoot.
    // Outside the slam's ring.
    __spots: [
      [-225, 150],
      [110, 235],
      [-290, -50],
      [270, -100],
    ],
    // The player's Sunfire Pillar behind the boss, in Hoot's Mind Maze, with
    // Moss's wing dust on the way. Not Frost's ultimate (Tidefin's
    // Riptide Wave): it lies across the boss, a flat cyan band.
    __casts: [
      [3, 6],
      [0, 11],
      [2, 15, 0],
    ],
    __cast: { pyranda: "cindrake", glacelle: "tidefin", pangrove: "lumoth" },
  },
  duel: {
    __casts: [
      [1, 1],
      [0, 5],
    ],
    __cast: { pyranda: "cindrake" },
    __court: "neon-rooftop",
    // Under the rooftop's water tank, in the open.
    __hold: true,
    __places: [
      [660, 600],
      [900, 560],
    ],
    __looks: {
      cindrake: "cindrake-sunforged",
      glacelle: "glacelle-goldmend",
    },
  },
  teams: {
    // Blaze (Mystowl) lays the Mind Maze round Moss at the first tick
    // (scenes.ts), under Moss's own leaves.
    __casts: [
      [1, 5],
      [3, 9],
    ],
    // In the looks they wear outside the device (stage/stills.ts).
    __cast: {
      pyranda: "voltkit",
      pangrove: "mossloth",
      glacelle: "auralynx",
      mystowl: "halcyra",
    },
    __looks: {
      voltkit: "voltkit-wa-no-kokoro",
      mossloth: "mossloth-wa-no-kokoro",
      auralynx: "auralynx-arirang",
      halcyra: "halcyra-wa-no-kokoro",
    },
    // The Bamboo Dojo, modeled for 2.0; TEAMS_COURT tries another (an id of
    // ARENAS).
    // Clear of the lanterns, screens and planters (DOJO).
    __hold: true,
    __places: [
      [900, 530],
      [650, 520],
      [1010, 440],
      [580, 400],
    ],
    __court: process.env.TEAMS_COURT ?? "classic",
  },
  ffa: {
    // Round the mixing bowl, clear of the cakes (KITCHEN).
    __hold: true,
    __places: [
      [950, 560],
      [680, 620],
      [680, 420],
      [880, 700],
    ],
    // Not Ink's (Shadopus's Kraken Grasp): it drags Blaze onto Ink.
    __casts: [
      [1, 2],
      [3, 4],
      [0, 6],
    ],
    __looks: {
      pyranda: "pyranda-neon-campus",
      coilemur: "coilemur-alma-mexicana",
      shadopus: "shadopus-wa-no-kokoro",
      sunbara: "sunbara-alma-mexicana",
    },
  },
  // The boss hurt but still in his first phase, a minute and a half in.
  spire: {
    __spireUlts: true,
    __underWay: { bossHp: 0.74, seconds: 90 },
    __climbers: ["voltkit", "terradon"],
    __looks: {
      voltkit: "voltkit-sky-pirates",
      terradon: "terradon-wa-no-kokoro",
    },
  },
  // Townsfolk on fixed spots near the player, clear of the game's banner,
  // its Orb Shower line and the shot's stickers (the Plaza's walkers
  // otherwise follow the clock), and its pigeons seeded.
  plaza: {
    __savedFighter: "tidefin",
    __economyPatch: {
      looks: { tidefin: { skin: "tidefin-stars-stripes", stage: 3 } },
    },
    __seed: 7,
    __showerIn: 7 * 60,
    // On the iPhone the player stands further left, so the camera shows
    // the PLAZA MAP board, but not so far that the word on the track comes
    // in under the TODAY button, and clear of the lamp post.
    __standAt: { "iphone-medium": [-60, 0] },
    __folkSpots: {
      Stroller: [80, -60],
      Sightseer: [296, -83],
      Dancer: [-200, -120],
      // Both runway walkers off the top, out of the Orb Shower line.
      "Runway Model": [0, -700],
    },
    // The iPhone's own, round its panned camera: the Stroller out of the
    // fountain and the tabs, the Dancer clear of a lamp post.
    __folkSpotsOn: {
      "iphone-medium": {
        Stroller: [111, -101],
        Dancer: [-165, -110],
        // The runners off the top: one stopped behind the chat button.
        Sprinter: [0, -700],
        Jogger: [0, -700],
      },
    },
    // And the corgi on open paving, off the Sightseer.
    __petSpot: { "iphone-medium": [181, -49], "ipad-13": [95, 50] },
  },
};
/**
 * Then the peak: the battle runs on a few frames at a time and the frame
 * with the most bright, saturated pixels (the ultimates' flash and glow)
 * is kept, unless PICK names one (the frames go to raw/<device>/burst/ to
 * look at; PICK=raid:3,duel:5).
 */
const BURST = 8;
const PICK: Record<string, number> = {
  // Picked by eye from the bursts. The Spire's sunset backdrop outscores
  // the fight: keep the frame where the boss's heart is bared in a burst of
  // light, which both devices draw alike.
  spire: 2,
  // The 2v2: the Skyline Lance's name and its feathers, and the storm over
  // Moss. FFA: a chestnut lands mid-screen.
  teams: 3,
  ffa: 7,
  // The raid's goes with its boss (raid-choice.ts).
  ...(RAID.frame === undefined ? {} : { raid: RAID.frame }),
  ...Object.fromEntries(
    (process.env.PICK ?? "")
      .split(",")
      .filter(Boolean)
      .map((p) => [p.split(":")[0], Number(p.split(":")[1])]),
  ),
};
/** A picture's width to its height. */
function aspectOf(png: Buffer) {
  const { width, height } = decodePng(png);
  return width / height;
}
/** How much of a frame is effects: bright and saturated, or near white. */
function fxScore(png: Buffer) {
  const { width, height, data } = decodePng(png);
  let n = 0;
  for (let y = 0; y < height; y += 4)
    for (let x = 0; x < width; x += 4) {
      const k = (y * width + x) * 4;
      const [r, g, b] = [data[k], data[k + 1], data[k + 2]];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      if ((max > 200 && max - min > 110) || min > 235) n++;
    }
  return n;
}

/** Every scene the set uses, by name. */
const BY_NAME: Record<string, Scene> = Object.fromEntries(
  [...SCENES, spire, outfit, myPets, party, story].map((s) => [s.name, s]),
);

async function captureScene(browser: any, device: Device, scene: Scene) {
  Object.assign(INSET, device.inset);
  const context = await browser.newContext({
    viewport: device.viewport,
    deviceScaleFactor: device.scale,
    // An iPad's web view is a desktop browser with touch (ipad-app-screens.spec.ts).
    isMobile: !device.ipad,
    hasTouch: true,
    ...(device.ipad ? { userAgent: IPAD_AGENT } : {}),
    timezoneId: middayZone(),
  });
  try {
    const page = await context.newPage();
    // A control that is not there says so soon, by name.
    page.setDefaultTimeout(30_000);
    if (device.ipad)
      await page.addInitScript(() =>
        Object.defineProperty(Navigator.prototype, "maxTouchPoints", {
          get: () => 5,
        }),
      );
    await player(page);
    await answerPingAtOnce(page);
    await page.addInitScript((moment) => Object.assign(window, moment), {
      ...MOMENTS[scene.name],
      __device: device.name,
    });
    // A still scene whose look follows chance (the Plaza's pigeons and
    // walkers): the page's Math.random seeded, so every run frames the same.
    if (MOMENTS[scene.name]?.__seed !== undefined)
      await page.addInitScript((seed: number) => {
        let a = seed >>> 0;
        Math.random = () => {
          a = (a + 0x6d2b79f5) >>> 0;
          let t = a;
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }, MOMENTS[scene.name].__seed as number);
    // A scene that follows the quarter-hour clock (the Plaza's Orb Shower,
    // the first minute of each quarter hour): the page's clock moved by
    // under 15 minutes, so it always stands `__showerIn` seconds before the
    // next shower and never in one. Time still runs.
    if (MOMENTS[scene.name]?.__showerIn !== undefined)
      await page.addInitScript((showerIn: number) => {
        const Real = Date,
          quarter = 15 * 60_000,
          now = Real.now(),
          shift = Math.ceil(now / quarter) * quarter - showerIn * 1000 - now;
        class Shifted extends Real {
          constructor(...a: unknown[]) {
            if (a.length) super(...(a as []));
            else super(Real.now() + shift);
          }
          static now() {
            return Real.now() + shift;
          }
        }
        (window as unknown as { Date: DateConstructor }).Date =
          Shifted as unknown as DateConstructor;
      }, MOMENTS[scene.name].__showerIn as number);
    await scene.capture(page);
    // The store build has no beta mark: neither may its screenshots. Nor
    // does a store picture name an amount of coins, or Golden Hour, which the
    // Lobby shows on weekend evenings only.
    await page.addStyleTag({
      content:
        ".beta-tag { display: none !important; } .coin-chip { visibility: hidden !important; } .lobby-golden { display: none !important; }",
    });
    // Only the fights run on in a burst for their peak; a still scene
    // (the Plaza's moved townsfolk too) is one capture, taken at once: the
    // scene waited for its moment (the Plaza's pigeons clear of the people).
    const moment = MOMENTS[scene.name] ?? {};
    if (!moment.__casts && !moment.__spireUlts) {
      await parkPointer(page, `${device.name} ${scene.name}`);
      const clip = await scene.crop?.(page);
      const still = (await page.screenshot({ clip })) as Buffer;
      // No word on the screen in a fallback font (font-fallback.ts).
      await assertNoFontFallback(page, `${device.name} ${scene.name}`);
      return still;
    }
    await assertNoFontFallback(page, `${device.name} ${scene.name}`);
    const frames: Buffer[] = [(await page.screenshot()) as Buffer];
    for (let k = 1; k < BURST; k++) {
      if (scene.name === "spire")
        await page.evaluate(() => (window as any).__spireStep(0.07));
      else await play(page, 2);
      await page.waitForTimeout(60);
      frames.push((await page.screenshot()) as Buffer);
    }
    await checkConnectionDot(page, `${device.name} ${scene.name}`);
    const dir = `${OUT}/raw/${device.name}/burst`;
    mkdirSync(dir, { recursive: true });
    frames.forEach((f, k) => writeFileSync(`${dir}/${scene.name}-${k}.png`, f));
    const scores = frames.map(fxScore);
    const kept = PICK[scene.name] ?? scores.indexOf(Math.max(...scores));
    console.log(`${scene.name}: fx ${scores.join(" ")}, kept ${kept}`);
    return frames[kept];
  } finally {
    await context.close();
  }
}

const only = process.env.SCENES?.split(",");
const devices = process.env.DEVICES?.split(",");
for (const device of DEVICES.filter(
  (d) => !devices || devices.includes(d.name),
))
  for (const [i, shot] of SHOTS.entries()) {
    if (only && !only.includes(shot.scene)) continue;
    test(`${device.name} ${shot.scene}`, async ({ browser }) => {
      const file = `${i + 1}-${shot.scene}.png`;
      const raw = `${OUT}/raw/${device.name}/${file}`;
      mkdirSync(`${OUT}/raw/${device.name}`, { recursive: true });
      let capture: Buffer;
      if (process.env.FRAME_ONLY && existsSync(raw))
        capture = readFileSync(raw);
      else {
        capture = await captureScene(browser, device, BY_NAME[shot.scene]);
        writeFileSync(raw, capture);
      }
      // The stage (stage/make.sh) lays the capture out itself.
      if (process.env.CAPTURE_ONLY) return;
      const [width, height] = [
        device.viewport.width * device.scale,
        device.viewport.height * device.scale,
      ];
      const framing = await browser.newContext({ viewport: { width, height } });
      try {
        const sheet = await framing.newPage();
        await sheet.setContent(
          page({
            shot: `data:image/png;base64,${capture.toString("base64")}`,
            shotAspect: aspectOf(capture),
            width,
            height,
            u: height / 100,
            ipad: width / height < 1.6,
            index: i,
            count: SHOTS.length,
          }),
        );
        await sheet.evaluate(() => document.fonts.ready);
        // The headline, kickers and stickers: every letter in Anton or
        // Archivo (the wordmark's tagline in Barlow), none in a fallback font (font-fallback.ts).
        await assertNoFontFallback(sheet, `${device.name} ${file}`);
        mkdirSync(`${OUT}/${device.name}`, { recursive: true });
        // JPEG: no alpha channel, as App Store Connect asks.
        await sheet.screenshot({
          path: `${OUT}/${device.name}/${file.replace(".png", ".jpg")}`,
          type: "jpeg",
          quality: 92,
        });
      } finally {
        await framing.close();
      }
    });
  }
