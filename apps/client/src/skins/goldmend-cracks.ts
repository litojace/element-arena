import type { CreaturePart } from "../creature-design";
import { svgPoints } from "./svg-points";
import { GLAZE } from "./goldmend-look";

/**
 * The Goldmend's cracks mended in gold (the `kintsugi` pattern): bold
 * wandering lines (owner, 14 Dec, "làm đường nứt vàng đậm hơn"), each a dark
 * edge round a wide amber-gold line round a bright core, tapering to a point
 * at both ends, with a few jags and now and then a short branch, as a crack
 * in porcelain runs. They are drawn on each part in the part's own drawing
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
 * Which part takes the n-th crack: the front's largest surfaces first, the
 * head (its crown) after the body and arms. Parts a champion's concept
 * gilds instead are left out and the rest share the count.
 */
const ORDER: readonly CreaturePart[] = [
  "body",
  "armL",
  "armR",
  "head",
  "legL",
  "legR",
  "body",
  "head",
  "armL",
  "armR",
  "body",
];

/** How many cracks each part carries at a stage, of the parts covered. */
export function crackShare(
  covered: readonly CreaturePart[],
  stage: number,
): Map<CreaturePart, number> {
  const order = ORDER.filter((p) => covered.includes(p));
  const seq = order.length ? order : covered.filter((p) => !ORDER.includes(p));
  const out = new Map<CreaturePart, number>();
  const n = CRACKS_AT[Math.max(1, Math.min(3, stage))];
  for (let i = 0; i < n && seq.length; i++) {
    const part = seq[i % seq.length];
    out.set(part, (out.get(part) ?? 0) + 1);
  }
  return out;
}

type Pt = [number, number];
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

interface Oval {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/** The box of a part's main shape (its first), in the part's own units. */
function mainShape(layer: string): (Oval & { at: number }) | null {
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
 * A crack's path: from `start` along `angle`, 3 to 5 uneven jags that
 * mostly turn back and forth, so it wanders rather than zigzags.
 */
function jagged(random: () => number, start: Pt, angle: number, len: number) {
  const segs = 3 + Math.floor(random() * 3);
  const pts: Pt[] = [start];
  let [x, y] = start,
    side = random() < 0.5 ? -1 : 1,
    heading = angle;
  for (let i = 0; i < segs; i++) {
    if (random() < 0.75) side = -side;
    // Drifts off its line and back, never far from it.
    heading = angle + side * (0.18 + random() * 0.34);
    const step = (len / segs) * (0.7 + random() * 0.6);
    x += Math.cos(heading) * step;
    y += Math.sin(heading) * step;
    pts.push([x, y]);
  }
  return pts;
}

/** A line of `width` along the points, tapering to a point at both ends. */
function tapered(pts: Pt[], width: number) {
  const lens = [0];
  for (let i = 1; i < pts.length; i++)
    lens.push(
      lens[i - 1] +
        Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
    );
  const total = lens[lens.length - 1] || 1;
  const left: string[] = [],
    right: string[] = [];
  pts.forEach(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = Math.hypot(dx, dy) || 1;
    const h =
      (width / 2) * Math.pow(Math.sin((Math.PI * lens[i]) / total), 0.55);
    left.push(`${r1(x - (dy / d) * h)} ${r1(y + (dx / d) * h)}`);
    right.unshift(`${r1(x + (dy / d) * h)} ${r1(y - (dx / d) * h)}`);
  });
  return `M${left.join("L")}L${right.join("L")}Z`;
}

/** One crack and, on about half, a short branch from a middle jag. */
function crack(random: () => number, start: Pt, angle: number, len: number) {
  const main = jagged(random, start, angle, len);
  const lines = [main];
  if (random() < 0.5) {
    const from = main[1 + Math.floor(random() * (main.length - 2))];
    const off = (random() < 0.5 ? -1 : 1) * (0.7 + random() * 0.4);
    lines.push(jagged(random, from, angle + off, len * 0.38));
  }
  return lines;
}

/**
 * Where each crack on a part starts and runs: from the edge of its main
 * shape across it, along its length on a long part (an arm, a leg). On the
 * head, over the crown only (the face band starts at y 70 in the head's
 * units: art/face.ts), running along it.
 */
function placed(random: () => number, part: CreaturePart, b: Oval) {
  if (part === "head") {
    const a = -Math.PI * (0.22 + random() * 0.56);
    const start: Pt = [
      b.cx + Math.cos(a) * b.rx * 0.95,
      b.cy + Math.sin(a) * b.ry * 0.95,
    ];
    // Along the crown, toward its middle.
    const along = Math.cos(a) > 0 ? Math.PI * 0.95 : Math.PI * 0.05;
    return { start, angle: along, len: Math.min(26, b.rx * 0.7) };
  }
  const long = Math.max(b.rx, b.ry) > Math.min(b.rx, b.ry) * 1.25;
  if (long) {
    // From one end, along the part.
    const up = b.ry >= b.rx,
      from = random() < 0.5 ? -1 : 1;
    const start: Pt = up
      ? [b.cx + (random() - 0.5) * b.rx, b.cy + from * b.ry * 0.85]
      : [b.cx + from * b.rx * 0.85, b.cy + (random() - 0.5) * b.ry];
    const angle =
      (up ? (from < 0 ? Math.PI / 2 : -Math.PI / 2) : from < 0 ? 0 : Math.PI) +
      (random() - 0.5) * 0.5;
    return { start, angle, len: Math.max(b.rx, b.ry) * 1.25 };
  }
  const a = random() * Math.PI * 2;
  const start: Pt = [
    b.cx + Math.cos(a) * b.rx * 0.9,
    b.cy + Math.sin(a) * b.ry * 0.9,
  ];
  return {
    start,
    angle: a + Math.PI + (random() - 0.5) * 0.6,
    len: Math.max(12, Math.min(30, Math.min(b.rx, b.ry) * 1.3)),
  };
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
  const random = seeded(`${seed}:${part}`);
  const lines = Array.from({ length: count }, () => {
    const p = placed(random, part, shape);
    return crack(random, p.start, p.angle, p.len);
  }).flat();
  const fill = (color: string, width: number, extra = "") =>
    lines
      .map(
        (pts) =>
          `<path d="${tapered(pts, width)}" fill="${color}" stroke="none"${extra}/>`,
      )
      .join("");
  const gilt = fill(gold, CRACK.gold);
  const art =
    fill(GLAZE.crackEdge, CRACK.edge) +
    (stage >= 3
      ? `<g class="lume" data-lume="pulse" data-i="4" data-color="${gold}">${gilt}</g>`
      : gilt) +
    fill(core, CRACK.core, ' opacity=".9"');
  // The groups open at the main shape, closed again after the cracks.
  const open: string[] = [];
  for (const m of own.slice(0, shape.at).matchAll(/<g\b[^>]*>|<\/g>/g))
    if (m[0] === "</g>") open.pop();
    else if (!m[0].endsWith("/>")) open.push(m[0]);
  return `<g data-crack="${part}">${open.join("")}${art}${"</g>".repeat(open.length)}</g>`;
}
