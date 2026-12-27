/**
 * The dream airship's deck (chapter 4, panel 2), from beside it: the rail
 * along the back and round the bow on the right, the wheel on the left, a
 * coil of rope in the middle where you sleep, the mast behind it, and the
 * balloon's belly over it all. The sky and the clouds are heights-dusk's.
 */
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";
import { balloon, onBalloon, rope, type Balloon } from "./heights-balloon";
import { barrel, coil, crate, type Crate } from "./heights-cargo";
import { duskShade, form, groundShade, lampLight } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";
import { planks } from "./heights-planks";
import { along, RAIL_UP, railing, railPoint, type Rail } from "./heights-rail";
import { scaleAt, seen, type Point3, type View } from "./heights-view";
import { wheel } from "./heights-wheel";

const { w: W, h: H } = FRAME;

/** 250 units a metre where the cast stands (z 4.8). */
const VIEW: View = { x: W / 2, eye: 0.95, focal: 1200 };
/** The back rail, and the round of the bow at its right end. */
const SIDE = { away: 7.2, from: -9.4, bow: 3.7, rx: 2.3, rz: 4.4 };

function side(s: number, out = 0): Point3 {
  if (s <= 0)
    return [SIDE.bow + s * (SIDE.bow - SIDE.from), 0, SIDE.away + out];
  const a = (s * Math.PI) / 2;
  return [
    SIDE.bow + (SIDE.rx + out) * Math.sin(a),
    0,
    SIDE.away - SIDE.rz + (SIDE.rz + out) * Math.cos(a),
  ];
}
const steps = (from: number, to: number, by: number) =>
  Array.from(
    { length: Math.floor((to - from) / by) + 1 },
    (_, i) => from + i * by,
  );
const RAIL: Rail = {
  view: VIEW,
  at: side,
  from: -1,
  to: 1,
  balusters: [...steps(-0.99, 0, 0.0205), ...steps(0.05, 0.98, 0.075)],
  posts: [-0.86, -0.62, -0.38, -0.14, 0.12, 0.52],
};

const BALLOON: Balloon = { x: W * 0.5, y: -330, rx: 1320, ry: 462 };
const MAST = { across: 2.95, away: 6.3, up: 2.62, r: 0.07 };
/** The mast's yard: how high, and how far out it reaches on each side (m). A sleeper hangs from it by its feet (the comic puts it there). */
const YARD = { up: 2.4, port: 0.42, bow: 1.02, thick: 0.075 };
const WHEEL = { across: -2.52, away: 5.1 };
/** The coil you sleep on: its foot, and how wide it is. */
export const COIL = { x: W * 0.478, y: 770, w: 330 } as const;
const CRATE: Crate = { across: 4.05, away: 6.0, w: 0.72, h: 0.46, deep: 0.4 };

export function shipDeck(c: Ctx, light: HeightsLight) {
  // The ropes on the far side of the belly first, then the belly.
  for (const [u, s] of [
    [-0.5, -0.74],
    [0.56, 0.3],
  ])
    rope(c, onBalloon(BALLOON, u, 0.86), railPoint(RAIL, s, RAIL_UP), 5, light);
  balloon(c, BALLOON, light);
  planks(
    c,
    {
      view: VIEW,
      floor: [...along(RAIL, 0, 0), [W + 400, H + 60], [-200, H + 60]],
      box: { x: 0, y: 640, w: W, h: H - 640 },
      far: SIDE.away,
      wide: 0.31,
      rows: 15,
      from: -12,
      to: 7,
      joints: -11,
    },
    light,
  );
  railing(c, RAIL, light);
  mast(c, light);
  crate(c, VIEW, CRATE, light);
  const [bx, by] = seen(VIEW, [-4.6, 0, 6.2]);
  barrel(c, bx, by, 0.62 * scaleAt(VIEW, 6.2), light);
  const [wx, wy] = seen(VIEW, [WHEEL.across, 0, WHEEL.away]);
  duskShade(c, (s) => groundShade(s, wx + 20, wy, 90, 90, light));
  wheel(c, wx, wy, 0.42 * scaleAt(VIEW, WHEEL.away), light);
  coil(c, COIL.x, COIL.y, COIL.w, light);
}

