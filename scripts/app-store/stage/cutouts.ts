/**
 * The figures of the App Store pictures, each alone on nothing, 2,400 px
 * square: the champions as the game draws them, in a pose, a mood or a skin,
 * and the pets. shots.json names them by these keys (`cut`).
 *
 *   PW_CHROMIUM=<chromium> npx tsx scripts/app-store/stage/cutouts.ts <folder> [keys…]
 *
 * The bosses come from their posters: scripts/boss-posters/cut.ts.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";
import type { CharacterId } from "../../../packages/shared/src/index";
import type { Ctx } from "../compose";
import { FONT_FACES } from "../fonts";
import { actor, petActor, startShot } from "../figures";
import { GRIPS, PETS, POSED } from "./cast";
import { armsAlone } from "./holds";
import { both } from "../../store-art/v8/perform";

const SIDE = 2400;
/** A canvas of one figure: no seams beside it, no strip floor under it. */
const CANVAS = {
  shot: "",
  width: SIDE,
  height: SIDE,
  u: SIDE / 100,
  ipad: false,
  index: 3,
  count: 10,
} as Ctx;
/** One scale for all: a champion's whole drawing (sizes.py's DRAWING), and a
 * pet's box, which in the game too is about three fifths of its champion's. */
const HIGH = 68;
const PET_HIGH = HIGH * 0.6;

/** The logo of the first picture, in its own fonts. */
const WORDMARK = new URL("../wordmark.svg", import.meta.url);

const placed = (id: CharacterId, act: (typeof POSED)[string][1]) =>
  actor(CANVAS, id, { x: 0.5, y: 0.9, h: HIGH, floor: 2, ...act });
/** The cut-out of a figure's gripping paws (GRIPS) is its own and this. */
const GRIP = "-grip";

function drawn(key: string): string {
  if (key.endsWith(GRIP)) {
    const own = key.slice(0, -GRIP.length);
    const [id, act] = POSED[own]!;
    startShot(CANVAS);
    return placed(id, {
      ...act,
      tweak: both(act.tweak ?? ((svg) => svg), armsAlone(GRIPS[own]!)),
    });
  }
  if (key === "wordmark")
    return `<style>${FONT_FACES}</style>${readFileSync(WORDMARK, "utf8").replace("<svg ", '<svg style="margin:10%;overflow:visible" width="80%" ')}`;
  startShot(CANVAS);
  const pet = PETS[key];
  // (No glow: it would end at the cut-out's edge, and hang under the feet.)
  if (pet)
    return petActor(CANVAS, pet, {
      x: 0.5,
      y: 0.77,
      h: PET_HIGH,
      air: 0,
      glow: false,
    });
  const [id, act] = POSED[key]!;
  return placed(id, act);
}

const [folder, ...only] = process.argv.slice(2);
if (!folder) throw new Error("usage: cutouts.ts <folder> [keys…]");
const all = [
  ...Object.keys(POSED),
  ...Object.keys(GRIPS).map((key) => key + GRIP),
  ...Object.keys(PETS),
  "wordmark",
];
const unknown = only.filter((key) => !all.includes(key));
if (unknown.length)
  throw new Error(`no cut-out ${unknown.join(", ")}; it has ${all.join(", ")}`);
mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
try {
  const page = await browser.newPage({
    viewport: { width: SIDE, height: SIDE },
  });
  for (const key of only.length ? only : all) {
    await page.setContent(
      `<body style="margin:0;background:transparent"><div style="position:relative;width:${SIDE}px;height:${SIDE}px;overflow:hidden">${drawn(key)}</div>`,
    );
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `${folder}/${key}.png`,
      omitBackground: true,
    });
    console.log(`cut ${key}`);
  }
} finally {
  await browser.close();
}
