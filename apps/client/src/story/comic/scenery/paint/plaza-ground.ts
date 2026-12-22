/**
 * The Plaza's floor at eye level: the round square of worn pavers in rings
 * about the fountain with the eight elements' star inlaid, its kerb, the
 * path south and the meadow round it. Colours: the Plaza's own
 * (plaza/plaza-ground-paint.ts, plaza/paint/ground.ts).
 */
import { meadowAt } from "../../../../plaza/paint/ground";
import { FRAME } from "../vale-frame";
import {
  clamp01,
  fbm,
  hash01,
  hex,
  mix,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { floorAt, HY, PLAZA_UNIT, SQUARE } from "./plaza-view";

const { w: W, h: H } = FRAME;
const TAU = Math.PI * 2;

/** The pavers' tones, the grout, the kerb. */
const PAVER: readonly RGB[] = [
  "#e8d9bb",
  "#dccaa7",
  "#ecdfc4",
  "#d4c19d",
  "#f0e5cd",
  "#d9ccb4",
].map(hex);
const GROUT = hex("#a08d6a");
const KERB = hex("#b9a98a");
/** The star's eight rays, each its element's colour. */
const RAYS: readonly RGB[] = [
  "#ffd84a",
  "#ff7a45",
  "#4fb3ff",
  "#7fe7ff",
  "#fff1a8",
  "#c47dff",
  "#c8955a",
  "#8a6bff",
].map(hex);

/** One ring of pavers' width and a paver's length, in picture units. */
const RING = 74;
const PAVER_LONG = 112;

/** Where between two edges `v` lies, dark `wide` in from each: 0 in a joint. */
const joint = (v: number, size: number, wide: number) =>
  clamp01(Math.min(v, size - v) / wide);

/** The star: how far inside its ray (0 outside), and which. */
function rayAt(r: number, angle: number) {
  const turn = ((((angle / TAU) * 8) % 8) + 8) % 8;
  const k = Math.floor(turn);
  const off = Math.abs(turn - k - 0.5) * (TAU / 8) * r;
  const to = 690;
  const half = 46 * clamp01((to - r) / (to - SQUARE.basin)) ** 0.8;
  return { k, inside: clamp01((half - off) / 5) };
}

function squareAt(x: number, z: number, s: number, star: boolean): RGB {
  const r = Math.hypot(x, z),
    angle = Math.atan2(z, x);
  // Far off the joints are thinner than a texel: let them pale away.
  const crisp = clamp01((s - 0.42) / 0.4);
  if (r > SQUARE.r - 34) {
    const j = joint(((((angle / TAU) * 96) % 1) + 1) % 1, 1, 0.03);
    return mix(KERB, GROUT, (1 - j) * 0.6 * crisp);
  }
  const ring = Math.floor(r / RING),
    n = Math.max(8, Math.round((TAU * (ring + 0.5) * RING) / PAVER_LONG));
  const along = ((angle / TAU + 1) * n + hash01(ring, 7)) % n,
    k = Math.floor(along);
  const id = hash01(k, ring * 13 + 5);
  const long = (TAU * r) / n;
  const j =
    joint(r - ring * RING, RING, 5) * joint((along - k) * long, long, 5);
  let col = PAVER[Math.floor(id * PAVER.length)];
  // Worn: each paver a little of its own, stains over many.
  col = mix(col, GROUT, 0.16 * fbm(x / 60, z / 60, 3, 3));
  col = mix(col, [104, 88, 60], clamp01(fbm(x / 210, z / 170, 9, 3) - 0.5));
  const ray = rayAt(r, angle);
  if (star && ray.inside > 0) col = mix(col, RAYS[ray.k], 0.46 * ray.inside);
  return mix(col, GROUT, (1 - j) * (0.25 + 0.55 * crisp));
}

/**
 * The Plaza's own meadow. (Its turf is upright, so it isn't laid flat with
 * the floor, which would draw every blade out into a streak.)
 */
const meadowGround = (x: number, py: number, s: number): RGB =>
  meadowAt(x / PLAZA_UNIT, (py * 0.8) / Math.max(0.5, s));

/**
 * Everything underfoot, from the horizon to the picture's foot. `star`: with
 * the elements' star in the paving. By night its colours are lost, and what
 * is left of them reads as stains.
 */
export function plazaGround(c: Ctx, { star = true } = {}) {
  texture(c, 0, HY + 26, W, H - HY - 26, 1.25, (px, py) => {
    const { x, z, s } = floorAt(px, py);
    const r = Math.hypot(x, z);
    const inSquare = r < SQUARE.r;
    const onPath = Math.abs(x) < 150 && Math.abs(z) > SQUARE.r - 40;
    const col =
      inSquare || onPath
        ? squareAt(x, inSquare ? z : z % 900, s, star)
        : meadowGround(x, py, s);
    return [...col, 255] as [number, number, number, number];
  });
}
