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
import { css, hex, rng, tone, type Ctx, type RGB } from "./brush";
import { duskveilLantern, OWN, OWN_FLAME } from "./duskveil-lantern";
import { rod, stoneBlock, type Pt } from "./gardens-build";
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

/** Where the lantern stands in its picture, and how tall it is. */
const STONE = { x: 500, foot: 760, h: 640 };

/**
 * A flat stone laid on its ridge, over the finial: a copy sits up there, and
 * its pot needs a top wider than its foot.
 */
function capstone(c: Ctx) {
  const s = STONE.h / 100;
  /** A course from `y0` to `y1` up the lantern, its half widths there. */
  const course = (y0: number, y1: number, under: number, over: number): Pt[] =>
    (
      [
        [-over, y1],
        [over, y1],
        [under, y0],
        [-under, y0],
      ] as const
    ).map(([x, y]) => [STONE.x + x * s, STONE.foot - y * s]);
  stoneBlock(c, course(92.4, 98, 9, 11.5), 9, -0.28, 0.04, 2);
  stoneBlock(c, course(98, 103.5, 14.5, 14), 10, 0.14, 0.14, 2);
}

const LANTERN: NightScene<"near"> = {
  w: 1000,
  h: 720,
  daylight(c, lamps) {
    const lamp = stoneLantern(c, STONE.x, STONE.foot, STONE.h, 3);
    capstone(c);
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

/** The hedge's front, its left end clear of the picture's edge, and how deep it is. */
const HEDGE = { left: 44, right: 1700, top: 90, back: 44, foot: 452 };

/** How far its end, cut square, goes back from us. */
const END = 70;

/** Its foot line at `x`, going back round the corner past its front end. */
const footAt = (x: number) =>
  HEDGE.foot - Math.max(0, ((x - HEDGE.right) / END) * HEDGE.back);

/** Its own dark on the ground: deepest under the leaves, gone by the path. */
function hedgeShade(c: Ctx) {
  const { left, right } = HEDGE;
  for (const [below, blur, a] of [
    [38, 15, 0.5],
    [14, 6, 0.75],
  ] as const) {
    c.save();
    c.filter = `blur(${blur}px)`;
    c.beginPath();
    c.moveTo(left, HEDGE.foot - 40);
    c.lineTo(left + 6, HEDGE.foot + below);
    c.lineTo(right, HEDGE.foot + below);
    c.lineTo(right + END + below * 0.6, footAt(right + END) + below * 0.5);
    c.lineTo(right + END, footAt(right + END) - 40);
    c.closePath();
    c.fillStyle = css(tone(GARDEN.hedgeDeep, -0.6), a);
    c.fill();
    c.restore();
  }
}

/**
 * Its foot in the grass, where the shears don't reach: low leaves past the
 * line, then grass in clumps, dark in its shade and lighter where it leans out.
 */
function hedgeFoot(c: Ctx) {
  const { left, right, foot } = HEDGE;
  const corner: Pt = [right + END - 6, footAt(right + END) + 2];
  sprigs(c, [left, foot + 4], [right, foot + 4], 26, 31, GARDEN.hedgeDeep);
  sprigs(c, [right, foot + 4], corner, 24, 33, GARDEN.hedgeDeep);
  const r = rng(21);
  for (const { gap, down, size, light } of [
    { gap: 26, down: 3, size: 24, light: 0.1 },
    { gap: 95, down: 9, size: 34, light: 0.4 },
  ])
    for (let x = left; x < right + END; x += gap * (0.4 + r() * 1.6))
      for (let i = 0, n = 1 + Math.floor(r() * 4); i < n; i++) {
        const at = Math.min(
          Math.max(x + (r() - 0.5) * 46, left + 8),
          right + END - 18,
        );
        tuft(
          c,
          at,
          footAt(at) + down + r() * 8,
          size * (0.5 + r() * 0.8),
          Math.floor(r() * 999),
          light * (0.5 + r()),
        );
      }
}

function hedge(c: Ctx) {
  const { left, right, top, back, foot } = HEDGE;
  const [dx, dy] = [END, back];
  const at = (x: number, y: number): Pt => [x, y];
  hedgeShade(c);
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
  sprigs(c, at(left + 4, top + 12), at(left + 4, foot), 24, 41, GARDEN.hedge);
  sprigs(
    c,
    at(right + dx - 4, top - dy + 8),
    at(right + dx - 4, foot - dy - 10),
    22,
    15,
    GARDEN.hedgeDeep,
  );
  hedgeFoot(c);
}

/** Room under its foot for its shade on the path. */
const PICTURE = { w: 1840, h: 520 };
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
