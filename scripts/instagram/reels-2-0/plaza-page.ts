/**
 * The game's Plaza, opened to be filmed (README.md here): only its picture,
 * its camera steered by the shot, and the shot's people walked through it.
 */
import { expect, type Browser, type Page } from "@playwright/test";
import { ORB_SHOWER } from "../../../packages/shared/src/plaza";
import { PLAZA_BALL_RULES } from "../../../packages/shared/src/plaza-ball";
import { openPlaza } from "../../../tests/visual/helpers";
import { steerCamera, type Patches } from "../../app-store/preview/battles";
import { player } from "../../app-store/scenes";
import { PAGE } from "./plan";
import {
  DOCK,
  FISHING_FILMED,
  baitTheHook,
  listen,
  playsAs,
  showTheCard,
} from "./plaza-angler";
import { BALL_FILMED } from "./plaza-ball";
import type { PlazaScene, Visitor } from "./plaza-scene";
import { seeded, stopClockAt } from "./repeatable";

/** How far left of the picture's middle the one who watches stands (px). */
const ASIDE = 430;

const FILMED: Patches = {
  "plaza/plaza-surround.ts": [
    [
      "Math.min(base * 1.8, 1.5)",
      "2",
      "nearer than a player may zoom, for a picture this tall",
    ],
  ],
  "plaza/plaza-scene.ts": [
    [
      "cam.x += (want.x - cam.x) * camK(5);",
      "if (window.__plazaLook) cam = { x: window.__plazaLook[0], y: window.__plazaLook[1] }; else cam.x += (want.x - cam.x) * camK(5);",
      "the camera's x",
    ],
    [
      "cam.y += (want.y - cam.y) * camK(5);",
      "if (!window.__plazaLook) cam.y += (want.y - cam.y) * camK(5);",
      "the camera's y",
    ],
    [
      "const fzWant = frame ? frame.z / zBase : 1;",
      "const fzWant = window.__plazaCloser ?? 1; fz = fzWant; Z = zBase * fz;",
      "the zoom fishing puts on top, out to the whole pond",
    ],
    [
      "const tagA = photo ? 1 :",
      "const tagA = true ? 0 :",
      "the names over heads",
    ],
    // Its words and pictures would lie over whoever stands behind.
    [
      "drawPlazaBubble(g, b, ny - 26 - lift);",
      "",
      "the bubble over whoever plays an emote",
    ],
    // Several at once lie over each other and over the costumes. It is the last
    // thing the dance starts.
    [
      "b.dance = PLAZA.emoteSeconds;",
      "b.dance = PLAZA.emoteSeconds; return;",
      "the celebration a dance plays",
    ],
    // They crowd the square and draw the eye off whoever runs there.
    ["{ length: 9 },\n    (", "{ length: 0 },\n    (", "the square's pigeons"],
    ["if (!flock && ", "if (false && ", "the wild birds that fly over"],
    [
      "c: pick(ORB_COLORS)",
      "c: ORB_COLORS[id % ORB_COLORS.length]",
      "an orb's colour, the same in every take",
    ],
    // The corgi trots through anybody's story: it stays off the map.
    [
      "if (PET.wait > 0) {",
      "PET.x = -1000; if (PET.wait > 0) {",
      "the square's corgi",
    ],
    // The game walks the five nearest you on their legs; in a film nobody is
    // "you", and everybody in the picture is near.
    [
      "const FULL_FX_NEAREST = 5;",
      "const FULL_FX_NEAREST = 40;",
      "how many walk on their legs",
    ],
  ],
};

/**
 * A quarter past, this far (ms) into its Orb Shower as the shot opens; or five
 * minutes on, clear of any.
 */
const SHOWER = 20_000;
const QUARTER = Math.floor(Date.UTC(2026, 11, 26, 18) / ORB_SHOWER.everyMs);
const clockAt = ({ orbs, warm }: PlazaScene) =>
  QUARTER * ORB_SHOWER.everyMs + (orbs ? SHOWER - warm * 1000 : 300_000);

