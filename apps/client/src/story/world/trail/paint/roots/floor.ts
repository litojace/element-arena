/**
 * The ground under the finale's trail: trodden earth from the tunnel's mouth
 * to the hall's far side, with moss and crumbs where nobody treads. The paved
 * floor on it is court.ts.
 */
import {
  clamp01,
  fbm,
  grain,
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
  OPENS,
  footAt,
  fromTrail,
  inUnits,
  litAt,
  outOn,
  roomAt,
  standingAt,
} from "./place";
import { APPROACH, GATE } from "./old-stair";
import { CUT, FOOT, edgeAt } from "./rim";

const near1 = (k: number) => Math.max(-1, Math.min(1, k));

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
    earthAt,
  );
  mossPatches(c);
  crumbs(c, w);
}

/** The way ends at the old stair's paving: past it, earth nobody has trodden
 *  lies over the road's last stretch (trail-road.ts runs on to the edge). */
export function untrodden(c: Ctx, width: number) {
  const from = GATE.x + APPROACH.near - 70,
    top = 520;
  const DEEP = 142;
  c.beginPath();
  c.rect(from, top, width - from, DEEP);
  grain(c, { x: from, y: top, w: width - from, h: DEEP }, 1.5, (x, y) => {
    const torn = (fbm(x / 58, y / 22, 1327, 4) - 0.5) * 1.6;
    const over = clamp01((x - from - 30) / 110 + torn);
    // Not to a line above and below, either.
    const within = clamp01((y - top) / 14) * clamp01((top + DEEP - y) / 14);
    return [...earthAt(x, y), over * within * 255];
  });
}

/** Moss where nobody treads: by the walls, and out in front. */
interface Tuft {
  x: number;
  y: number;
  s: number;
  k: number;
}
const MOSSY = { from: 1300, to: 4345 } as const;
const tufts = (() => {
  let kept: Tuft[] | undefined;
  return () => (kept ??= growMoss());
})();
function growMoss(): Tuft[] {
  const r = rng(1335);
  const out: Tuft[] = [];
  for (let i = 0; i < 80000; i++) {
    const x = MOSSY.from + r() * (MOSSY.to - MOSSY.from);
    const back = r() < 0.4;
    const y = back ? footAt(x) + 8 + r() * 46 : SHOWN_H - 96 + r() * 92;
    if (fbm(x / 92, y / 40, 1337, 3) < 0.69) continue;
    if (outOn(x, y) < 1.05 || Math.abs(x - GATE.x) < APPROACH.near + 12)
      continue;
    out.push({ x, y, s: (1.2 + r() * 1.5) * depthScale(y), k: r() });
  }
  return out;
}
/** Where it lies thick, a place for every so many tufts: it glows a little
 *  by itself (light.ts). */
export const mossSpots = () => tufts().filter((_, i) => i % 90 === 0);

function mossPatches(c: Ctx) {
  // The two rooms' light differs: each tuft is painted in its own.
  for (const inTheTunnel of [true, false]) {
    const own = tufts().filter(({ x }) => x < OPENS === inTheTunnel);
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
