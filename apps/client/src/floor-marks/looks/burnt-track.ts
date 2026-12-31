import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { TAU, hash, type G } from "../../fx-kits";
import { BandShape } from "../../graphics-list/band-shape";
import { StillDrawings } from "../../graphics-list/still-drawings";
import type { Pt } from "../../ultimate-fx/solids";
import { drawnIn, type Slab } from "../paving";
import { WAYS, lay, outTo, softPatch } from "../shapes";
import type { CoveredView, StepView, TrackLook, TrackView } from "../track";

/**
 * The floor a pillar of fire went over, two ways: stone that broke into black
 * slabs, or lava that set on it. Both are matt as soon as it has gone on; only
 * the thin cracks between still cool.
 */
const CHAR = 0x1c1411,
  /** The side of a slab, and the ground under it once it is cold. */
  DEEP = 0x0b0706,
  /** The light from above on a raised edge. */
  LIT = 0x75604f,
  SOOT = 0x140c09,
  EMBER = 0xff7a22,
  DULL = 0x8a2c10;
/** A crack: dull red by the first, cold and black by the second (s). */
const COOLS = { dull: 0.45, cold: 1.5 };
const heatAt = (age: number) =>
  age < COOLS.dull
    ? mixColour(EMBER, DULL, smoothstep(0, COOLS.dull, age))
    : mixColour(DULL, DEEP, smoothstep(COOLS.dull, COOLS.cold, age));

/** Burnt through along the middle, only charred at the sides: there the
 * court's own floor shows through, and the track has no hard edge. */
const burntAt = ({ aside, heavy }: CoveredView) =>
  1 - (0.62 - 0.15 * heavy) * smoothstep(0.3, 0.82, aside);

/** A track is some hundred slabs of a few drawings each. */
const drawn = new StillDrawings<string>(900);

/** Soot blown out from under it: what ties the slabs to the court's floor. */
function sootUnder(g: G, { steps, r, plain }: TrackView) {
  if (plain) return;
  for (const { x, y, seed, alpha } of steps)
    lay(
      g,
      `track-soot:${Math.round(r)}:${seed % WAYS}`,
      { x, y },
      alpha,
      (g, a) => softPatch(g, r, (seed % WAYS) * 17 + 3, SOOT, 0.3, a),
    );
}
/** What is under a slab: seen where it broke, and glowing till it is cold. */
function bed(g: G, c: CoveredView, plain: boolean) {
  const { slab, age, alpha } = c;
  drawn.put(
    g,
    `bed:${slab.key}`,
    0,
    0,
    alpha * burntAt(c),
    (g, a, color) => g.fillStyle(color, a).fillPoints(slab.corners, true),
    { color: plain ? DEEP : heatAt(age) },
  );
}

// ───────────── A: broken slabs ─────────────
/** Slabs burnt black, and some to gray ash. */
const FACES = [CHAR, CHAR, 0x2a1d17, 0x3a2f2a, 0x241a16];
/** How much of its size a slab keeps: where it was passed over, and at worst. */
const KEEPS = { light: 0.93, heavy: 0.8 };
/** One slab of burnt stone: its thickness, its lit edge, its face. */
function drawSlab(g: G, { corners, seed }: Slab, share: number, a: number) {
  const tipped = 1.4 + 1.6 * hash(seed + 2);
  g.fillStyle(DEEP, a).fillPoints(drawnIn(corners, share, tipped), true);
  g.fillStyle(mixColour(LIT, CHAR, 0.7 * hash(seed + 6)), a).fillPoints(
    drawnIn(corners, share, -0.8),
    true,
  );
  g.fillStyle(FACES[Math.floor(hash(seed + 4) * FACES.length)], a).fillPoints(
    drawnIn(corners, share - 0.05, 0.5),
    true,
  );
}
/** Chips that came off it, lying on it. */
function drawChips(g: G, { middle, seed }: Slab, a: number) {
  for (let i = 0; i < 2; i++) {
    const at = outTo(
        middle.x,
        middle.y,
        3 + 6 * hash(seed + i * 3),
        TAU * hash(seed + i * 5),
      ),
      size = 2 + 1.8 * hash(seed + i * 7),
      chip = (down: number) =>
        [0, 1, 2, 3].map((n) => {
          const p = outTo(at.x, at.y, size, (n + hash(seed + i + n)) * 1.5);
          return { x: p.x, y: p.y + down };
        });
    g.fillStyle(DEEP, a).fillPoints(chip(1.4), true);
    g.fillStyle(LIT, a).fillPoints(chip(0), true);
  }
}
export const BROKEN_SLABS: TrackLook = (g, view) => {
  sootUnder(g, view);
  for (const c of view.slabs) if (c.fits === 1) bed(g, c, view.plain);
  for (const c of view.slabs) {
    const { slab, heavy } = c,
      alpha = c.alpha * burntAt(c),
      worn = Math.round(heavy * 3) / 3,
      share =
        (KEEPS.light + (KEEPS.heavy - KEEPS.light) * worn) *
        (Math.round(c.fits * 10) / 10);
    drawn.put(g, `slab:${slab.key}:${share.toFixed(3)}`, 0, 0, alpha, (g, a) =>
      drawSlab(g, slab, share, a),
    );
    if (!view.plain && hash(slab.seed + 9) < 0.12 + 0.3 * worn)
      drawn.put(g, `chips:${slab.key}`, 0, 0, alpha, (g, a) =>
        drawChips(g, slab, a),
      );
  }
};

