import { smoothstep } from "../../animation/fade-curves";
import { TAU, hash, type G } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/solids";
import { broken, drawCracks } from "../cracks";
import type { MarkLook, MarkView } from "../mark";
import { patchesOn } from "../patches";
import { WAYS, frayedPatch, lay, outTo, softPatch } from "../shapes";

/**
 * What fire leaves in the floor: soot, darkest where it burnt longest, with
 * ash lying in it. Its last embers are out half a second after the blow; from
 * then on it is matt, and nobody takes it for floor that still burns.
 */
const SOOT = 0x1a100c,
  CHAR = 0x0d0807,
  ASH = 0xb7aaa0,
  /** The raw floor on a crack's lip. */
  RAW = 0xd9c4ab,
  EMBER = 0xff7a22,
  /** A mark that was given no color of its own. */
  NO_COLOR = 0xffffff;
/** When its embers start to go out, and are out (s). */
const EMBERS = { go: 0.1, out: 0.5 };

const nameOf = (what: string, { r, seed }: MarkView) =>
  `${what}:${Math.round(r)}:${seed % WAYS}`;

/** Its torn skins: how far out each reaches, how ragged and how dark it is. */
const SKINS = [
  { out: 1, rough: 0.4, dark: 0.24 },
  { out: 0.74, rough: 0.56, dark: 0.27 },
];
/**
 * Soot round (0, 0), licked outward in tongues: skins torn each its own way
 * over a soft heart, every one thinning out to nothing at a frayed edge, and
 * thin enough for the court's own floor to show through.
 */
function drawSoot(g: G, r: number, seed: number, dark: number, alpha: number) {
  softPatch(g, r, seed + 13, CHAR, 0.38 * dark, alpha);
  SKINS.forEach((skin, i) =>
    frayedPatch(
      g,
      r * skin.out,
      seed + i * 29,
      skin.rough,
      SOOT,
      skin.dark * dark,
      alpha,
    ),
  );
}
/** Flakes of ash in it, pale and thin: on a dark floor they are what one sees. */
function drawAsh(
  g: G,
  { x, y, r }: Blot,
  seed: number,
  count: number,
  alpha: number,
  /** How large each flake is. */
  size = 0.42,
) {
  g.fillStyle(ASH, 0.42 * alpha);
  for (const { outline } of patchesOn(
    { r: r * 0.7, angle: 0, spread: 0 },
    seed,
    count,
    size,
  ))
    g.fillPoints(
      outline.map((p) => ({ x: x + p.x, y: y + p.y })),
      true,
    );
}
/** Embers in its torn edge, in whatever color they are put. */
function drawEmbers(g: G, r: number, seed: number, count: number, a: number) {
  g.fillStyle(EMBER, a);
  for (let i = 0; i < count; i++) {
    const at = outTo(
        0,
        0,
        r * (0.34 + 0.36 * hash(seed + i * 5)),
        ((i + 0.7 * hash(seed + i * 3)) / count) * TAU,
      ),
      size = 1.3 + 1.5 * hash(seed + i * 7);
    g.fillEllipse(at.x, at.y, size * 2.4, size * 1.7, 8);
  }
}

/** Soot, ash and dying embers, as `m` lies now. */
function burnt(g: G, m: MarkView, dark: number) {
  const { x, y, r, seed, age, alpha, plain, color } = m,
    way = seed % WAYS;
  lay(g, nameOf(`soot${dark}`, m), { x, y }, alpha, (g, a) =>
    drawSoot(g, r, way * 67, dark, a),
  );
  if (plain) return;
  lay(g, nameOf("ash", m), { x, y }, alpha, (g, a) =>
    drawAsh(g, { x: 0, y: 0, r }, way * 31 + 5, r < 45 ? 6 : 11, a),
  );
  const glows = 1 - smoothstep(EMBERS.go, EMBERS.out, age);
  if (glows > 0)
    lay(
      g,
      nameOf("embers", m),
      { x, y },
      alpha * glows,
      (g, a) => drawEmbers(g, r, way * 19 + 2, r < 45 ? 5 : 9, a),
      1,
      color === NO_COLOR ? EMBER : color,
    );
}

