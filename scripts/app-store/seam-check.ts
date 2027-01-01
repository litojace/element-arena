/**
 * Checks two finished App Store screenshots that sit next to each other
 * (docs/app-store-screenshots.md, "The road"): across their seam the gold
 * road keeps its height, is level at the edge and in sight on both sides, and
 * the backdrop, the floor line and the medallion meet in the same colors.
 */
import { ROAD_WIDTH, SIGHT } from "./road";

/** A picture's pixels, RGBA. */
export type Picture = { width: number; height: number; data: Uint8Array };
type Rgb = [number, number, number];

/** How far the road's height may differ across the seam or beside it, in u. */
const HEIGHT_SLACK = 0.25;
/** The road is level this near the seam, in u; past it, it may curve. */
const EDGE = 2.5;
/** How far a color may differ across the seam, per channel (0–255; JPEG noise is about 5). */
const COLOR_SLACK = 14;
/** A pixel this near the road's gold as it shows (roadTone), per channel, is the road's. */
const GOLD_SLACK = 22;
/** The blocks whose colors are compared: this tall in u, this wide in px. */
const BLOCK = { tall: 4, wide: 3 };

/** Gold is solid across gaps up to this many px; less than this tall in u is a speck (a spark, lava). */
const SPECK = { gap: 2, tall: 0.3 };

/** A stretch of one column, in px. */
type Run = { top: number; last: number };

const apart = (a: Rgb, b: Rgb) =>
  Math.max(...a.map((v, i) => Math.abs(v - b[i])));

function mean(p: Picture, x0: number, x1: number, y0: number, y1: number): Rgb {
  const sum: Rgb = [0, 0, 0];
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++)
      for (let k = 0; k < 3; k++) sum[k] += p.data[(y * p.width + x) * 4 + k];
  const n = (x1 - x0) * (y1 - y0);
  return sum.map((v) => v / n) as Rgb;
}

/** The runs, top to bottom, with those at most `gap` px apart made one, where `across` lets them. */
function joined(
  runs: Run[],
  gap: number,
  across: (y: number) => boolean = () => true,
): Run[] {
  const out: Run[] = [];
  for (const run of runs) {
    const before = out.at(-1);
    if (
      before &&
      run.top - before.last <= gap &&
      across(Math.round((before.last + run.top) / 2))
    )
      before.last = run.last;
    else out.push({ ...run });
  }
  return out;
}

/**
 * The middle of the road in column x, in px, or null where it is not in
 * sight: the gold band as thick as the road, nearest `near` when a screen
 * or a coin in the column has another.
 */
function roadIn(
  p: Picture,
  x: number,
  gold: Rgb,
  u: number,
  medallion: { y: number; r: number },
  near: number | null,
) {
  const isGold = (y: number) => {
    const at = (y * p.width + x) * 4;
    return (
      Math.abs(y - medallion.y) >= medallion.r + u &&
      apart([p.data[at], p.data[at + 1], p.data[at + 2]], gold) < GOLD_SLACK
    );
  };
  const golden = Array.from({ length: p.height }, (_, y) => y).filter(isGold);
  const solid = joined(
    golden.map((y) => ({ top: y, last: y })),
    SPECK.gap,
  ).filter((r) => r.last - r.top + 1 >= SPECK.tall * u);
  // Its cream dashes split the gold in two; its ink edges, about as thick,
  // part it from a backdrop that is golden too (cream is the bluer).
  const isDash = (y: number) => p.data[(y * p.width + x) * 4 + 2] > gold[2];
  const found = joined(solid, (ROAD_WIDTH.dash + 0.4) * u, isDash)
    .filter((r) => Math.abs((r.last - r.top + 1) / u - ROAD_WIDTH.gold) < 0.5)
    .map((r) => (r.top + r.last) / 2);
  if (near === null) return found.length === 1 ? found[0] : null;
  return (
    found.sort((a, b) => Math.abs(a - near) - Math.abs(b - near))[0] ?? null
  );
}

/** What does not join between two neighboring pictures; empty when all does. */
export function seamProblems(
  left: Picture,
  right: Picture,
  o: { gold: Rgb; medallion: { y: number; r: number } },
): string[] {
  const u = left.height / 100;
  const out: string[] = [];
  // The road, column by column from the seam out to the end of its clear run.
  const steps = Array.from({ length: SIGHT }, (_, i) =>
    Math.round((i + 0.3) * u),
  );
  const sides = [
    { name: "left", columns: steps.map((d) => left.width - 1 - d), p: left },
    { name: "right", columns: steps, p: right },
  ].map(({ name, columns, p }) => {
    let near: number | null = null;
    const y = columns.map((x) => {
      const seen = roadIn(p, x, o.gold, u, o.medallion, near);
      near = seen ?? near;
      return seen;
    });
    return { name, y };
  });
  for (const { name, y } of sides) {
    const gone = y.flatMap((v, i) =>
      v === null ? [(i + 0.3).toFixed(1)] : [],
    );
    if (gone.length)
      out.push(
        `the road is out of sight on the ${name} at ${gone.join(", ")} u from the seam`,
      );
    const seen = y.filter((v, i) => v !== null && i + 0.3 < EDGE);
    const drift = (Math.max(...seen) - Math.min(...seen)) / u;
    if (drift > HEIGHT_SLACK)
      out.push(
        `the road slopes on the ${name}: ${drift.toFixed(2)} u at the edge`,
      );
  }
  const [a, b] = sides.map((s) => s.y.find((v) => v !== null));
  if (
    a !== undefined &&
    b !== undefined &&
    Math.abs(a! - b!) / u > HEIGHT_SLACK
  )
    out.push(
      `the road is ${(Math.abs(a! - b!) / u).toFixed(2)} u higher on one side`,
    );
  // Everything at the edge, top to bottom: backdrop, floor, road, medallion.
  const tall = Math.round(BLOCK.tall * u);
  const off: string[] = [];
  for (let y = 0; y + tall <= left.height; y += tall) {
    const l = mean(left, left.width - BLOCK.wide, left.width, y, y + tall);
    const r = mean(right, 0, BLOCK.wide, y, y + tall);
    if (apart(l, r) > COLOR_SLACK)
      off.push(
        `${((100 * y) / left.height).toFixed(0)}% (${apart(l, r).toFixed(0)})`,
      );
  }
  if (off.length) out.push(`the colors jump at heights ${off.join(", ")}`);
  return out;
}
