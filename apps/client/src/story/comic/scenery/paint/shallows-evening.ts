/**
 * Driftdock in the evening (chapter 2, panel 14), painted by
 * scripts/story-paint over shallows-dusk.ts's `shallows-nightfall`:
 *
 * - `shallows-evening`: the village with the tide in, its boats back on the
 *   water, its lamps coming on;
 * - `shallows-boat`: Captain Barnacle's own boat, in front of the captain;
 * - `shallows-bell-arm` and `shallows-bell`: near, the harbor office's tea
 *   bell, its bracket apart so the bell can swing from its hook; both fill
 *   one frame, so they stay together at every panel size;
 * - `shallows-glow`: a light brightening, for the idol's pearl.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  ink,
  texture,
  tone,
  type Ctx,
} from "./brush";
import { DRIFTDOCK } from "./shallows-driftdock";
import { boatOnWater, type Boat } from "./shallows-boats";
import { NIGHTFALL, duskFlood, sunRoad } from "./shallows-dusk-sky";
import { DECK_TOP, boardwalk, moorings } from "./shallows-flats";
import { lit, onLayer, relight, rimLight } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";

import { lightsOf, stiltHouse } from "./shallows-village";
import { boards, post, slackRope, type Pt } from "./shallows-wood";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

const evening = (c: Ctx) =>
  relight(c, HY - 200, H, SHALLOWS.lateLight, SHALLOWS.lateShade);

/** Driftdock's houses with the tide in: their steps go down to the deck. */
const HOUSES = DRIFTDOCK.map(({ boat: _home, ...house }) => ({
  ...house,
  sand: DECK_TOP + 6,
  flooded: true,
}));

/** Where the deck's mooring posts stand, and the turns of rope round each. */
const POSTS = [0.03, 0.105, 0.18, 0.31, 0.4, 0.49, 0.58, 0.67].map(
  (k) => k * W,
);
const cleat = (i: number): Pt => [POSTS[i], DECK_TOP - 44];

/** The fleet, home for the night: [across, waterline, length, the boat]. */
const FLEET: readonly (readonly [number, number, number, Boat])[] = [
  [
    0.61,
    HY + 74,
    138,
    { band: SHALLOWS.paintSea, seed: 241, bow: -1, tied: cleat(6) },
  ],
  [
    0.352,
    HY + 92,
    172,
    { band: SHALLOWS.paintSun, seed: 231, bow: 1, tied: cleat(4) },
  ],
  [
    0.216,
    HY + 118,
    226,
    { band: SHALLOWS.paintCoral, seed: 221, bow: -1, tied: cleat(2) },
  ],
];

function driftdockAtDusk(c: Ctx) {
  duskFlood(c, NIGHTFALL);
  sunRoad(c, DECK_TOP + 10, 0.6, NIGHTFALL);
  onLayer(c, (s) => {
    for (const house of HOUSES) stiltHouse(s, house);
    evening(s);
    // The last of the glow comes from behind and to the left.
    rimLight(s, { dx: 2.6, dy: 1.6, col: SHALLOWS.lateLow, a: 0.6 });
  });
  for (const [k, y, size, o] of FLEET)
    boatOnWater(c, W * k, y, size, o, evening);
  onLayer(c, (s) => {
    boardwalk(s);
    moorings(s, POSTS, { shade: false });
    evening(s);
  });
  for (const house of HOUSES) {
    const { windows, lamp, hem } = lightsOf(house);
    for (const { x, y, s } of windows) {
      // The panes themselves warm up, their bars still dark against them.
      c.save();
      c.beginPath();
      c.rect(x - s, hem, s * 2, s * 2);
      c.clip();
      c.globalCompositeOperation = "screen";
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]) {
        c.beginPath();
        c.rect(
          x - s * 0.3 + i * s * 0.317,
          y - s * 0.46 + j * s * 0.48,
          s * 0.288,
          s * 0.43,
        );
        c.fillStyle = css(SHALLOWS.lampLight, 0.9);
        c.fill();
      }
      c.restore();
      lit(c, x, y, s * 0.12);
    }
    if (lamp) lit(c, lamp.x, lamp.y, lamp.s * 0.34);
  }
}

export const BOAT_SIZE = { w: 460, h: 230 } as const;
/** The captain's boat, near enough to step into: it goes over whoever is in
 *  it, in the light of `top` down to `foot`. */
export function captainsBoat(
  c: Ctx,
  top = SHALLOWS.lateLight,
  foot = SHALLOWS.lateShade,
) {
  boatOnWater(
    c,
    BOAT_SIZE.w / 2,
    132,
    400,
    { band: SHALLOWS.paintBlue, seed: 211, bow: 1, nearSide: true },
    (b) => relight(b, 0, BOAT_SIZE.h, top, foot),
  );
}

