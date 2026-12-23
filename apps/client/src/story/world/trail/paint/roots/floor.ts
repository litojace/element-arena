/**
 * The ground under the finale's trail: trodden earth from the tunnel's mouth
 * to the hall's far side, and the round paved floor two of its stops stand
 * on, sunk in the earth and worn bare in the middle.
 */
import {
  clamp01,
  fbm,
  grain,
  hash01,
  mix,
  rng,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { bedded } from "../../../../comic/scenery/paint/roots-hall";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { mossOf } from "../../../../comic/scenery/paint/roots-court-ground";
import { depthScale } from "../trail-camera";
import { SHOWN_H, type TrailFrame } from "../trail-frame";
import {
  COURT,
  CUT,
  FOOT,
  OPENS,
  edgeAt,
  footAt,
  fromTrail,
  inUnits,
  litAt,
  outOn,
  roomAt,
  standingAt,
} from "./place";

const near1 = (k: number) => Math.max(-1, Math.min(1, k));

/** The paving: how far out its slabs begin, and how many rings of them. */
const RINGS = { from: 0.34, count: 4 } as const;
/** Slabs in the innermost ring, and how many more in each next one. */
const SLABS = { first: 11, more: 5 } as const;
/** How far its stone has taken the earth's color. */
const SUNK = 0.42;

/** The paved floor's color at (x, y), and how much of it shows (0 to 1). */
function pavedAt(x: number, y: number): { col: RGB; shows: number } {
  const out = outOn(x, y);
  if (out < RINGS.from || out > 1) return { col: ROOTS.earth, shows: 0 };
  const deep = (out - RINGS.from) / (1 - RINGS.from);
  const ring = Math.min(RINGS.count - 1, Math.floor(deep * RINGS.count));
  const across = deep * RINGS.count - ring;
  const turn =
    Math.atan2((y - COURT.y) / COURT.ry, (x - COURT.x) / COURT.rx) /
      (Math.PI * 2) +
    0.5;
  const many = SLABS.first + ring * SLABS.more;
  const at = turn * many + (ring % 2) * 0.5;
  const n = Math.floor(at) % many;
  const along = at - Math.floor(at);
  // A joint is as wide wherever it is: in units, not in parts of a slab.
  const round = (Math.PI * 2 * out * COURT.rx * 0.66) / many;
  const toJoint = Math.min(
    Math.min(along, 1 - along) * round,
    Math.min(across, 1 - across) * ((COURT.rx * 0.5) / RINGS.count),
  );
  const own = hash01(ring * 41 + n, 7) - 0.5;
  const pits = fbm(x / 9, y / 6, 1311 + (n % 5), 4) - 0.5;
  const stain = fbm(x / 60, y / 34, 1313, 3) - 0.5;
  const buried = clamp01(
    (fbm(x / 120, y / 62, 1317, 4) -
      0.5 +
      clamp01((0.46 - out) / 0.12) * 0.4 +
      clamp01((out - 0.88) / 0.12) * 0.4) *
      6 -
      0.35,
  );
  const joint = clamp01((toJoint - 1) / 2.2);
  const col = litAt(
    mix(ROOTS.sand, ROOTS.earth, SUNK),
    mix(ROOTS.barkLit, ROOTS.sand, 0.45),
    ROOTS.sandDeep,
    near1(own * 0.7 + pits * 0.8 + stain * 0.7 + (joint < 1 ? -0.5 : 0.05)),
    x,
    y,
  );
  return {
    col: mix(
      litAt(ROOTS.earthDeep, ROOTS.earth, ROOTS.earthDeep, 0, x, y),
      col,
      joint,
    ),
    shows: 1 - buried,
  };
}

/** Trodden earth, dark along the wall's foot and where it nears the eye. */
function earthAt(x: number, y: number): RGB {
  const clods = fbm(x / 23, y / 10, 1321, 4) - 0.5;
  const grit = fbm(x / 5, y / 3, 1323, 2) - 0.5;
  const patch = fbm(x / 210, y / 70, 1325, 3) - 0.5;
  const col = litAt(
    ROOTS.earth,
    ROOTS.earthLit,
    ROOTS.earthDeep,
    near1(clods * 0.9 + grit * 0.45 + patch * 0.9 + 0.06),
    x,
    y,
  );
  const foot = clamp01(1 - (y - footAt(x)) / 30) * 0.6;
  const near = clamp01((y - SHOWN_H + 110) / 150) * 0.34;
  return mix(col, ROOTS.earthDeep, Math.max(foot, near));
}

/** Where the wall behind the floor begins. */
const MOUTH = CUT.from + 60;

/** The floor from the mouth to the picture's end. */
export function caveFloor(c: Ctx, frame: TrailFrame) {
  const { w } = frame;
  c.beginPath();
  c.moveTo(edgeAt(FOOT), FOOT);
  for (let y = FOOT; y >= footAt(MOUTH); y -= 6) c.lineTo(edgeAt(y), y);
  for (let x = MOUTH; x < w; x += 8) c.lineTo(x, footAt(x));
  c.lineTo(w, footAt(w));
  c.lineTo(w, FOOT);
  c.closePath();
  const top = 370;
  grain(
    c,
    { x: CUT.from, y: top, w: w - CUT.from, h: FOOT - top },
    1.5,
    (x, y) => {
      const earth = earthAt(x, y);
      const { col, shows } = pavedAt(x, y);
      return shows ? mix(earth, col, shows) : earth;
    },
  );
  mossPatches(c, w);
  crumbs(c, w);
}

/** Moss where nobody treads: by the walls, and out in front. */
function mossPatches(c: Ctx, w: number) {
  const r = rng(1335);
  const tufts: { x: number; y: number; s: number; k: number }[] = [];
  for (let i = 0; i < 80000; i++) {
    const x = 1300 + r() * (w - 1320);
    const back = r() < 0.4;
    const y = back ? footAt(x) + 8 + r() * 46 : SHOWN_H - 96 + r() * 92;
    if (fbm(x / 92, y / 40, 1337, 3) < 0.69) continue;
    if (outOn(x, y) < 0.98) continue;
    tufts.push({ x, y, s: (1.2 + r() * 1.5) * depthScale(y), k: r() });
  }
  // The two rooms' light differs: each tuft is painted in its own.
  for (const inTheTunnel of [true, false]) {
    const own = tufts.filter(({ x }) => x < OPENS === inTheTunnel);
    const at = inTheTunnel ? OPENS - 1 : OPENS + 1;
    standingAt(c, at, 0, (g) =>
      mossOf(
        g,
        own.map(({ x, y, s, k }) => {
          const [px, py] = fromTrail(roomAt(at), x, y);
          return { x: px, y: py, s: inUnits(s), k };
        }),
      ),
    );
  }
}

/** Pebbles and crumbs lying about, more of them by the walls. */
function crumbs(c: Ctx, w: number) {
  const r = rng(1331);
  for (let i = 0; i < 300; i++) {
    const x = 1270 + r() * (w - 1290);
    const top = footAt(x) + 8;
    const y = top + r() ** 1.5 * (SHOWN_H - top - 8);
    const s = (1.2 + r() ** 4 * 6) * depthScale(y);
    standingAt(c, x, y, (own, px, py) =>
      bedded(own, px, py, inUnits(s), 1340 + i, false),
    );
  }
}
