/**
 * Eyes with nothing sparkling in them: the game draws stars in some eyes
 * (Voltkit's), and a blank look has none. One small soft light stays where the
 * big star was: he is lost for words, not lifeless.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";

const SVG = "data:image/svg+xml;base64,";
/** A white star of four points, as creature-design.ts writes one: its top, and
 *  the point to its right. */
const STAR =
  /<path d="M([\d.]+) [\d.]+Q[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)(?:Q[^"Q]*){3}Z" fill="#ffffff" stroke="none"\/>/g;
/** A star this big, in art units, leaves a light; so big, of its own size. */
const BIG = 3;
const LIGHT = 0.4;

/** What is left of the star about (x, y) with points `r` long. */
const lightIn = (x: number, y: number, r: number) =>
  r < BIG
    ? ""
    : `<circle cx="${x}" cy="${y}" r="${(r * LIGHT).toFixed(2)}" fill="#ffffff" opacity=".8" stroke="none"/>`;

/** What the same eyes without their stars are called. */
export const plainKey = (eyes: string) => `${eyes}~plain`;
/** The same eyes without their stars. */
export function plainEyes(eyes: RigAsset): RigAsset {
  const drawn = atob(eyes.url.slice(SVG.length)),
    plain = drawn.replace(STAR, (_, x, right, y) =>
      lightIn(Number(x), Number(y), Number(right) - Number(x)),
    );
  if (plain === drawn) throw new Error(`${eyes.key}: no star in these eyes`);
  return { ...eyes, key: plainKey(eyes.key), url: SVG + btoa(plain) };
}
