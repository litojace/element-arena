/**
 * Prints made of small marks: a rune, a petal, a star. Version 1 scatters
 * them as one wallpaper under every part (skin-art.ts patternSvg). A
 * redesigned champion has rounder, smaller parts, where that wallpaper cut
 * runes to stray lines and left bits of them on toes: there each mark has a
 * place of its own, measured so that all of it shows (scripts/mark-spots,
 * mark-spots.data.ts).
 */
const n = (v: number) => +v.toFixed(1);

/** A four-pointed star about (x, y). */
export const starMark = (x: number, y: number, s: number, color: string) =>
  `<path d="M${n(x)} ${n(y - s)}Q${n(x + s * 0.2)} ${n(y - s * 0.2)} ${n(x + s)} ${n(y)}Q${n(x + s * 0.2)} ${n(y + s * 0.2)} ${n(x)} ${n(y + s)}Q${n(x - s * 0.2)} ${n(y + s * 0.2)} ${n(x - s)} ${n(y)}Q${n(x - s * 0.2)} ${n(y - s * 0.2)} ${n(x)} ${n(y - s)}Z" fill="${color}"/>`;
/** A petal that starts at (x, y), turned about its middle by `turn` degrees. */
export const petalMark = (x: number, y: number, turn: number, color: string) =>
  `<path d="M${n(x)} ${n(y)}q4 -5 8 0q-4 5 -8 0z" fill="${color}" transform="rotate(${turn} ${n(x + 4)} ${n(y)})"/>`;
/** A snowflake of four strokes. */
export const snowMark = (x: number, y: number, s: number, color: string) =>
  `<path d="M${n(x - s)} ${n(y)}H${n(x + s)}M${n(x)} ${n(y - s)}V${n(y + s)}M${n(x - s * 0.7)} ${n(y - s * 0.7)}L${n(x + s * 0.7)} ${n(y + s * 0.7)}M${n(x + s * 0.7)} ${n(y - s * 0.7)}L${n(x - s * 0.7)} ${n(y + s * 0.7)}" stroke="${color}" stroke-width=".9"/>`;