// ───────────── B: lava that set ─────────────
const edgeNames = new WeakMap<Slab, string[]>();
/** The name of each of a slab's edges, the same from either side of it. */
function edgesOf(slab: Slab): string[] {
  let names = edgeNames.get(slab);
  if (!names) {
    const at = slab.corners.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    names = at.map((from, i) => {
      const to = at[(i + 1) % at.length];
      return from < to ? `${from} ${to}` : `${to} ${from}`;
    });
    edgeNames.set(slab, names);
  }
  return names;
}
/** An edge as a line that bends once, the same from either side. */
function bent(slab: Slab, nth: number, name: string): Pt[] {
  const a = slab.corners[nth],
    b = slab.corners[(nth + 1) % slab.corners.length],
    seed = name.length + a.x + b.x + 3 * (a.y + b.y),
    mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  return [a, outTo(mid.x, mid.y, 4 * hash(seed), TAU * hash(seed + 1)), b];
}
const line = new BandShape();
/** A line that is `wide` in its middle and runs out to a point at both ends. */
function tapered(g: G, points: readonly Pt[], wide: number, down = 0) {
  const n = points.length - 1;
  line.begin();
  points.forEach((p, i) => {
    const q = points[Math.min(n, i + 1)],
      o = points[Math.max(0, i - 1)],
      long = Math.hypot(q.x - o.x, q.y - o.y) || 1,
      half = (wide / 2) * (0.25 + 0.75 * Math.sin((Math.PI * i) / n)),
      dx = (-(q.y - o.y) / long) * half,
      dy = ((q.x - o.x) / long) * half;
    line.add(p.x + dx, p.y + dy + down, p.x - dx, p.y - dy + down);
  });
  line.fill(g);
}
/** The skin wrinkled behind it as it was drawn on: ropes across its way. */
function rope(g: G, { x, y, way, seed, alpha }: StepView, r: number) {
  const out = r * (0.5 + 0.2 * hash(seed + 2)),
    wide = 0.75 + 0.3 * hash(seed + 5),
    points = Array.from({ length: 9 }, (_, i) =>
      outTo(
        x,
        y,
        out * (1 + 0.07 * hash(seed * 3 + i)),
        way + Math.PI + wide * (i / 4 - 1),
      ),
    );
  g.fillStyle(DEEP, 0.75 * alpha);
  tapered(g, points, 5, 2);
  g.fillStyle(LIT, 0.6 * alpha);
  tapered(g, points, 3.2, -0.8);
}
/** The share of the seams that opened, and the raised lip round it all. */
const OPEN = 0.3,
  LIP = 4.5;
export const SET_LAVA: TrackLook = (g, all) => {
  // It is one skin: no loose pieces.
  const view = { ...all, slabs: all.slabs.filter((c) => c.fits === 1) };
  sootUnder(g, view);
  for (const c of view.slabs)
    drawn.put(
      g,
      `skin:${c.slab.key}`,
      0,
      0,
      c.alpha * (0.35 + 0.65 * burntAt(c)),
      (g, a) => g.fillStyle(CHAR, a).fillPoints(c.slab.corners, true),
    );
  if (!view.plain) for (const step of view.steps) rope(g, step, view.r);
  const sides = new Map<string, number>();
  for (const { slab } of view.slabs)
    for (const name of edgesOf(slab))
      sides.set(name, (sides.get(name) ?? 0) + 1);
  const once = new Set<string>();
  for (const { slab, age, heavy, alpha } of view.slabs)
    edgesOf(slab).forEach((name, nth) => {
      const rim = sides.get(name) === 1;
      if (!rim && (view.plain || once.has(name))) return;
      once.add(name);
      const points = bent(slab, nth, name);
      if (rim) {
        g.fillStyle(DEEP, alpha);
        tapered(g, points, LIP + 2, 2);
        g.fillStyle(LIT, alpha);
        tapered(g, points, LIP - 2, -1);
      } else if (hash(slab.seed + nth * 7) < OPEN + 0.35 * heavy) {
        g.fillStyle(heatAt(age), alpha);
        tapered(g, points, 2.6 + 1.6 * heavy);
      }
    });
};
