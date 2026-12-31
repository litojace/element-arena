/**
 * Pangrove's sprout bent over double (ComicActor.crest `bent`): what it
 * points at is right under its feet (the finale's opening). Its own rig
 * parts, the crest drawn again from the same root: one stem, thick where it
 * grows and thin at its end, up and over its brow, its two leaves hanging
 * straight down before its nose. It still springs as its crest does. Seen
 * from the side it faces, where the arch reads as one.
 */
import type { RigAsset } from "../../../animation/assets";
import { alterer } from "./altered-assets";

const SIDE_CREST = /-left-flame$/;
/** Its crop: the arch reaches over the head and out before it (art units). */
const CROP = { x: 12, y: 2, w: 116, h: 96 };
/**
 * The sprout as champion-redesign/plush/pangrove.ts draws it: the stem's
 * outline, the stem, then each leaf and its vein. It stands in two groups
 * that scale it; `UNSCALED` undoes them, so what is drawn here is in the
 * art's own units.
 */
const SPROUT = /<path d="M101 52Q.*?(?=<\/g>)/s;
const UNSCALED = 'transform="matrix(.7914 0 0 .8547 20.86 17.146)"';

type Point = readonly [number, number];
/** The stem's middle, from between its crest's leaves to its hanging end. */
const STEM: readonly [Point, Point, Point, Point] = [
  [101.5, 46],
  [103, 14],
  [52, 0],
  [32, 52],
];
/** Half its width at the root and at the end. */
const ROOT = 3.4,
  END = 1.5;

const along = (k: number): Point => {
  const q = 1 - k,
    w = [q * q * q, 3 * q * q * k, 3 * q * k * k, k * k * k];
  return [0, 1].map((i) =>
    STEM.reduce((sum, p, j) => sum + p[i] * w[j], 0),
  ) as unknown as Point;
};
/** The stem's outline: down one side of its middle, back up the other. */
function stemPath() {
  const steps = 24;
  const sides: [string[], string[]] = [[], []];
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const [x, y] = along(k),
      [bx, by] = along(Math.max(0, k - 0.01)),
      [ax, ay] = along(Math.min(1, k + 0.01));
    const long = Math.hypot(ax - bx, ay - by);
    const half = ROOT + (END - ROOT) * k;
    const nx = (-(ay - by) / long) * half,
      ny = ((ax - bx) / long) * half;
    sides[0].push(`${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}`);
    sides[1].unshift(`${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}`);
  }
  return `M${[...sides[0], ...sides[1]].join("L")}Z`;
}

interface Colors {
  stem: string;
  leaf: string;
  vein: string;
}
/** The stem over its brow, and a leaf hanging on each side of its end. */
const bent = ({ stem, leaf, vein }: Colors) =>
  `<g ${UNSCALED}>` +
  `<path d="${stemPath()}" fill="${stem}" stroke-width="2"/>` +
  `<path d="M32 50Q17 58 18 82Q33 74 32 50Z" fill="${leaf}" stroke-width="2"/>` +
  `<path d="M32 50Q49 56 50 78Q35 72 32 50Z" fill="${leaf}" stroke-width="2"/>` +
  `<path d="M30 56Q23 65 21 75M34 55Q42 63 46 72" fill="none" stroke="${vein}" stroke-width="1.4" opacity=".75"/>` +
  `</g>`;

/** The sprout's own colors, read off its drawing. */
function colorsOf(drawn: string): Colors | undefined {
  const [, stem, vein] = [...drawn.matchAll(/ stroke="(#\w+)"/g)].map(
    ([, color]) => color,
  );
  const [, leaf] = / fill="(#\w+)"/.exec(drawn) ?? [];
  return stem && vein && leaf ? { stem, leaf, vein } : undefined;
}

const bend = alterer("~bent", (svg, part) => {
  if (!SIDE_CREST.test(part.key)) return { svg };
  const drawn = SPROUT.exec(svg)?.[0];
  const colors = drawn && colorsOf(drawn);
  if (!drawn || !colors)
    throw new Error(`bent-sprout: no sprout as it was in ${part.key}`);
  const [x, y] = /viewBox="([^"]+)"/.exec(svg)![1].split(" ").map(Number);
  const { w, h } = CROP;
  return {
    svg: svg
      .replace(drawn, bent(colors))
      .replace(/viewBox="[^"]+"/, `viewBox="${CROP.x} ${CROP.y} ${w} ${h}"`),
    width: w,
    height: h,
    // It hangs from the same point of the head.
    originX: (part.originX * part.width + x - CROP.x) / w,
    originY: (part.originY * part.height + y - CROP.y) / h,
  };
});

/** Pangrove in its own look, its sprout bent over. */
export const bentSproutAssets = (): RigAsset[] => bend("pangrove");
