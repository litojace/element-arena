/**
 * Eyes of somebody afraid. From the side the game keeps a story brow nearly
 * level, for want of room over it (art/story-eye.ts), and a level brow over a
 * wide eye reads as cross. Here its end by the nose goes up, clearly.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";

const SVG = "data:image/svg+xml;base64,";
/** The brow as art/story-eye.ts writes one: its end away from the nose, its
 *  bow, and its end by the nose. */
const BROW =
  /<path d="M([-\d.]+) ([-\d.]+)Q([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"( stroke="[^"]*" stroke-width="3\.4")/g;
/** How far each part of it goes up, in art units; the outer end comes down.
 *  Under what is worn right over it (Voltkit's goggles) all of it is lower. */
const RISES = {
  bare: { outer: -1.2, bow: 3, nose: 5 },
  covered: { outer: -4, bow: -0.6, nose: 0.6 },
} as const;
const COVERED = /^rig-voltkit-/;

export const afraidKey = (eyes: string) => `${eyes}~afraid`;
/** Some faces have none in some views: what is worn there covers it. */
export const hasBrow = (eyes: RigAsset) =>
  atob(eyes.url.slice(SVG.length)).search(BROW) >= 0;
/** The same eyes with their brows drawn up in the middle. */
export function afraidEyes(eyes: RigAsset): RigAsset {
  const drawn = atob(eyes.url.slice(SVG.length)),
    rises = RISES[COVERED.test(eyes.key) ? "covered" : "bare"],
    up = (y: string, by: number) => (Number(y) - by).toFixed(2),
    afraid = drawn.replace(
      BROW,
      (_, x, y, bowX, bowY, noseX, noseY, ink) =>
        `<path d="M${x} ${up(y, rises.outer)}Q${bowX} ${up(bowY, rises.bow)} ${noseX} ${up(noseY, rises.nose)}"${ink}`,
    );
  if (afraid === drawn) throw new Error(`${eyes.key}: no brow to raise`);
  return { ...eyes, key: afraidKey(eyes.key), url: SVG + btoa(afraid) };
}
