/**
 * Eyes with nothing sparkling in them: the game draws stars in some eyes
 * (Voltkit's), and a blank look has none. The small round glint stays, or the
 * eye would be a hole.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";

const SVG = "data:image/svg+xml;base64,";
/** A white star of four points, as creature-design.ts writes one. */
const STAR =
  /<path d="M[^"Q]*(?:Q[^"Q]*){4}Z" fill="#ffffff" stroke="none"\/>/g;

/** What the same eyes without their stars are called. */
export const plainKey = (eyes: string) => `${eyes}~plain`;
/** The same eyes without their stars. */
export function plainEyes(eyes: RigAsset): RigAsset {
  const drawn = atob(eyes.url.slice(SVG.length)),
    plain = drawn.replace(STAR, "");
  if (plain === drawn) throw new Error(`${eyes.key}: no star in these eyes`);
  return { ...eyes, key: plainKey(eyes.key), url: SVG + btoa(plain) };
}
