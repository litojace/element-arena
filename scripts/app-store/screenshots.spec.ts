/**
 * App Store screenshots: real screens of the game (scenes.ts), captured at
 * the iPhone and iPad sizes App Store Connect asks for, then laid out as a
 * marketing set (docs/app-store-screenshots.md): a big headline, a
 * background in the shot's own colour with rays, the game screen tilted in
 * its device, and two champions as stickers beside it.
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
import { SHOTS, page } from "./compose";
import { SHOTS_V7, pageV7 } from "../store-art/v7/shots";
import { decodePng } from "../../tests/visual/png";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import {
  DEVICES,
  INSET,
  IPAD_AGENT,
  SCENES,
  middayZone,
  pets,
  play,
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
    __ults: [
      [0, 4],
      [1, 7],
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
  // its bolts in colour. FFA: Chestnut Storm's, its burst mid-screen.
  teams: 5,
  ffa: 4,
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
  [...SCENES, spire, shop, pets].map((s) => [s.name, s]),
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
    if (device.ipad)
      await page.addInitScript(() =>
        Object.defineProperty(Navigator.prototype, "maxTouchPoints", {
          get: () => 5,
        }),
      );
    await player(page);
    await page.addInitScript(
      (moment) => Object.assign(window, moment),
      MOMENTS[scene.name] ?? {},
    );
    await scene.capture(page);
    // The store build has no beta mark: neither may its screenshots.
    await page.addStyleTag({
      content: ".beta-tag { display: none !important; }",
    });
    // No word on the screen in a fallback font (font-fallback.ts).
    await assertNoFontFallback(page, `${device.name} ${scene.name}`);
    if (!(scene.name in MOMENTS)) return (await page.screenshot()) as Buffer;
    const frames: Buffer[] = [(await page.screenshot()) as Buffer];
    for (let k = 1; k < BURST; k++) {
      if (scene.name === "spire")
        await page.evaluate(() => (window as any).__spireStep(0.07));
      else await play(page, 2);
      await page.waitForTimeout(60);
      frames.push((await page.screenshot()) as Buffer);
    }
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

/**
 * The frame round each screen: v7, the sticker squad (owner's pick, 9 Dec;
 * store-art/v7/shots.ts). STYLE=v4 lays out the earlier panorama set
 * (compose.ts) instead. Both use the same nine scenes in the same order.
 */
const V4 = process.env.STYLE === "v4";
const layout = V4 ? page : pageV7;
if (SHOTS.map((s) => s.scene).join() !== SHOTS_V7.map((s) => s.scene).join())
  throw new Error("the v7 shots must use the same scenes, in order");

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
          layout({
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
        // The headline and kicker: every letter in Anton (v4: Archivo
        // bubbles, the wordmark's tagline in Barlow), none in a fallback
        // font (font-fallback.ts).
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
