import type { CreaturePart } from "../creature-design";
import { svgPoints } from "./svg-points";
import { GLAZE } from "./goldmend-look";

/**
 * The Goldmend's cracks mended in gold (the `kintsugi` pattern): bold long
 * calm lines (owner, 14 Dec, "làm đường nứt vàng đậm hơn"; lead's review),
 * each a dark edge round a wide amber-gold line round a bright core,
 * tapering to a fine point at both ends, with a few shallow bends and now
 * and then a thinner branch, as a mended crack in porcelain runs. They keep
 * their distance from each other, and stay off the costume's trim and
 * emblems (art/pattern-over.ts). They are drawn on each part in the part's own drawing
 * (its scale, a profile's mirror), from the part's edge inward, and kept off
 * the face (art/face.ts): on the head only over the crown.
 *
 * More cracks are mended at each Awakening stage (5, 8, 11), shared out over
 * the parts seen from the front, so the front shows every one of them (the
 * lead, 14 Dec: the front is the view players see most); the earlier ones
 * stay where they were. At Stage III the gold glows softly (a pulsing
 * `lume`, which the rig lights).
 */
export const CRACKS_AT = [0, 5, 8, 11] as const;
/** Line widths: the dark edge shows 1.2 past the gold on each side. */
export const CRACK = { edge: 5.8, gold: 3.4, core: 1 } as const;

/**
 * Which part takes the n-th crack: the front's largest surfaces first, then
 * the tail and the back, so the front steps up at each stage without
 * crowding (lead's review, 14 Dec: readable beats the exact count). Parts
 * a champion's concept gilds or swaps are left out and the rest share it.
 */
const ORDER: readonly CreaturePart[] = [
  // Stage I: 5.
  "body",
  "armL",
  "armR",
  "head",
  "legL",
  // Stage II: 8.
  "legR",
  "body",
  "tail",
  // Stage III: 11. One crack at most on an arm, a leg or the head: two
  // side by side on so small a part read as a scribble, or as a pair of
  // gold eyebrows over the eyes.
  "body",
  "tail",
  "body",
];

/**
 * How many cracks each part carries at a stage, of the parts covered: its
 * own turns in ORDER, never another's. A part a champion's concept gilds
 * instead passes its turns on to no one, so that champion carries fewer
 * cracks (lead's review, 14 Dec: Lumoth's wing cracks pushed onto its small
 * lap read as a scribble, as Pangrove's did on its arms). One at most on a
 * head, an arm or a leg: ORDER gives each one turn.
 */
export function crackShare(
  covered: readonly CreaturePart[],
  stage: number,
): Map<CreaturePart, number> {
  const out = new Map<CreaturePart, number>();
  const n = CRACKS_AT[Math.max(1, Math.min(3, stage))];
  for (const part of ORDER.slice(0, n))
    if (covered.includes(part)) out.set(part, (out.get(part) ?? 0) + 1);
  return out;
}

export type Pt = [number, number];
const r1 = (v: number) => +v.toFixed(1);

