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

/** The stars go out in so many steps, each a picture of its own. */
const STEPS = 6;
/** What the same eyes are called with their stars so far `gone`, 0 to 1. */
export function plainKey(eyes: string, gone = 1) {
  const step = Math.round(gone * STEPS);
  return step ? `${eyes}~plain${step}` : eyes;
}
/** A star that is so far gone: still white, and thinner. */
const fading = (star: string, gone: number) =>
  gone < 1 ? star.replace(/\/>$/, ` opacity="${(1 - gone).toFixed(2)}"/>`) : "";
/** The same eyes with their stars going out, from the first step to the last. */
export const dimmingEyes = (eyes: RigAsset) =>
  Array.from({ length: STEPS }, (_, i) => plainEyes(eyes, (i + 1) / STEPS));
/** The same eyes with their stars so far `gone`. */
export function plainEyes(eyes: RigAsset, gone = 1): RigAsset {
  const drawn = atob(eyes.url.slice(SVG.length)),
    plain = drawn.replace(
      STAR,
      (star, x, right, y) =>
        lightIn(Number(x), Number(y), Number(right) - Number(x)) +
        fading(star, gone),
    );
  if (plain === drawn) throw new Error(`${eyes.key}: no star in these eyes`);
  return { ...eyes, key: plainKey(eyes.key, gone), url: SVG + btoa(plain) };
}
