/**
 * The dream airship's rail (chapter 4, panel 1): the corner of the deck you
 * wake on, in front of the view. A level deck of plum planks inside a
 * gold-lined rail that rounds off at the bow, a stay up to the balloon,
 * and a crate for a small sleeper (the comic puts it
 * there; the picture is empty). All of it by one perspective
 * (heights-view.ts).
 */
import { css, ink, pen, type Ctx } from "./brush";
import { crate, crateLid, type Crate } from "./heights-cargo";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";
import { along, RAIL_UP, railing, railPoint, type Rail } from "./heights-rail";
import { planks } from "./heights-planks";
import type { Point3, View } from "./heights-view";

/** The picture's size, in the frame's units. */
export const RAIL_SIZE = { w: 1000, h: 900 } as const;

const VIEW: View = { x: 1150, eye: 1.6, focal: 1200 };
const CRATE: Crate = { across: -4.14, away: 5.3, w: 0.78, h: 0.5, deep: 0.42 };
/** The middle of its lid, where a sleeper's feet go (picture units). */
export const CRATE_LID = crateLid(VIEW, CRATE);

/** The bow's round: where the straight side ends, and its two radii. */
const BOW = { across: -3.9, away: 3.2, rx: 2.7, rz: 2.8 };
/** Where the rail stands, on the deck: `s` -1..0 along the side, 0..1
 *  round the bow, 1..2 back past the eye. */
function side(s: number, out = 0): Point3 {
  if (s <= 0) return [BOW.across + s * 4, 0, BOW.away + BOW.rz + out];
  if (s > 1) return [BOW.across + BOW.rx + out, 0, BOW.away - (s - 1) * 1.6];
  const a = (s * Math.PI) / 2;
  return [
    BOW.across + (BOW.rx + out) * Math.sin(a),
    0,
    BOW.away + (BOW.rz + out) * Math.cos(a),
  ];
}
const BALUSTERS: number[] = [];
for (let s = -0.94; s < 0.94; s += s < 0 ? 0.115 : 0.105) BALUSTERS.push(s);
const RAIL: Rail = {
  view: VIEW,
  at: side,
  from: -1,
  to: 2,
  balusters: BALUSTERS,
  posts: [0.06, 0.7],
};

export function shipRail(c: Ctx, light: HeightsLight) {
  const stayAt = railPoint(RAIL, -0.32, RAIL_UP);
  stay(c, stayAt, light);
  planks(
    c,
    {
      view: VIEW,
      floor: [...along(RAIL, 0, 0), [-300, 1700]],
      box: { x: -20, y: 780, w: 860, h: 140 },
      far: BOW.away + BOW.rz,
      wide: 0.26,
      rows: 9,
      from: -9,
      to: 0,
      joints: -7,
    },
    light,
  );
  railing(c, RAIL, light);
  lashing(c, stayAt, light);
  crate(c, VIEW, CRATE, light);
}

/** A rope from the rail up to the balloon, out of the picture. */
function stay(c: Ctx, [x, y]: readonly [number, number], light: HeightsLight) {
  const lean = 92,
    top = -20;
  const line = () => {
    c.beginPath();
    c.moveTo(x, y + 4);
    c.lineTo(x - lean, top);
  };
  line();
  ink(c, 12, 0.85);
  line();
  c.lineWidth = pen(9);
  c.strokeStyle = css(lit(HEIGHTS.rope, -0.15, light));
  c.stroke();
  // The rope's lay.
  for (let k = 0; k < 60; k++) {
    const t = k / 60;
    const px = x - lean * t,
      py = y - (y - top) * t;
    c.beginPath();
    c.moveTo(px - 4, py + 2);
    c.lineTo(px + 3, py - 5);
    c.lineWidth = pen(1.8);
    c.strokeStyle = css(HEIGHTS.ropeDeep, 0.8);
    c.stroke();
  }
}

/** The stay's turns round the rail, where it is made fast. */
function lashing(
  c: Ctx,
  [x, y]: readonly [number, number],
  light: HeightsLight,
) {
  for (let k = 0; k < 4; k++) {
    c.beginPath();
    c.ellipse(x - 12 + k * 9, y + 8, 5, 20, 0.12, 0, Math.PI * 2);
    c.fillStyle = css(lit(HEIGHTS.rope, 0.25 - k * 0.12, light));
    c.fill();
    ink(c, 2, 0.75);
  }
}