/** A small seeded random stream (the same cracks in every view). */
function seeded(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export interface Oval {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/** The box of a part's main shape (its first), in the part's own units. */
export function mainShape(layer: string): (Oval & { at: number }) | null {
  const first = /<(path|ellipse|circle)\b[^>]*\/?>/.exec(layer);
  if (!first) return null;
  const el = first[0];
  const num = (name: string) =>
    Number(new RegExp(`\\s${name}="([^"]*)"`).exec(el)?.[1] ?? NaN);
  if (first[1] !== "path") {
    const rx = first[1] === "circle" ? num("r") : num("rx");
    const ry = first[1] === "circle" ? num("r") : num("ry");
    return { cx: num("cx"), cy: num("cy"), rx, ry, at: first.index };
  }
  const pts = svgPoints(el);
  if (!pts.length) return null;
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  return {
    cx: (x0 + x1) / 2,
    cy: (y0 + y1) / 2,
    rx: (x1 - x0) / 2,
    ry: (y1 - y0) / 2,
    at: first.index,
  };
}

/**
 * A crack's path: from `start` along `angle`, a long calm line with a few
 * shallow bends (15 to 35 degrees, uneven; fewer on a short one), spaced
 * along its length, as a mended crack in porcelain runs.
 */
function wander(random: () => number, start: Pt, angle: number, len: number) {
  // A short crack bends once or twice, a long one three or four times:
  // never a saw-tooth.
  const extra = Math.floor(random() * 2);
  const segs = len < 12 ? 2 : len < 22 ? 3 : 3 + extra;
  const pts: Pt[] = [start];
  let [x, y] = start,
    side = random() < 0.5 ? -1 : 1;
  for (let i = 0; i < segs; i++) {
    if (random() < 0.8) side = -side;
    // Each bend turns it 15 to 35 degrees, back and forth about its
    // course (shallower on a short crack, where a bend reads as a zigzag).
    const bend = side * (0.13 + random() * 0.17) * Math.min(1, len / 24);
    const step = (len / segs) * (0.8 + random() * 0.4);
    x += Math.cos(angle + bend) * step;
    y += Math.sin(angle + bend) * step;
    pts.push([x, y]);
  }
  return pts;
}

/**
 * The corners softened (a pass of corner cutting, the ends kept): a
 * mended crack bends, it doesn't zigzag.
 */
function rounded(pts: Pt[], passes = 1): Pt[] {
  let line = pts;
  for (let n = 0; n < passes; n++) {
    const out: Pt[] = [line[0]];
    for (let i = 0; i < line.length - 1; i++) {
      const [x0, y0] = line[i],
        [x1, y1] = line[i + 1];
      out.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25]);
      out.push([x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]);
    }
    out.push(line[line.length - 1]);
    line = out;
  }
  return line;
}

/** A line of `width` along the points, tapering to a point at both ends. */
function tapered(bent: Pt[], width: number) {
  // Points about every unit, so the taper is exactly where it should be.
  const pts = along(rounded(bent)).concat([bent[bent.length - 1]]);
  const lens = [0];
  for (let i = 1; i < pts.length; i++)
    lens.push(
      lens[i - 1] +
        Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
    );
  const total = lens[lens.length - 1] || 1;
  // A short vein is a fine line: three quarters of the width.
  const half = total < SHORT ? width * 0.75 : width;
  const left: string[] = [],
    right: string[] = [];
  pts.forEach(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = Math.hypot(dx, dy) || 1;
    // Even along its length, tapering over only its last 15 percent at
    // each end to a fine tip, about a pixel wide at twice the battle size
    // (lead's review: a longer taper read as a rice grain).
    const end = Math.min(lens[i], total - lens[i]) / (total * 0.15);
    const h = Math.max(0.25, (half / 2) * Math.min(1, Math.max(0, end)));
    left.push(`${r1(x - (dy / d) * h)} ${r1(y + (dx / d) * h)}`);
    right.unshift(`${r1(x + (dy / d) * h)} ${r1(y - (dx / d) * h)}`);
  });
  return `M${left.join("L")}L${right.join("L")}Z`;
}

/** One crack and, on about half, a thinner branch from a middle bend. */
function crack(
  random: () => number,
  start: Pt,
  angle: number,
  len: number,
  twig = true,
) {
  const main = wander(random, start, angle, len);
  let branch: Pt[] | null = null;
  // A branch only on a long crack, and never on an arm or a leg, where it
  // ran beside its crack as a second line (lead's review).
  if (twig && random() < 0.5 && len >= 20) {
    const from = main[1 + Math.floor(random() * (main.length - 2))];
    const off = (random() < 0.5 ? -1 : 1) * (0.6 + random() * 0.35);
    branch = wander(random, from, angle + off, len * 0.35);
  }
  return { main, branch };
}

/** The least distance between two lines' points. */
function apart(a: Pt[], b: Pt[]) {
  let least = Infinity;
  for (const [x, y] of a)
    for (const [u, v] of b)
      least = Math.min(least, (x - u) ** 2 + (y - v) ** 2);
  return Math.sqrt(least);
}
/** Points along a line, every unit or so (for spacing). */
const along = (pts: Pt[]) =>
  pts.slice(1).flatMap((p, i) => {
    const q = pts[i],
      n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1])));
    return Array.from({ length: n }, (_, j): Pt => [
      q[0] + ((p[0] - q[0]) * j) / n,
      q[1] + ((p[1] - q[1]) * j) / n,
    ]);
  });

/**
 * A crack on the head (lead's review, 14 Dec: a level pair over the eyes
 * read as gold eyebrows): one, from the crown's edge in over the crown at
 * 34 to 42 degrees from level, ending above the brow band. A chibi's crown
 * above the brow is too small for two that don't read as a pair, so a head
 * takes one (crackShare); a second would start from the other side, nearer
 * the top, steeper and shorter, never mirroring the first.
 */
