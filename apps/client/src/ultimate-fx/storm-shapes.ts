import { mixColour } from "../animation/colour-cycle";
import { hash, type G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import type { Erase } from "../graphics-list/picture-sheet";
import { leaf, type Pt } from "./solids";

/** What a blizzard leaves standing (whiteout.ts): its drifts of snow and its
 * ice flowers, and the colours of them and of the storm. */
export const WHITE = 0xffffff;
export const SNOW = 0xf1f9ff;
export const SHADE = 0x9cc3e4;
export const DEEP = 0x35608f;

const body = new BandShape(),
  back = new BandShape();
/** One lump of snow, piled by a wind from the left: long lee, steep front. */
export function drift(
  g: G,
  foot: Pt,
  w: number,
  h: number,
  alpha: number,
  /** In how many stretches, end to end. */
  steps: number,
) {
  if (h < 1 || alpha <= 0) return;
  const crest = (k: number) => Math.sin(Math.PI * k ** 1.35) ** 0.8,
    at = (k: number) => foot.x + (k - 0.5) * w,
    // Flat on the floor until it has piled up.
    deep = w * 0.13 * Math.min(1, h / 9),
    fillBody = (higher: number, lower: number) => {
      body.begin();
      for (let i = 0; i <= steps; i++) {
        const k = i / steps,
          a = k * Math.PI;
        body.add(
          at(k),
          foot.y - crest(k) * (h + higher),
          foot.x - (Math.cos(a) * w) / 2,
          foot.y + Math.sin(a) * deep + lower,
        );
      }
      body.fill(g);
    };
  g.fillStyle(DEEP, 0.55 * alpha);
  fillBody(1.8, 1.6);
  g.fillStyle(SHADE, alpha);
  fillBody(0, 0);
  // Its sunlit back, up to the crest.
  back.begin();
  for (let i = 0; i <= steps; i++) {
    const over = 0.02 + (0.78 * i) / steps,
      under = 0.02 + (0.7 * i) / steps;
    back.add(
      at(over),
      foot.y - crest(over) * h,
      at(under),
      foot.y - crest(under) * h * 0.38,
    );
  }
  g.fillStyle(SNOW, alpha);
  back.fill(g);
}

/** A blade's leaf: from the flower's foot to `tip`, `half` as wide. */
interface Leaf {
  base: Pt;
  tip: Pt;
  half: number;
}
/** One crystal blade: its dark edge, itself, and the light down its middle. */
interface Blade {
  edge: Leaf;
  body: Leaf;
  vein: Leaf;
  /** On the side the light comes from. */
  lit: boolean;
}
const VEIN = 0.9;
/** An ice flower's blades: a fan, lit left and shaded right. The outer ones
 * first, the tall middle one in front. */
function bladesOf(foot: Pt, size: number, seed: number): Blade[] {
  return [0, 4, 1, 3, 2].map((i) => {
    const lean = (i - 2) * 0.46 + (hash(seed + i) - 0.5) * 0.2,
      long = size * (1 - Math.abs(i - 2) * 0.17),
      tip = {
        x: foot.x + Math.sin(lean) * long,
        y: foot.y - Math.cos(lean) * long,
      },
      half = size * 0.15;
    return {
      edge: {
        base: foot,
        tip: { x: tip.x + Math.sin(lean) * 2.5, y: tip.y - 2.5 },
        half: half + Math.min(1.8, size * 0.08),
      },
      body: { base: foot, tip, half },
      vein: {
        base: { x: foot.x - half * 0.3, y: foot.y },
        tip: { x: tip.x - half * 0.15, y: tip.y + long * 0.1 },
        half: half * 0.36,
      },
      lit: i < 2.5,
    };
  });
}
const fillLeaf = (g: G, { base, tip, half }: Leaf, color: number, alpha = 1) =>
  leaf(g, base, tip, half, color, alpha);

/** How much of a blade's colour is the caster's; the rest is white or shade. */
const TINTED = 0.45;
/** An ice flower in the caster's `color`; without one, its white and shade. */
export function iceFlower(
  g: G,
  foot: Pt,
  size: number,
  seed: number,
  color?: number,
  alpha = 1,
) {
  if (size < 2) return;
  for (const { edge, body, vein, lit } of bladesOf(foot, size, seed)) {
    const own = lit ? WHITE : SHADE;
    fillLeaf(g, edge, DEEP, alpha);
    fillLeaf(
      g,
      body,
      color === undefined ? own : mixColour(own, color, TINTED),
      alpha,
    );
    fillLeaf(g, vein, WHITE, VEIN * alpha);
  }
}
/** The caster's share of a flower's colour alone, in white: put over the
 * flower without one, in any colour, it makes the flower in that colour. */
export function flowerTint(
  g: G,
  erase: Erase,
  foot: Pt,
  size: number,
  seed: number,
) {
  for (const { edge, body, vein } of bladesOf(foot, size, seed)) {
    // A blade hides those behind it, and its light is white.
    erase(() => fillLeaf(g, edge, WHITE));
    fillLeaf(g, body, WHITE, TINTED);
    erase(() => fillLeaf(g, vein, WHITE, VEIN));
  }
}
