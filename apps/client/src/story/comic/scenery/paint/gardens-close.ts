/**
 * What stands near the eye in a close shot of Inkwell Gardens (chapter 3,
 * panels 2 and 3), by moonlight over the soft garden behind:
 *
 * - `gardens-lantern`: the jetty's stone lantern, out; `-lit`: the last
 *   flame in the gardens, what its light adds; `gardens-flame`: the flame;
 * - `gardens-hedge`: a clipped hedge, near enough to count its leaves, and
 *   the end of it; `-lit`: Duskveil's lantern behind it;
 *   `gardens-held-lantern`: that lantern, held up under its chin.
 */
import { css, hex, rng, type Ctx, type RGB } from "./brush";
import { duskveilLantern, OWN, OWN_FLAME } from "./duskveil-lantern";
import { rod, type Pt } from "./gardens-build";
import { stoneLantern } from "./gardens-lanterns";
import { grown, sprigs } from "./gardens-leaves";
import { GARDEN } from "./gardens-palette";
import { tuft } from "./gardens-plants";
import {
  paintLamplight,
  paintMoonlit,
  type Lamp,
  type Lamps,
  type NightScene,
} from "./night";
import type { ScenePicture } from "./scene-picture";

type Near = Lamps<"near">;

const LANTERN: NightScene<"near"> = {
  w: 1000,
  h: 720,
  daylight(c, lamps) {
    const lamp = stoneLantern(c, 500, 760, 640, 3);
    // (Its light has gone by the picture's edge.)
    lamps.add("near", { ...lamp, reach: 470, halo: 330, pool: undefined });
  },
};

/** A flame in its window, on its own wick, to bend and go out. */
const FLAME: ScenePicture = {
  w: 60,
  h: 90,
  paint(c) {
    const tongue = (w: number, tip: number, col: RGB, a: number) => {
      c.beginPath();
      c.moveTo(30, tip);
      c.bezierCurveTo(30 + w * 0.5, tip + 24, 30 + w, 58, 30, 82);
      c.bezierCurveTo(30 - w, 58, 30 - w * 0.3, tip + 26, 30, tip);
      c.fillStyle = css(col, a);
      c.fill();
    };
    tongue(24, 10, GARDEN.amber, 0.9);
    tongue(16, 26, GARDEN.flame, 1);
    tongue(8, 46, [255, 255, 246], 1);
  },
};

/** The hedge's top at its left end, its right end, and how deep it is. */
const HEDGE = { left: -20, right: 1700, top: 90, back: 44, foot: 452 };

function hedge(c: Ctx) {
  const { left, right, top, back, foot } = HEDGE;
  // Its end is cut square and turns away from us.
  const [dx, dy] = [70, back];
  const at = (x: number, y: number): Pt => [x, y];
  grown(
    c,
    [
      at(right - 4, top),
      at(right + dx, top - dy),
      at(right + dx, foot - dy),
      at(right - 4, foot),
    ],
    5,
    24,
    (v) => 0.2 - v * 0.2,
  );
  grown(
    c,
    [at(left, top), at(right, top), at(right, foot), at(left, foot)],
    2,
    27,
    (v) => 0.62 - v * 0.62,
  );
  sprigs(
    c,
    at(left + dx, top - dy),
    at(right + dx, top - dy),
    22,
    11,
    GARDEN.hedge,
  );
  grown(
    c,
    [
      at(left, top),
      at(left + dx, top - dy),
      at(right + dx, top - dy),
      at(right, top),
    ],
    3,
    24,
    () => 0.82,
  );
  sprigs(c, at(left, top), at(right, top + 4), 27, 7, GARDEN.hedgeLit);
  sprigs(
    c,
    at(right + dx - 4, top - dy + 8),
    at(right + dx - 4, foot - dy - 10),
    22,
    15,
    GARDEN.hedgeDeep,
  );
  // Grass against its foot, where the shears don't reach.
  const r = rng(21);
  for (let x = left; x < right + dx; x += 34) {
    const y = foot + 4 - Math.max(0, ((x - right) / dx) * dy);
    tuft(c, x + r() * 20, y + r() * 8, 20 + r() * 12, Math.floor(r() * 99));
  }
}

const PICTURE = { w: 1840, h: 470 };
/** Duskveil's lantern, low behind the hedge: only its light shows. */
const BEHIND: Lamp = {
  x: 1280,
  y: 30,
  reach: 640,
  power: 1.15,
  halo: 0,
  shine: () => {},
};
const HEDGE_SCENE: NightScene<"near"> = {
  ...PICTURE,
  daylight(c, lamps: Near) {
    hedge(c);
    lamps.add("near", BEHIND);
  },
};

const pair = (name: string, scene: NightScene<"near">) => {
  const { w, h } = scene;
  return {
    [name]: { w, h, paint: (c: Ctx) => void paintMoonlit(c, scene) },
    [`${name}-lit`]: {
      w,
      h,
      paint: (c: Ctx) => void paintLamplight(c, scene, "near"),
    },
  } satisfies Record<string, ScenePicture>;
};

/**
 * Duskveil's lantern held up by its ring, its flame the champion's own and
 * what it throws warm, as in the Lantern Yard (gardens-yard.ts).
 */
const HELD: ScenePicture = {
  w: 200,
  h: 200,
  paint(c) {
    const s = 5;
    c.lineCap = "round";
    c.beginPath();
    c.arc(100, 38, 4 * s, Math.PI, 0);
    rod(c, 2 * s, css(hex(OWN.dark)));
    duskveilLantern(
      c,
      { x: 100, y: 46, s },
      { ...OWN_FLAME, throws: GARDEN.amber, air: 1 },
    );
  },
};

export const CLOSE: Record<string, ScenePicture> = {
  "gardens-held-lantern": HELD,
  ...pair("gardens-lantern", LANTERN),
  "gardens-flame": FLAME,
  ...pair("gardens-hedge", HEDGE_SCENE),
};
