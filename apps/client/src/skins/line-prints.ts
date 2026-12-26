import type { CreaturePart } from "../creature-design";
import { crackLines, mainShape, type Oval, type Pt } from "./goldmend-cracks";
import type { PatternKind } from "./skin-art";

/**
 * Prints made of long lines (a vein of gold, a glowing crack, a circuit's
 * trace) on a redesigned champion. As one wallpaper under every part a line
 * ran on from the head over an arm to the shell; here each part has its own,
 * drawn in its own units from its edge inward, along the lines a Goldmend's
 * cracks take (goldmend-cracks.ts).
 */
const LINE_KINDS = ["veins", "cracks", "circuit"] as const;
type LineKind = (typeof LINE_KINDS)[number];
export const isLinePrint = (kind: PatternKind): kind is LineKind =>
  (LINE_KINDS as readonly PatternKind[]).includes(kind);

/**
 * How many lines a part takes. None on an arm (over a small paw or bracer
 * they were one smear), on ears (the layer's main shape is one ear of the
 * two) or on a tail, whose curve leaves its own box half empty.
 */
const SHARE: Partial<Record<CreaturePart, number>> = {
  head: 2,
  body: 2,
  wings: 3,
  legL: 1,
  legR: 1,
};
/** On a crown a short trace and its pad read as a note of music. */
const shareOf = (kind: LineKind, part: CreaturePart) =>
  kind === "circuit" && part === "head" ? 0 : (SHARE[part] ?? 0);

const n = (v: number) => +v.toFixed(1);
const through = (pts: Pt[]) =>
  `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}`;
const line = (d: string, color: string, width: number, extra = "") =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" fill="none"${extra}/>`;
const DRAWN: Record<LineKind, (pts: Pt[], color: string) => string> = {
  veins: (pts, color) => line(through(pts), color, 2.4),
  cracks: (pts, color) =>
    line(through(pts), color, 4, ' opacity=".35"') +
    line(through(pts), color, 1.6),
  // Right-angled, from the part's edge to a solder pad.
  circuit: (pts, color) => {
    const [[x0, y0], [x1, y1]] = [pts[0], pts[pts.length - 1]],
      bend = n((x0 + x1) / 2);
    return (
      line(`M${n(x0)} ${n(y0)}H${bend}V${n(y1)}H${n(x1)}`, color, 2.4) +
      `<circle cx="${n(x1)}" cy="${n(y1)}" r="3" fill="${color}"/>`
    );
  },
};

/** Clear room between two lines, as a share of the shorter one's length. */
const GAP = 0.2;
/**
 * A layer's largest shape and where it is drawn: the part itself. Shading
 * clipped to a part reaches past it, so what is in a clip doesn't count,
 * nor does a small mark drawn in relative steps (`mainShape` reads none).
 */
function largestShape(layer: string): (Oval & { at: number }) | null {
  let largest: (Oval & { at: number }) | null = null;
  const groups: boolean[] = [];
  for (const { 0: tag, 1: name, index } of layer.matchAll(
    /<(\/?g|path|ellipse|circle)\b[^>]*>/g,
  )) {
    if (name === "/g") groups.pop();
    else if (name === "g") groups.push(tag.includes("clip-path="));
    else if (!groups.includes(true) && !/ d="[^"]*[a-y]/.test(tag)) {
      const shape = mainShape(tag);
      if (
        shape &&
        shape.rx * shape.ry > (largest?.rx ?? 0) * (largest?.ry ?? 0)
      )
        largest = { ...shape, at: index };
    }
  }
  return largest;
}

/** The same lines from behind: on the other side of the picture. */
const turned = (pts: Pt[], { cx }: Oval) =>
  pts.map(([x, y]): Pt => [2 * cx - x, y]);

/**
 * Where a part's lines go in its layer: under what is set in it, or under its
 * outline (the main shape's path drawn again, last), or straight over it.
 */
function lineSpot(layer: string, from: number, drawn: string): number {
  const inset = layer.indexOf('<g data-inset="1"', from);
  if (inset > 0) return inset;
  const path = / d="[^"]*"/.exec(drawn)?.[0],
    outline = path ? layer.lastIndexOf(path) : -1;
  return outline > from + drawn.length
    ? layer.lastIndexOf("<", outline)
    : from + drawn.length;
}

/**
 * A part with its own lines of a print, laid in the part itself: over its
 * shading, under its outline and all that is on it (a shell's moss and
 * flowers, a boulder's fossil), and cut to its shape. `cut` lays art over a
 * shape, masked to it (art/pattern-over.ts overShape).
 */
export function withLines(
  kind: LineKind,
  layer: string,
  part: CreaturePart,
  {
    seed,
    color,
    behind,
    cut,
  }: {
    seed: string;
    color: string;
    behind: boolean;
    cut: (shape: string, art: string) => string;
  },
): string {
  const count = shareOf(kind, part),
    shape = count ? largestShape(layer) : null;
  if (!shape) return layer;
  const art = crackLines(part, shape, count, seed, GAP)
    .map(({ main }) => (behind ? turned(main, shape) : main))
    .map((pts) => DRAWN[kind](pts, color))
    .join("");
  const [drawn] = /^<[^>]*>/.exec(layer.slice(shape.at))!,
    at = lineSpot(layer, shape.at, drawn);
  return `${layer.slice(0, at)}<g data-line="${part}">${cut(drawn, art)}</g>${layer.slice(at)}`;
}
