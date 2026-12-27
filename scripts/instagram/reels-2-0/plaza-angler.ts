/**
 * The one who fishes in a shot of the Plaza (plaza-scene.ts, README.md here).
 * Only the one who plays can: so in such a shot that is who we film. The game
 * casts, waits, lets it bite and brings it in by its own code; we press the
 * button, choose the fish, and leave the reeling out.
 */
import type { Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PLAZA_DOCK } from "../../../packages/shared/src/plaza";
import type { Patches } from "../../app-store/preview/battles";
import { isDue, type Angler, type Place } from "./plaza-scene";
import type { FishingTold } from "./plaza-heard";

/** The game's own name for whoever plays (tests/visual/harness/plaza-sim.ts). */
const ME = "local";
/** The Plaza opens the fishing this long before the cast (s). */
const SITS = 0.4;
/** Where fishing is done from. */
export const DOCK: Place = [PLAZA_DOCK.stand.x, PLAZA_DOCK.stand.y];

export const FISHING_FILMED: Patches = {
  "plaza/plaza-fishing.ts": [
    [
      'set("fight");',
      "land();",
      "the reeling in, a screen of its own, before a fish leaps",
    ],
  ],
  "plaza/plaza-scene.ts": [
    // Nobody else in the Reel has one.
    ["me: !!b.me && !photo,", "me: false,", "the ring round whoever plays"],
  ],
  // Held up for as long as it takes to see what it is; its sparkles leave when
  // the game's do.
  "plaza/plaza-leap.ts": [
    ["HOLD = 0.4,", "HOLD = 3,", "how long a catch is held up before its card"],
    ["t / LEAP_SECONDS), 0.1", "t / 1.1), 0.1", "how long its sparkles last"],
  ],
};

/** Before the page opens: whoever plays plays this champion. */
export const playsAs = (page: Page, { character }: Angler) =>
  page.addInitScript((id) => {
    (window as any).__savedFighter = id;
  }, character);

/** What it catches, and that it bites only when we say. */
export const baitTheHook = (page: Page, { fish }: Angler) =>
  page.evaluate(
    ({ me, fish }) => {
      const w = window as any,
        world = w.__plazaWorld;
      w.__plazaBiteAfter = 600_000;
      world.land = () => {
        world.visitors.get(me).line = null;
        return { ok: true, fish, perfect: false };
      };
    },
    { me: ME, fish },
  );

/** Presses the game's own key for the button beside you. */
const press = (page: Page) =>
  page.evaluate(() => {
    const at = document.getElementById("pz-cv")!;
    for (const type of ["keydown", "keyup"])
      at.dispatchEvent(new KeyboardEvent(type, { key: "e", bubbles: true }));
  });

/** Called once before every frame: does what is due on it. */
export async function fishOn(
  page: Page,
  angler: Angler,
  t: number,
  dt: number,
) {
  const { casts, bites, reels } = angler;
  if ([casts - SITS, casts, reels].some((at) => isDue(at, t, dt)))
    await press(page);
  if (isDue(bites, t, dt))
    await page.evaluate(() => (window as any).__plazaBiteNow());
}

const SRC = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../apps/client/src",
);
/** From now on, keeps what the Plaza tells its ears about the fishing. */
export const listen = (page: Page) =>
  page.evaluate(async (src) => {
    const w = window as any;
    w.__fishingHeard = [];
    const { FishingAudio } = await import(
      `/@fs${src}/game-audio/fishing-audio.ts`
    );
    const { observe } = FishingAudio.prototype;
    FishingAudio.prototype.observe = function (moment: unknown) {
      w.__fishingHeard.push({ t: Date.now(), fn: "fishing", moment });
      return observe.call(this, moment);
    };
  }, SRC);

/** What it was told, timed from `from` (the page's clock, ms). */
export const heardFishing = (page: Page, from: number) =>
  page.evaluate(
    (from) =>
      (window as any).__fishingHeard
        .map((h: { t: number }) => ({ ...h, t: h.t - from }))
        .filter((h: { t: number }) => h.t >= 0),
    from,
  ) as Promise<FishingTold[]>;