/** A mast: a pole, gold bands, a yard near its top, a lamp on an arm. */
function mast(c: Ctx, light: HeightsLight) {
  const m = scaleAt(VIEW, MAST.away);
  const [x, foot] = seen(VIEW, [MAST.across, 0, MAST.away]),
    [, top] = seen(VIEW, [MAST.across, MAST.up, MAST.away]);
  const r = MAST.r * m;
  duskShade(c, (s) => groundShade(s, x, foot, r * 3, 130, light));
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - r, foot);
      p.lineTo(x - r * 0.72, top);
      p.lineTo(x + r * 0.72, top);
      p.lineTo(x + r, foot);
      p.quadraticCurveTo(x, foot + r * 0.7, x - r, foot);
      p.closePath();
    },
    { x: x - r, y: top, w: r * 2, h: foot - top },
    HEIGHTS.wood,
    light,
    { line: 2.6, wood: "upright", grain: 0.9, seed: 61 },
  );
  const band = (y: number, w: number, h: number) =>
    form(
      c,
      (p) => {
        p.beginPath();
        p.roundRect(x - w, y, w * 2, h, 4);
      },
      { x: x - w, y, w: w * 2, h },
      HEIGHTS.gold,
      light,
      { line: 2, grain: 0.2 },
    );
  band(foot - r * 1.4, r * 1.3, r * 0.9);
  const spar = seen(VIEW, [MAST.across, YARD.up, MAST.away])[1],
    half = (YARD.thick * m) / 2;
  const from = x - YARD.port * m,
    to = x + YARD.bow * m;
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(from, spar - half, to - from, half * 2, half);
    },
    { x: from, y: spar - half, w: to - from, h: half * 2 },
    HEIGHTS.wood,
    light,
    { line: 2.4, wood: 0, grain: 0.8, seed: 62 },
  );
  // Its gold caps, and the turns of rope that hold it to the mast.
  for (const end of [from - 3, to - 9])
    form(
      c,
      (p) => {
        p.beginPath();
        p.roundRect(end, spar - half - 2, 12, half * 2 + 4, 4);
      },
      { x: end, y: spar - half - 2, w: 12, h: half * 2 + 4 },
      HEIGHTS.gold,
      light,
      { line: 2, grain: 0.15 },
    );
  for (const k of [-1, 0, 1])
    form(
      c,
      (p) => {
        p.beginPath();
        p.roundRect(x + k * 6 - 3, spar - half - 4, 6, half * 2 + 8, 3);
      },
      { x: x + k * 6 - 3, y: spar - half - 4, w: 6, h: half * 2 + 8 },
      HEIGHTS.rope,
      light,
      { line: 1.8, grain: 0.2 },
    );
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, top - r * 0.7, r * 1.15, 0, Math.PI * 2);
    },
    { x: x - r * 1.2, y: top - r * 2, w: r * 2.4, h: r * 2.4 },
    HEIGHTS.gold,
    light,
    { line: 2.4, grain: 0.15 },
  );
  // The lamp, hung from an arm away from the bow, clear of the yard's sleeper.
  const arm = foot - 1.55 * m,
    lx = x - 58;
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - 64, arm, 64, 8, 3);
    },
    { x: x - 64, y: arm, w: 64, h: 8 },
    HEIGHTS.goldDeep,
    light,
    { line: 2 },
  );
  const lampY = arm + 34;
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(lx - 15, lampY - 20, 30, 40, 9);
    },
    { x: lx - 15, y: lampY - 20, w: 30, h: 40 },
    HEIGHTS.lamp,
    { ...light, side: -1 },
    { line: 2.2, grain: 0.1, round: 0.2 },
  );
  for (const y of [lampY - 24, lampY + 17])
    form(
      c,
      (p) => {
        p.beginPath();
        p.roundRect(lx - 18, y, 36, 9, 3);
      },
      { x: lx - 18, y, w: 36, h: 9 },
      HEIGHTS.goldDeep,
      light,
      { line: 2 },
    );
  lampLight(c, lx, lampY, 17, light);
}
