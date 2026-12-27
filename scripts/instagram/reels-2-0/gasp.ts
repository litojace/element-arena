/**
 * Astrabun's surprise when the tortoise beats her (owner, 27 Dec: "cho con
 * thỏ vẻ mặt ngạc nhiên vì rùa thắng mình"). Ours, for the film: the game's
 * champions have no surprised face (creature-design.ts Mood). Drawn on her
 * own head in her own colors: her eyes thrown wide, looking at who won, her
 * brows up and her mouth a small round "oh".
 */
import type { EmoteMove } from "../../../apps/client/src/plaza/plaza-emote-moves";

const INK = "#3b2163";
const STAR =
  "M0 -4.4L1.3 -1.5L4.4 -1.3L2 0.8L2.7 3.9L0 2.2L-2.7 3.9L-2 0.8L-4.4 -1.3L-1.3 -1.5Z";
/** One wide eye round `x`, her own dark one with its gold star shrunk in the
 * white; `look`: which way it glances (px). */
const eye = (x: number, look: number) =>
  `<ellipse cx="${x}" cy="90" rx="14" ry="16.6" fill="#ffffff" stroke="${INK}" stroke-width="2.9"/>` +
  `<ellipse cx="${x + look}" cy="91" rx="8" ry="9.4" fill="#7a4df0" stroke="${INK}" stroke-width="2.2"/>` +
  `<path d="${STAR}" transform="translate(${x + look} 92.4)" fill="#ffdf6b" stroke="none"/>` +
  `<circle cx="${x + look - 3}" cy="85.6" r="2.6" fill="#ffffff" stroke="none"/>`;
const brow = (x: number, k: number) =>
  `<path d="M${x - 7 * k} 68.5Q${x} 61 ${x + 7 * k} 65" fill="none" stroke="${INK}" stroke-width="2.7" stroke-linecap="round"/>`;
/** `look`: + to the right of the drawing (which the Plaza mirrors for whoever
 * faces right). */
export const gaspFace = (look: number) =>
  brow(77, 1) +
  brow(123, -1) +
  eye(77, look) +
  eye(123, look) +
  // Her own smile and teeth lie under this patch of her white muzzle.
  `<ellipse cx="100" cy="108.8" rx="11.4" ry="5" fill="#f3eafd" stroke="none"/>` +
  `<ellipse cx="100" cy="112.6" rx="6" ry="7.6" fill="${INK}" stroke="none"/>` +
  `<ellipse cx="100" cy="116.6" rx="4" ry="2.9" fill="#ff7fae" stroke="none"/>`;

/** She starts up off her feet, both paws out, and stands there. */
export const GASP: Omit<EmoteMove, "mood"> & { mood: "hurt" } = {
  loop: 60,
  mood: "hurt",
  keys: [
    { t: 0 },
    { t: 0.1, sq: 0.07, sink: 1 },
    { t: 0.26, y: -9, sq: -0.09, armL: 1.2, armR: -0.5, head: -0.05 },
    { t: 0.44, y: 0, sq: 0.05, armL: 1, armR: -0.4, head: 0 },
    { t: 0.58, sq: -0.02, armL: 0.95, armR: -0.4, head: 0.03 },
    { t: 59, sq: -0.02, armL: 0.95, armR: -0.4, head: 0.03 },
  ],
};
