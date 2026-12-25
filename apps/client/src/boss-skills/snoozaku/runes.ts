// The rune pads stay readable: no cloud is drawn over one.
import { SOMNARA } from "../../../../../packages/shared/src/raid";
import { clamp } from "../kit/motion";

/** How far a cloud reaches from its middle at scale 1, and over what it fades (px). */
const CLOUD = 42,
  FADE = 26;

/** How much of a cloud of this scale is seen here: none of it over a rune. */
export function offRunes(
  pads: readonly { x: number; y: number }[],
  x: number,
  y: number,
  scale: number,
) {
  const near = Math.min(...pads.map((p) => Math.hypot(p.x - x, p.y - y)));
  return clamp((near - SOMNARA.padRadius - CLOUD * scale) / FADE);
}