/** A dot of light in its halo. */
export const glowMark = (x: number, y: number, s: number, color: string) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(s * 2.4)}" fill="${color}" opacity=".25"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(s)}" fill="${color}"/>`;
/** A cog of eight teeth. */
export const gearMark = (x: number, y: number, s: number, color: string) => {
  const teeth = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2;
    return `M${n(x + Math.cos(a) * s)} ${n(y + Math.sin(a) * s)}L${n(x + Math.cos(a) * (s + 3))} ${n(y + Math.sin(a) * (s + 3))}`;
  }).join("");
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(s)}" stroke="${color}" stroke-width="2" fill="none"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(s * 0.35)}" fill="${color}"/><path d="${teeth}" stroke="${color}" stroke-width="2.6"/>`;
};
/** A rune: a stave `h` tall with up to three angled branches, on side `s`. */
export const runeMark = (
  x: number,
  y: number,
  h: number,
  s: number,
  /** Whether each of its three branches is there, asked from the top down. */
  has: (branch: number) => boolean,
  color: string,
  width = 1.7,
) => {
  const branches = [
    `M${n(x)} ${n(y - h * 0.5)}l${n(s * 4)} ${n(h * 0.3)}`,
    `M${n(x)} ${n(y)}l${n(-s * 4)} ${n(-h * 0.35)}`,
    `M${n(x)} ${n(y + h * 0.1)}l${n(s * 4)} ${n(h * 0.35)}`,
  ]
    .filter((_, i) => has(i))
    .join("");
  return `<path d="M${n(x)} ${n(y - h * 0.5)}V${n(y + h * 0.5)}${branches}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
};
/** A plate's status light: a short bar from (x, y), or a dot about it. */
export const lightMark = (x: number, y: number, bar: boolean, color: string) =>
  bar
    ? `<rect x="${n(x)}" y="${n(y)}" width="7" height="2" rx="1" fill="${color}"/>`
    : `<circle cx="${n(x)}" cy="${n(y)}" r="1.6" fill="${color}"/>`;
/** A crystal's face: a triangle whose corners are `s` from (x, y). */
const facetMark = (
  x: number,
  y: number,
  s: number,
  turn: number,
  color: string,
) => {
  const corners = [0, 125, 215].map((step) => {
    const a = ((turn + step) * Math.PI) / 180;
    return `${n(x + Math.cos(a) * s)} ${n(y + Math.sin(a) * s)}`;
  });
  return `<path d="M${corners.join("L")}Z" fill="${color}" fill-opacity=".35" stroke="${color}" stroke-width=".9"/>`;
};

/** One mark: its middle, its size, and which of its kind's variants it is. */
export type Mark = readonly [
  x: number,
  y: number,
  size: number,
  variant: number,
];
interface MarkKindRules {
  sizes: readonly [min: number, max: number];
  /** How far from its middle a mark of a size draws, its lines' width in. */
  reach: (size: number) => number;
  /** A thin mark's bones from its middle, and its lines' half width. */
  bones?: (
    size: number,
    variant: number,
  ) => readonly (readonly [x: number, y: number])[];
  half?: number;
  /** How many ways it can be drawn at one size. */
  variants: number;
  /** One mark for about this much of what shows of a part (square units). */
  every: number;
  /** Clear room between two marks (units). */
  apart: number;
  draw: (mark: Mark, color: string) => string;
}
/** The runes with two branches or three: a bare stave reads as a stray line. */
const RUNES = [0b111, 0b011, 0b101, 0b110];
const runeOf = (variant: number) => ({
  branches: RUNES[variant >> 1],
  side: variant & 1 ? 1 : -1,
});
/** Under a rune: its light lines would be lost on a pale belly. */
const RUNE_EDGE = "#14101f";
export const MARKS = {
  runes: {
    sizes: [7, 12],
    reach: (h) => Math.hypot(h / 2, 4) + 0.9,
    variants: RUNES.length * 2,
    every: 500,
    apart: 3,
    half: 0.9,
    bones: (h, v) => {
      const { branches, side } = runeOf(v);
      return [
        [0, -h / 2],
        [0, -h / 4],
        [0, 0],
        [0, h / 4],
        [0, h / 2],
        ...(branches & 1 ? ([[side * 4, h * -0.2]] as const) : []),
        ...(branches & 2 ? ([[side * -4, h * -0.35]] as const) : []),
        ...(branches & 4 ? ([[side * 4, h * 0.45]] as const) : []),
      ];
    },
    draw: ([x, y, h, v], color) => {
      const { branches, side } = runeOf(v);
      const rune = (ink: string, width?: number) =>
        runeMark(x, y, h, side, (i) => !!(branches & (1 << i)), ink, width);
      return rune(RUNE_EDGE, 3.3) + rune(color);
    },
  },
  petals: {
    sizes: [8, 8],
    reach: () => 4.2,
    variants: 12,
    every: 650,
    apart: 4,
    draw: ([x, y, , v], color) => petalMark(x - 4, y, v * 30, color),
  },
  stars: {
    sizes: [1.4, 3.6],
    reach: (s) => s,
    variants: 1,
    every: 480,
    apart: 4,
    draw: ([x, y, s], color) => starMark(x, y, s, color),
  },
  snow: {
    sizes: [1.8, 3.6],
    reach: (s) => s + 0.5,
    variants: 1,
    every: 600,
    apart: 4,
    draw: ([x, y, s], color) => snowMark(x, y, s, color),
  },
  glowdots: {
    sizes: [1, 2.8],
    reach: (s) => s * 2.4,
    variants: 1,
    every: 600,
    apart: 3,
    draw: ([x, y, s], color) => glowMark(x, y, s, color),
  },
  gears: {
    sizes: [4, 11],
    reach: (s) => s + 3.6,
    variants: 1,
    every: 1000,
    apart: 3,
    draw: ([x, y, s], color) => gearMark(x, y, s, color),
  },
  facets: {
    sizes: [5, 10],
    reach: (s) => s + 0.6,
    variants: 12,
    every: 700,
    apart: 3,
    draw: ([x, y, s, v], color) => facetMark(x, y, s, v * 30, color),
  },
  /** Its status lights: the seams are drawn by patternSvg. */
  plating: {
    sizes: [7, 7],
    reach: () => 3.7,
    variants: 2,
    every: 900,
    apart: 9,
    draw: ([x, y, , v], color) =>
      v
        ? lightMark(x, y, false, color)
        : lightMark(x - 3.5, y - 1, true, color),
  },
} as const satisfies Record<string, MarkKindRules>;
export type MarkKind = keyof typeof MARKS;
export const isMarkPrint = (kind: string): kind is MarkKind => kind in MARKS;
export const markRules = (kind: MarkKind): MarkKindRules => MARKS[kind];

export const marksSvg = (
  kind: MarkKind,
  marks: readonly Mark[],
  color: string,
) => marks.map((mark) => markRules(kind).draw(mark, color)).join("");