export async function openThePlaza(browser: Browser, scene: PlazaScene) {
  const context = await browser.newContext({
    viewport: { width: PAGE.width, height: PAGE.height },
    deviceScaleFactor: PAGE.scale,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await seeded(page, scene.seed);
  await player(page);
  if (scene.angler) await playsAs(page, scene.angler);
  await steerCamera(page, FILMED, BALL_FILMED, FISHING_FILMED);
  await page.clock.install({ time: clockAt(scene) - 120_000 });
  await openPlaza(page);
  // The card of a catch stays for showTheCard; no other shot opens one.
  await page.addStyleTag({
    content: `body *:not(:has(#pz-cv)):not(#pz-cv, #pz-catch, #pz-catch *) { visibility: hidden !important; }
      #pz-cv { visibility: visible !important; }`,
  });
  if (scene.angler) await showTheCard(page);
  await page.evaluate((zoom) => {
    const { setZoom, zoomRange } = (window as any).__plaza;
    setZoom(zoom / zoomRange().base);
  }, scene.zoom);
  return { page, context };
}

/** Puts the shot's people in, once the clock stands still, and nobody else. */
export async function gather(page: Page, scene: PlazaScene) {
  const [x, y] =
    "over" in scene.look ? scene.look.over : scene.look.watchedFrom;
  const watch = scene.angler ? DOCK : [x - ASIDE, y];
  await page.evaluate(
    ({ people, watch, tod, ball, seed, rules }) => {
      const w = window as any,
        world = w.__plazaWorld;
      w.__plaza.setTod(tod);
      w.__plazaPosition(watch[0], watch[1]);
      w.__plaza.place({ x: watch[0], y: watch[1], vx: 0, vy: 0 });
      for (const { id, character, skin, from } of people as Visitor[]) {
        const profile = {
          name: id,
          title: null,
          titleColor: null,
          level: 9,
          character,
          skin: skin ? { skin } : null,
        };
        world.join(id, `acct-${id}`, profile, Date.now(), rules);
        Object.assign(world.bodyOf(id), { x: from[0], y: from[1] });
      }
      // The Plaza would send its own townsfolk in, in outfits.
      world.syncFolk = () => {};
      world.random = w.__chance(seed);
      for (const copy of world.copies.values()) {
        copy.folk = [];
        // Only the shot's own orbs fall (plaza-direct.ts).
        Object.defineProperty(copy, "nextOrbAt", {
          get: () => Infinity,
          set: () => {},
        });
        const { match } = copy.pitch;
        match.bots = [];
        if (ball)
          Object.assign(match.ball, { x: ball[0], y: ball[1], vx: 0, vy: 0 });
      }
    },
    {
      people: scene.people,
      watch,
      tod: scene.tod,
      ball: scene.ball,
      seed: scene.seed,
      rules: PLAZA_BALL_RULES,
    },
  );
  if (!scene.angler) return;
  await baitTheHook(page, scene.angler);
  await listen(page);
}

/**
 * Waits until everybody's legs are painted from every side (asking has them
 * painted), so that nobody turns into a picture without legs mid-shot.
 */
export const everybodyReady = (page: Page, { people, angler }: PlazaScene) =>
  expect
    .poll(
      () =>
        page.evaluate(
          (who) => {
            const { gaitStrip } = (window as any).__plaza;
            return who.filter(({ character, skin }) =>
              ["down", "left", "up"].some(
                (view) => !gaitStrip(character, view, [0], { skin }),
              ),
            );
          },
          [
            ...people.map(({ character, skin }) => ({
              character,
              skin: skin ? { skin } : null,
            })),
            ...(angler ? [{ character: angler.character, skin: null }] : []),
          ],
        ),
      { timeout: 300_000 },
    )
    .toEqual([]);

/** Stops the clock at the scene's own time, `warm` seconds before it opens. */
export async function stopTheClock(page: Page, scene: PlazaScene) {
  await stopClockAt(page, clockAt(scene));
}
