import type { Kit } from "./plush/soft";
import type { Layers } from "./registry";

/** An ear that stands behind the head, the one nearer to the player. */
export interface NearEar {
  /** Its drawing, as it is behind the head. */
  art: string;
  /** Its outline, as one SVG shape. */
  shape: string;
}
const IN_FRONT = '<g data-mark="near-ear">';
/** Whether a layer holds an ear that comes out in front of a hat. */
export const isNearEar = (svg: string) => svg.includes(IN_FRONT);
/**
 * Something a costume puts on the ears' own layer that must not swing: the
 * ears, and whatever hangs on their far layer, then turn a little only.
 */
export const holdsEars = (art: string) => `${IN_FRONT}${art}</g>`;
const ALL = "M-100 -100H300V300H-100Z";

/**
 * Side on, the ears that stand behind the head: the `far` one and the near one.
 * `inFront`: that one once more, for over a hat (skins/ear-and-hat.ts). It
 * comes out where the edge of the `skull` runs under the hat, along a line like
 * a slit in the cloth. The one behind the head stays, and both turn together, a
 * little only (rig-limbs.ts `holdInHat`), so its root never opens.
 */
export const earsInProfile = (
  k: Kit,
  far: string,
  { art, shape }: NearEar,
  skull: string,
  inFront: boolean,
): Layers => ({
  earFar: far + art,
  ears: inFront
    ? `${IN_FRONT}${k.within(
        art,
        `<path clip-rule="evenodd" d="${ALL}${skull}"/>`,
      )}${k.within(`<path d="${skull}" fill="none"/>`, shape)}</g>`
    : "",
});
