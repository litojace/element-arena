/**
 * The Promenade's palm as the trail shows it, some 50 px tall on a phone:
 * nine fronds apart from one another, each with its spine and its leaflets,
 * three behind the trunk, four to the sides and two toward us; a trunk
 * ringed by the leaves it has dropped. (The comic's own, promenade-planting
 * .ts, is for a panel's size: small, its fifteen fronds close into a lump.)
 */
import {
  clamp01,
  css,
  hash01,
  mix,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import { palmTub } from "../../../../comic/scenery/paint/promenade-planting";
import { inkAt } from "../../../../comic/scenery/paint/promenade-view";

type P = [number, number];

interface Frond {
  /** Which way it leaves the crown, in degrees (0 east, 90 up). */
  from: number;
  long: number;
  /** How hard its tip hangs. */
  fall: number;
  where: "behind" | "side" | "front";
}

const FRONDS: readonly Frond[] = [
  { from: 92, long: 215, fall: 0.3, where: "behind" },
  { from: 63, long: 250, fall: 0.42, where: "behind" },
  { from: 121, long: 246, fall: 0.42, where: "behind" },
  { from: 38, long: 278, fall: 0.56, where: "side" },
  { from: 145, long: 274, fall: 0.57, where: "side" },
  { from: 11, long: 246, fall: 0.5, where: "side" },
  { from: 171, long: 250, fall: 0.5, where: "side" },
  { from: 40, long: 150, fall: 1.35, where: "front" },
  { from: 146, long: 142, fall: 1.4, where: "front" },
];
const SHADE: Readonly<Record<Frond["where"], number>> = {
  behind: -0.42,
  side: 0.12,
  front: 0.2,
};
/** The crown's height, and the trunk's half width at its foot. */
const CROWN = 520,
  TRUNK = 17;

function frond(c: Ctx, f: Frond, side: number, seed: number) {
  const a = (f.from * Math.PI) / 180;
  const at = (t: number): P => [
    Math.cos(a) * f.long * t * (1 - t * 0.08),
    -CROWN - Math.sin(a) * f.long * t + f.fall * f.long * t * t,
  ];
  const toward = Math.cos(a) * side;
  const green = tone(
    mix(PROM.leafDeep, PROM.leafLit, 0.68 + toward * 0.32),
    SHADE[f.where],
  );
  const pairs = 7;
  /** One leaflet from the spine: `way` above it (-1) or below it (1). */
  const leaflet = (i: number, way: number) => {
    const t = 0.12 + (i / pairs) * 0.86;
    const [x, y] = at(t),
      [bx, by] = at(t - 0.03);
    const along = Math.atan2(y - by, x - bx);
    const size =
      f.long *
      0.31 *
      Math.sin(Math.PI * (0.16 + t * 0.74)) ** 0.8 *
      (0.9 + hash01(i, seed + way) * 0.2);
    const turn = Math.cos(a) >= 0 ? way : -way;
    const out = along + turn * (0.92 - t * 0.42);
    const ex = x + Math.cos(out) * size,
      // Its tip hangs of its own weight.
      ey = y + Math.sin(out) * size + size * 0.12;
    const mx = x + Math.cos(out) * size * 0.5,
      my = y + Math.sin(out) * size * 0.5;
    const nx = -Math.sin(out) * 12,
      ny = Math.cos(out) * 8.6;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(mx + nx, my + ny, ex, ey);
    c.quadraticCurveTo(mx - nx, my - ny, x, y);
    c.closePath();
    // Lit from above: those over the spine bright, those under it dark; and
    // weeks of the Glare have tanned the tips that face it.
    let col: RGB = tone(green, way < 0 ? 0.28 : -0.1);
    const tan = clamp01(toward * 0.8) * clamp01(t * 1.5 - 0.6);
    col = mix(col, PROM.leafTan, tan * 0.34);
    c.fillStyle = css(tone(col, (hash01(i, seed + 3) - 0.5) * 0.14));
    c.fill();
    inkAt(c, 1, 1.2, 0.26);
  };
  // The leaf's own body under its leaflets: between them it is green, in
  // shade, never a gap that fills with ink at the trail's size.
  const body = (way: number) =>
    Array.from({ length: 13 }, (_, i): P => {
      const t = i / 12;
      const [x, y] = at(t);
      const wide = f.long * 0.1 * Math.sin(Math.PI * (0.06 + t * 0.92)) ** 0.7;
      return [x, y + way * wide + wide * 0.25];
    });
  trace(c, [...body(-1), ...body(1).reverse()]);
  c.fillStyle = css(tone(green, -0.2));
  c.fill();
  for (let i = pairs; i >= 0; i--) leaflet(i, 1);
  for (let i = pairs; i >= 0; i--) leaflet(i, -1);
  // The spine: broad at the crown, a hair at the tip.
  const edge = (way: number) =>
    Array.from({ length: 13 }, (_, i): P => {
      const [x, y] = at(i / 12);
      return [x, y + way * (7 - (i / 12) * 5)];
    });
  trace(c, [...edge(-1), ...edge(1).reverse()]);
  c.fillStyle = css(tone(mix(green, PROM.goldLit, 0.6), 0.16));
  c.fill();
  inkAt(c, 1, 1.4, 0.5);
}

function trunk(c: Ctx, side: number, foot: number) {
  const rings = 13,
    tall = CROWN - foot;
  for (let i = 0; i < rings; i++) {
    const t = i / rings,
      y0 = -foot - tall * t,
      y1 = -foot - (tall * (i + 1)) / rings;
    const half = TRUNK * (1 - t * 0.36);
    // Each ring flares at its top, where a leaf once sat.
    const pts: P[] = [
      [-half, y0],
      [half, y0],
      [half * 1.2, y1],
      [-half * 1.2, y1],
    ];
    const g = c.createLinearGradient(-half, 0, half, 0);
    const lit = tone(PROM.bark, 0.3),
      dark = tone(PROM.bark, -0.34);
    g.addColorStop(0, css(side > 0 ? dark : lit));
    g.addColorStop(0.5, css(PROM.bark));
    g.addColorStop(1, css(side > 0 ? lit : dark));
    trace(c, pts);
    c.fillStyle = g;
    c.fill();
    inkAt(c, 1, 1.6, 0.6);
    c.fillStyle = css(PROM.barkDeep, 0.5);
    c.fillRect(-half, y0 - 5, half * 2, 5);
  }
}

/** A palm in its tub at the context's origin, lit from `side` (1 east). */
export function trailPalm(
  c: Ctx,
  { side, seed }: { side: number; seed: number },
) {
  const tub = 96;
  const all = (where: Frond["where"]) =>
    FRONDS.forEach((f, i) => {
      if (f.where === where) frond(c, f, side, seed * 7 + i);
    });
  all("behind");
  trunk(c, side, tub * 0.85);
  all("side");
  all("front");
  // The heart they all grow from.
  c.beginPath();
  c.ellipse(0, -CROWN + 3, 17, 13, 0, 0, Math.PI * 2);
  c.fillStyle = css(PROM.barkDeep);
  c.fill();
  palmTub(c, 1, (col) => col, { tub, wide: 73, side, seed });
}
