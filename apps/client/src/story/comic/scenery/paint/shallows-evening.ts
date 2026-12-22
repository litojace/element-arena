/**
 * Driftdock in the evening (chapter 2, panel 14), painted by
 * scripts/story-paint over shallows-marsh.ts's `shallows-dusk`:
 *
 * - `shallows-evening`: the village with the tide in, its boats back on the
 *   water, its lamps coming on;
 * - `shallows-boat`: Captain Barnacle's own boat, in front of the captain;
 * - `shallows-bell-arm` and `shallows-bell`: near, the harbor office's tea
 *   bell, its bracket apart so the bell can swing from `BELL_HOOK`;
 * - `shallows-glow`: a light brightening, for the idol's pearl.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  blob,
  clamp01,
  css,
  fbm,
  ink,
  pen,
  rng,
  texture,
  tone,
  type Ctx,
} from "./brush";
import { DRIFTDOCK } from "./shallows-driftdock";
import { duskFlood, sunRoad } from "./shallows-dusk-sky";
import { DECK_TOP, boardwalk, moorings } from "./shallows-flats";
import { lit, onLayer, relight } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";

import {
  lightsOf,
  rowboat,
  stiltHouse,
  type Rowboat,
} from "./shallows-village";
import { boards, post, slackRope } from "./shallows-wood";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

const evening = (c: Ctx) =>
  relight(c, HY - 200, H, SHALLOWS.duskLight, SHALLOWS.duskShade);

/** A boat on the water: its keel under, its shade and a ripple round it. */
function afloat(c: Ctx, x: number, y: number, s: number, o: Rowboat) {
  blob(c, x + s * 0.04, y + 5, s * 0.5, s * 0.055, SHALLOWS.seaDeep, 0.75);
  c.save();
  c.beginPath();
  c.rect(x - s, y - s, s * 2, s + 1);
  c.clip();
  rowboat(c, x, y + s * 0.07, s, o);
  c.restore();
  const r = rng(o.seed + 90);
  for (let i = 0; i < 7; i++) {
    const w = s * (0.12 + r() * 0.22),
      rx = x + (r() - 0.5) * s * 0.7;
    c.beginPath();
    c.ellipse(rx, y + 2 + r() * s * 0.06, w, 2.4, 0, 0.2, Math.PI - 0.2);
    c.lineWidth = pen(2.6);
    c.strokeStyle = css(SHALLOWS.foam, 0.7);
    c.stroke();
  }
}

/** The fleet, home: [across, waterline, length, its paint]. */
const FLEET: readonly (readonly [number, number, number, Rowboat])[] = [
  [0.345, HY + 96, 150, { band: SHALLOWS.paintSun, tilt: 0.02, seed: 231 }],
  [0.2, HY + 128, 210, { band: SHALLOWS.paintCoral, tilt: -0.02, seed: 221 }],
  [0.61, HY + 84, 128, { band: SHALLOWS.paintSea, tilt: 0.01, seed: 241 }],
];

function driftdockAtDusk(c: Ctx) {
  duskFlood(c);
  sunRoad(c, DECK_TOP + 10, 0.8);
  onLayer(c, (s) => {
    for (const { boat: _home, ...house } of DRIFTDOCK) stiltHouse(s, house);
    for (const [k, y, size, o] of FLEET) afloat(s, W * k, y, size, o);
    boardwalk(s);
    moorings(
      s,
      [0.03, 0.105, 0.18, 0.31, 0.4, 0.49, 0.58, 0.67].map((k) => k * W),
    );
    evening(s);
  });
  for (const house of DRIFTDOCK) {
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

const BOAT_SIZE = { w: 460, h: 170 } as const;
/** The captain's boat, near enough to step into: it goes over the captain. */
function captainsBoat(c: Ctx) {
  afloat(c, BOAT_SIZE.w / 2, 140, 400, {
    band: SHALLOWS.paintBlue,
    tilt: 0,
    seed: 211,
  });
  relight(c, 0, BOAT_SIZE.h, SHALLOWS.duskLight, SHALLOWS.duskShade);
}

const ARM_SIZE = { w: 620, h: 900 } as const;
/** Where on the arm's picture the bell hangs. */
export const BELL_HOOK = { x: 400, y: 196 } as const;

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
  relight(c, 0, 250, SHALLOWS.duskLight, SHALLOWS.duskLight);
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
    "shallows-boat": { ...BOAT_SIZE, scale: DEN_SCALE, paint: captainsBoat },
    "shallows-bell-arm": { ...ARM_SIZE, scale: DEN_SCALE, paint: bellArm },
    "shallows-bell": { ...BELL_SIZE, scale: DEN_SCALE, paint: teaBell },
    "shallows-glow": { ...GLOW_SIZE, scale: DEN_SCALE, paint: glow },
  },
} satisfies ScenerySet;