/** Fire came down here: a burn in the floor. */
export const SCORCH: MarkLook = {
  life: 2.6,
  paint: (g, m) => burnt(g, m, 1.3),
};

/** The heaviest fire: the floor under the burn is pressed in and cracked. */
export const BURNT_DENT: MarkLook = {
  life: 3.2,
  paint(g, m) {
    burnt(g, m, 1.4);
    const { x, y, r, seed, alpha, plain } = m;
    if (plain) return;
    const way = seed % WAYS;
    // Short: they stay in the soot, which is what one sees of it first.
    lay(g, nameOf("burnt-cracks", m), { x, y }, 0.85 * alpha, (g, a) =>
      drawCracks(g, broken(r * 0.78, way * 41 + 3, 5).cracks, CHAR, RAW, a),
    );
  },
};

/** Where soot lies along a strip, over a cone or in one spot, each patch well
 * inside it. */
export interface Blot extends Pt {
  r: number;
}
export function blotsOn(
  { r, angle, long, spread }: Pick<MarkView, "r" | "angle" | "long" | "spread">,
  seed: number,
  /** One simple row of them. */
  plain: boolean,
): Blot[] {
  if (long) {
    // So near that each runs on into the next: apart, they are a row of dots.
    const n = Math.max(2, Math.round(long / (r * (plain ? 0.95 : 0.8))));
    return Array.from({ length: n }, (_, i) => {
      const size = r * (0.62 + 0.38 * hash(seed + i * 3)),
        // The ends stay in the strip as well.
        along = size + ((long - 2 * size) * i) / (n - 1),
        aside = (r - size) * (hash(seed + i * 7) * 2 - 1),
        on = outTo(0, 0, along, angle);
      return { ...outTo(on.x, on.y, aside, angle + TAU / 4), r: size };
    });
  }
  if (!spread) return [{ x: 0, y: 0, r }];
  // The further out, the more of them side by side.
  return (plain ? [1, 2] : [1, 2, 3]).flatMap((beside, row, rows) => {
    const out = r * (0.34 + (0.46 * row) / (rows.length - 1));
    return Array.from({ length: beside }, (_, i) => {
      const size = Math.min(
          r - out,
          out * Math.sin(Math.min(spread, TAU / 4)),
          r * (0.24 + 0.06 * hash(seed + row * 5 + i)),
        ),
        room = Math.max(0, spread - Math.asin(size / out)),
        way = beside === 1 ? 0 : (2 * i) / (beside - 1) - 1;
      return { ...outTo(0, 0, out, angle + room * way), r: size };
    });
  });
}

/** One lick's worth of soot, no more than a shade on the floor. */
function singe(
  g: G,
  blot: Blot,
  seed: number,
  dark: number,
  alpha: number,
  ash: boolean,
) {
  softPatch(g, blot.r, seed, SOOT, dark, alpha, blot);
  frayedPatch(g, blot.r, seed + 7, 0.7, SOOT, 0.5 * dark, alpha, blot);
  if (ash) drawAsh(g, blot, seed + 3, 4, 0.8 * alpha, 1);
}
/** A light singe along a strip, over a cone or in one spot, `dark` at most in
 * the middle of a patch. */
const singed = (dark: number): MarkLook => ({
  life: 2,
  paint(g, m) {
    const { x, y, r, angle, long, spread, seed, alpha, plain } = m,
      way = seed % WAYS,
      lies = [r, long].map(Math.round).join(":"),
      turned = [angle, spread].map((a) => a.toFixed(2)).join(":");
    lay(
      g,
      `singed${dark}:${plain}:${lies}:${turned}:${way}`,
      { x, y },
      alpha,
      (g, a) =>
        blotsOn({ r, angle, long, spread }, way * 23, plain).forEach(
          (blot, i) => singe(g, blot, way * 67 + i * 11, dark, a, !plain),
        ),
    );
  },
});
/** Fire only ran over it. */
export const SINGED = singed(0.24);
/** The same on dark stone, where a light singe is not seen. */
export const SINGED_STONE = singed(0.46);
