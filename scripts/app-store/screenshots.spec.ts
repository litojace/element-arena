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
import { test, type BrowserContext, type Page } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { STORY_MODE_ON } from "../../apps/client/src/story/story-flag";
import { SHOTS, page } from "./compose";
import { decodePng } from "../../tests/visual/png";
import { answerPingAtOnce, checkConnectionDot } from "./connection";
import { parkPointer } from "./pointer";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import {
  DEVICES,
  INSET,
  IPAD_AGENT,
  SCENES,
  middayZone,
  pets,
  play,
  roulette,
  player,
  shop,
  spire,
  type Device,
  type Scene,
} from "./scenes";

export const OUT = "app-store-screenshots";

/**
 * Each battle at its best moment (owner, 8 Dec: "the best moment of a
 * match, not a quiet one"): the ultimates that go off in the last ticks
 * before the capture ([player, tick]), the cast swapped so the set shows
 * more champions (scene's fighter -> this one), and the raid squad on spots
 * clear of the boss so no name sits on it. Read by scenes.ts in the page.
 */
const MOMENTS: Record<string, Record<string, unknown>> = {
  raid: {
    // Offsets from the boss: the player (the camera follows them), Frost,
    // Moss and Hoot.
    __spots: [
      [-300, 170],
      [40, 230],
      [-380, -110],
      [360, -130],
    ],
    // Not Frost's (Tidefin's Riptide Wave): it rolls up from the bottom
    // and lies across the boss in every frame, a flat cyan band that read
    // as a glitch.
    __ults: [
      [0, 4],
      [2, 10],
      [3, 13],
      [4, 13],
    ],
    __cast: { pyranda: "wombolder", glacelle: "tidefin", pangrove: "lumoth" },
  },
  duel: {
    __ults: [
      [1, 1],
      [0, 5],
    ],
    __cast: { pyranda: "cindrake" },
  },
  teams: {
    __ults: [
      [2, 2],
      [1, 4],
      [3, 6],
      [0, 8],
    ],
    __cast: { pyranda: "voltkit", glacelle: "halcyra" },
  },
  ffa: {
    __ults: [
      [1, 2],
      [2, 4],
      [3, 6],
      [0, 8],
    ],
  },
  spire: { __spireUlts: true },
  // Townsfolk on fixed spots near the player, clear of the game's banner,
  // its Orb Shower line and the shot's stickers (the Plaza's walkers
  // otherwise follow the clock), and its pigeons seeded.
  plaza: {
    __seed: 7,
    __showerIn: 7 * 60,
    // On the iPhone the player stands further left, so the camera shows
    // the PLAZA MAP board clear of the headline (round 9).
    __standAt: { "iphone-medium": [-265, 0] },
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
  // its first ultimate: keep the frame with the Sunfire Pillar's name.
  spire: 1,
  // The brightest 2v2 frame is a white flash; keep Skyline Lance's, with
  // its bolts in colour. FFA: the frame after Chestnut Storm's name, its
  // burst mid-screen (frame 4 shows the name, but a rival's health bar,
  // drawn over the battle, crosses it).
  teams: 5,
  ffa: 5,
  // The raid: Lumiwick whole with its flame pillar going up; the iPad's
  // brightest frame had Mind Maze's eye over the boss's head.
  raid: 6,
  ...Object.fromEntries(
    (process.env.PICK ?? "")
      .split(",")
      .filter(Boolean)
      .map((p) => [p.split(":")[0], Number(p.split(":")[1])]),
  ),
};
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
  [...SCENES, spire, shop, pets, roulette].map((s) => [s.name, s]),
);

/**
 * The harness is a development build, where story screens are allowed; the
 * store build has none while STORY_MODE_ON is off (story-flag.ts), so
 * neither may its screenshots. Serves the flag as that build has it, and
 * returns the check that it was, and that no word of Story shows.
 */
async function asStoreBuild(context: BrowserContext) {
  let served = 0;
  if (!STORY_MODE_ON)
    await context.route(/\/story\/story-flag\.ts(\?|$)/, (route) => {
      served++;
      return route.fulfill({
        contentType: "text/javascript",
        body: "export const STORY_MODE_ON = false;\nexport const storyScreensAllowed = () => false;\n",
      });
    });
  return async (page: Page, where: string) => {
    if (STORY_MODE_ON) return;
    if (!served)
      throw new Error(
        `${where}: story-flag.ts was never asked for; did it move?`,
      );
    const words = await page.evaluate(() => document.body.innerText);
    if (/\bstory\b/i.test(words))
      throw new Error(`${where}: Story shows, and players do not have it yet`);
  };
}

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
    const checkStoreBuild = await asStoreBuild(context);
    const page = await context.newPage();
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
    await checkStoreBuild(page, `${device.name} ${scene.name}`);
    // The store build has no beta mark: neither may its screenshots.
    await page.addStyleTag({
      content: ".beta-tag { display: none !important; }",
    });
    // Only the fights run on in a burst for their peak; a still scene
    // (the Plaza's moved townsfolk too) is one capture, taken at once: the
    // scene waited for its moment (the Plaza's pigeons clear of the people).
    const moment = MOMENTS[scene.name] ?? {};
    if (!moment.__ults && !moment.__spireUlts) {
      await parkPointer(page, `${device.name} ${scene.name}`);
      const still = (await page.screenshot()) as Buffer;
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