function overCrown(random: () => number, b: Oval, k: number, side0: number) {
  const odd = k % 2 === 1,
    side = odd ? -side0 : side0;
  // Where it starts, as an angle from the top of the head.
  const from = odd ? 0.15 + random() * 0.1 : 0.38 + random() * 0.17;
  // On the head's edge: a crack runs in from it.
  const start: Pt = [
    b.cx - side * Math.sin(from) * b.rx,
    b.cy - Math.cos(from) * b.ry,
  ];
  const slope = ((odd ? 50 : 34) + random() * 8) * (Math.PI / 180);
  // Its end stays above the brow band (0.6 of the head's half-height up).
  const room = b.cy - b.ry * 0.6 - start[1];
  return {
    start,
    angle: Math.atan2(Math.sin(slope), side * Math.cos(slope)),
    len: Math.min(
      b.rx * (odd ? 0.35 : 0.6) * (0.9 + random() * 0.2),
      room / Math.sin(slope),
    ),
  };
}

/**
 * Where a crack on a part starts and runs: from the edge of its main shape
 * at `a` (radians round it), across 40 to 60 percent of the part; on a
 * long part along its length. On the
 * head over the crown only (the face band starts at y 70 in the head's
 * units: art/face.ts), running along it.
 */
function placed(
  random: () => number,
  part: CreaturePart,
  b: Oval,
  a: number,
  k: number,
  side: number,
) {
  if (part === "head") return overCrown(random, b, k, side);
  if (Math.max(b.rx, b.ry) > Math.min(b.rx, b.ry) * 1.2) {
    // A long part (an arm, a leg): from one end along its length, off its
    // middle line.
    const up = b.ry >= b.rx,
      from = Math.sin(a) >= 0 ? 1 : -1,
      off = (random() - 0.5) * 0.9;
    const start: Pt = up
      ? [b.cx + off * b.rx, b.cy + from * b.ry * 0.9]
      : [b.cx + from * b.rx * 0.9, b.cy + off * b.ry];
    const angle =
      (up ? -from * (Math.PI / 2) : from > 0 ? Math.PI : 0) +
      (random() - 0.5) * 0.3;
    const major = 2 * Math.max(b.rx, b.ry);
    return { start, angle, len: major * (0.6 + random() * 0.15) };
  }
  const start: Pt = [
    b.cx + Math.cos(a) * b.rx * 0.92,
    b.cy + Math.sin(a) * b.ry * 0.92,
  ];
  // Across the part, not through its middle: aimed off the centre.
  const aim = Math.atan2(
    b.cy + (random() - 0.5) * b.ry * 0.8 - start[1],
    b.cx + (random() - 0.5) * b.rx * 0.8 - start[0],
  );
  const span = 2 * Math.hypot(b.rx * Math.cos(aim), b.ry * Math.sin(aim));
  // The first runs well across; later ones are shorter cracks in from the
  // rim, so they keep CRACK_GAP from it and from each other.
  const reach = k === 0 ? 0.36 + random() * 0.14 : 0.22 + random() * 0.08;
  return { start, angle: aim, len: span * reach };
}

/** Shorter than this, a crack is drawn finer. */
const SHORT = 30;

/** Clear room between two cracks, edge to edge, at the least (8 px at 2×). */
const SPACING = 4;
/**
 * Clear room between two cracks on a part, edge to edge, as a share of the
 * shorter one's length (lead's review, 14 Dec: "about one crack's length").
 * A crack that finds no such room is left out: calm veins beat the count.
 */
export const CRACK_GAP = 0.85;
/** Shorter than this a crack reads as a gold dot, not a vein: left out. */
const MIN_LENGTH = 11;
/** Tries at placing a crack before it is left out. */
const TRIES = 24;
/** A line's length. */
const lengthOf = (pts: Pt[]) =>
  pts
    .slice(1)
    .reduce(
      (sum, p, i) => sum + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]),
      0,
    );

/** A crack's main line and its branch, in the part's own units. */
export interface CrackLine {
  main: Pt[];
  branch: Pt[] | null;
}

/** Lines already found: every view, mood and layer of a look asks again. */
const found = new Map<string, readonly CrackLine[]>();
/**
 * A part's crack lines (findLines), found once for the same part, shape,
 * count, seed and gap.
 */
