/**
 * The seven notes held on the hall's floor after the Octave
 * (docs/story/finale.md, "After T4"): a pool of each Keeper's colour round
 * the ring, DO to TI, and a gap at the back where nobody stands. Only the
 * light: it is laid over the hall and its shadows.
 */
import { NOTE_COLOURS } from "../../../octave/note-colours";
import { FRAME } from "../vale-frame";
import { bloom, mix, type Ctx, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";

const RING = { x: FRAME.w / 2, y: 736, rx: 830, ry: 84 } as const;
/** Eight places round the ring; the eighth is the gap. */
const PLACES = NOTE_COLOURS.length + 1;
/** How high the light stands over its pool. */
const BEAM = 420;
const WHITE: RGB = [255, 250, 236];

const rgb = (colour: number): RGB => [
  (colour >> 16) & 255,
  (colour >> 8) & 255,
  colour & 255,
];

function pool(c: Ctx, colour: RGB, x: number, y: number, near: number) {
  const w = 190 * near;
  // The light standing over it, thinner as it goes up.
  for (let k = 0; k < 9; k++)
    bloom(
      c,
      x,
      y - (BEAM * near * k) / 9,
      w * (0.8 - k * 0.05),
      60 * near,
      colour,
      0.34 * (1 - k / 9),
    );
  bloom(c, x, y, w, 40 * near, colour, 0.95);
  bloom(c, x, y, w * 0.62, 22 * near, mix(colour, WHITE, 0.6), 0.95);
}

function sevenPools(c: Ctx) {
  const places = NOTE_COLOURS.map((colour, i) => {
    // From the gap at the back, round by the left.
    const a = -Math.PI / 2 - ((i + 1) / PLACES) * Math.PI * 2;
    return {
      colour: rgb(colour),
      x: RING.x + Math.cos(a) * RING.rx,
      y: RING.y + Math.sin(a) * RING.ry,
      near: 1 + 0.18 * Math.sin(a),
    };
  }).sort((p, q) => p.y - q.y);
  for (const { colour, x, y, near } of places) pool(c, colour, x, y, near);
}

export const ROOTS_SEVEN_SET = {
  id: "roots-seven",
  pictures: {
    // All soft light: a quarter of the pixels shows the same.
    "roots-seven-lights": { ...FRAME, scale: 0.4, paint: sevenPools },
  },
} satisfies ScenerySet;