const ARM_SIZE = { w: 620, h: 900 } as const;
/** Where in that frame the bell hangs (backdrops/shallows.ts swings it). */
const BELL_HOOK = { x: 400, y: 196 } as const;

function bellArm(c: Ctx) {
  // The office's corner post and wall, from the frame's left edge.
  boards(
    c,
    [
      [-10, -10],
      [150, -10],
      [150, 910],
      [-10, 910],
    ],
    { seed: 501, width: 46, upright: true, paint: SHALLOWS.paintBlue, line: 3 },
  );
  boards(
    c,
    [
      [150, 176],
      [452, 176],
      [452, 208],
      [150, 208],
    ],
    { seed: 502, width: 32, light: 0.06, line: 3 },
  );
  post(c, 168, -40, 910, 58, { seed: 503 });
  slackRope(c, [190, 330], [338, 210], 0, 13);
  evening(c);
}

const BELL_SIZE = { w: 190, h: 250 } as const;
/** The bell, its ring at the picture's top middle; the cord off its clapper. */
function teaBell(c: Ctx) {
  const x = BELL_SIZE.w / 2;
  c.beginPath();
  c.arc(x, 18, 13, 0, Math.PI * 2);
  ink(c, 8, 0.9);
  // The clapper and its cord show below the lip.
  slackRope(c, [x, 150], [x, 236], 0, 6);
  c.beginPath();
  c.arc(x, 162, 13, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.iron);
  c.fill();
  ink(c, 2.6, 0.85);
  const shape = () => {
    c.beginPath();
    c.moveTo(x - 20, 34);
    c.bezierCurveTo(x - 62, 48, x - 42, 118, x - 78, 148);
    c.quadraticCurveTo(x, 172, x + 78, 148);
    c.bezierCurveTo(x + 42, 118, x + 62, 48, x + 20, 34);
    c.closePath();
  };
  shape();
  c.save();
  c.clip();
  texture(c, 0, 20, BELL_SIZE.w, 150, 1, (tx, ty) => {
    const u = (tx - x) / 60;
    const shine = Math.exp(-(((u + 0.42) / 0.16) ** 2));
    const col = tone(
      SHALLOWS.brass,
      0.12 - u * 0.34 + shine * 0.6 + (fbm(tx / 9, ty / 4, 504, 3) - 0.5) * 0.2,
    );
    return [...col, 255] as [number, number, number, number];
  });
  c.restore();
  shape();
  ink(c, 3, 0.85);
  c.beginPath();
  c.moveTo(x - 58, 126);
  c.quadraticCurveTo(x, 146, x + 58, 126);
  ink(c, 2, 0.5);
  relight(c, 0, 250, SHALLOWS.lateLight, SHALLOWS.lateLight);
}

const GLOW_SIZE = { w: 420, h: 420 } as const;
/** A light, round, brightest at its heart, gone before the picture's edge. */
function glow(c: Ctx) {
  const m = GLOW_SIZE.w / 2;
  bloom(c, m, m, m, m, SHALLOWS.pearl, 0.55);
  bloom(c, m, m, m * 0.42, m * 0.42, SHALLOWS.pearl, 0.9);
  texture(c, 0, 0, GLOW_SIZE.w, GLOW_SIZE.h, 1, (x, y) => {
    // Faint rays, uneven, so it shines rather than sits.
    const d = Math.hypot(x - m, y - m) / m;
    const a = Math.atan2(y - m, x - m);
    const ray =
      clamp01(fbm(Math.cos(a) * 4 + 9, Math.sin(a) * 4 + 9, 505, 3) - 0.48) * 3;
    return [...SHALLOWS.pearl, 255 * ray * clamp01(1 - d) ** 2] as [
      number,
      number,
      number,
      number,
    ];
  });
}

export const SHALLOWS_EVENING_SET = {
  id: "shallows-evening",
  pictures: {
    "shallows-evening": {
      w: W,
      h: H,
      scale: DEN_SCALE,
      paint: driftdockAtDusk,
    },
    "shallows-boat": {
      ...BOAT_SIZE,
      scale: DEN_SCALE,
      paint: (c) => captainsBoat(c),
    },
    "shallows-bell-arm": { ...ARM_SIZE, scale: DEN_SCALE, paint: bellArm },
    "shallows-bell": {
      ...ARM_SIZE,
      scale: DEN_SCALE,
      paint(c) {
        c.translate(BELL_HOOK.x - BELL_SIZE.w / 2, BELL_HOOK.y - 6);
        teaBell(c);
      },
    },
    "shallows-glow": { ...GLOW_SIZE, scale: DEN_SCALE, paint: glow },
  },
} satisfies ScenerySet;