export function crackLines(
  part: CreaturePart,
  shape: Oval,
  count: number,
  seed: string,
  gap = CRACK_GAP,
): readonly CrackLine[] {
  const { cx, cy, rx, ry } = shape,
    key = [part, cx, cy, rx, ry, count, seed, gap].join();
  let lines = found.get(key);
  if (!lines)
    found.set(key, (lines = findLines(part, shape, count, seed, gap)));
  return lines;
}

/**
 * The lines of a part's cracks, in its own units: spread round the part,
 * each a golden angle on from the last, the first of a few tries that
 * keeps `gap` (CRACK_GAP) from those already drawn (branches included); none
 * that does, and the crack is left out. The same `seed` draws the same
 * first cracks whatever the count.
 */
function findLines(
  part: CreaturePart,
  shape: Oval,
  count: number,
  seed: string,
  gap: number,
): CrackLine[] {
  const random = seeded(`${seed}:${part}`);
  const drawn: { line: CrackLine; pts: Pt[]; len: number }[] = [];
  const turn = random() * Math.PI * 2;
  const side = random() < 0.5 ? -1 : 1;
  // No branch on a small part: beside its crack it reads as a second line,
  // or with it as a little cross on a crown.
  const twig = !(
    part === "head" ||
    part.startsWith("arm") ||
    part.startsWith("leg")
  );
  // Measured on the lines as drawn (their corners cut: tapered).
  const lines = (c: CrackLine) =>
    along(rounded(c.main)).concat(c.branch ? along(rounded(c.branch)) : []);
  for (let i = 0; i < count; i++) {
    for (let tryAt = 0; tryAt < TRIES; tryAt++) {
      // The golden angle on from the last: spread round the part whatever
      // the count, so a stage's new cracks leave the earlier ones be.
      const a = turn + i * 2.39996 + (random() - 0.5) * 0.5;
      const p = placed(random, part, shape, a, i, side);
      const c = crack(random, p.start, p.angle, p.len, twig);
      const pts = lines(c),
        len = lengthOf(rounded(c.main));
      const clear =
        len >= MIN_LENGTH &&
        drawn.every(
          (d) =>
            apart(pts, d.pts) >=
            CRACK.edge + Math.max(SPACING, gap * Math.min(len, d.len)),
        );
      if (clear) {
        drawn.push({ line: c, pts, len });
        break;
      }
    }
  }
  return drawn.map(({ line }) => line);
}

/**
 * A part's cracks, drawn in its own units inside copies of the groups that
 * hold its main shape (so they take its scale and mirror). Empty for none.
 */
export function partCracks(
  layer: string,
  part: CreaturePart,
  count: number,
  seed: string,
  gold: string,
  core: string,
  stage: number,
): string {
  const own = layer.split("<mask")[0];
  const shape = count > 0 ? mainShape(own) : null;
  if (!shape) return "";
  const drawn = crackLines(part, shape, count, seed);
  const mains = drawn.map((d) => d.main),
    branches = drawn.flatMap((d) => (d.branch ? [d.branch] : []));
  const fill = (lines: Pt[][], color: string, width: number, extra = "") =>
    lines
      .map(
        (pts) =>
          `<path d="${tapered(pts, width)}" fill="${color}" stroke="none"${extra}/>`,
      )
      .join("");
  // A branch is thinner than its crack.
  const twig = 0.65;
  const gilt =
    fill(mains, gold, CRACK.gold) + fill(branches, gold, CRACK.gold * twig);
  const art =
    fill(mains, GLAZE.crackEdge, CRACK.edge) +
    fill(branches, GLAZE.crackEdge, CRACK.edge * twig) +
    (stage >= 3
      ? `<g class="lume" data-lume="pulse" data-i="4" data-color="${gold}">${gilt}</g>`
      : gilt) +
    fill(mains, core, CRACK.core, ' opacity=".9"');
  // The groups open at the main shape, closed again after the cracks.
  const open: string[] = [];
  for (const m of own.slice(0, shape.at).matchAll(/<g\b[^>]*>|<\/g>/g))
    if (m[0] === "</g>") open.pop();
    else if (!m[0].endsWith("/>")) open.push(m[0]);
  return `<g data-crack="${part}">${open.join("")}${art}${"</g>".repeat(open.length)}</g>`;
}
