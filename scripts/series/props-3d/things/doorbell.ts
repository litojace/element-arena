/** The bell by Coilemur's iron door: a brass dome with its button on a small
 *  plate, which hangs on the wall. */
import {
  at,
  ball,
  lathe,
  moved,
  plate,
  roundedLine,
  turned,
  type Spot,
} from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";
import { ROOF_UNIT, roofInk } from "./roof-ink";

const PLATE: Look = {
    ...{ flat: "#59607c", shade: "#3c4259", light: "#7c84a2" },
    ...{ shadeAt: -0.1, lightAt: 0.8, soft: 0.1 },
  },
  BRASS: Look = {
    ...{ flat: "#f4c04d", shade: "#a9701d", light: "#ffe7a0" },
    ...{ shadeAt: 0.02, lightAt: 0.78, soft: 0.2 },
    gloss: {
      ...{ from: [-0.62, -0.32], to: [-0.3, -0.64], wide: 0.17 },
      ...{ color: "#fffbe6", much: 0.95 },
    },
  },
  BUTTON: Look = {
    ...{ flat: "#ff6a5a", shade: "#c03a33", shadeAt: 0.05, soft: 0.15 },
    gloss: {
      ...{ from: [-0.35, -0.42], to: [-0.3, -0.46], wide: 0.42 },
      ...{ color: "#ffffff", much: 0.85 },
    },
  };
/** What stands out of the plate, turned about the way to us. */
const out = (profile: readonly (readonly [number, number])[]) =>
  moved(moved(lathe(profile), turned({ x: 90 })), at(0, 2));
const THICK = 4;
/** A screw in each corner of the plate would be lost at this size: one slot. */
const slot: Spot[] = [
  [-6.6, -12.4, 0.05],
  [6.6, -12.4, 0.05],
];
const pieces: Piece[] = [
  { name: "plate", mesh: plate(roundedLine(28, 34, 6), THICK), look: PLATE },
  {
    ...{ name: "dome", look: BRASS },
    mesh: out([
      ...([
        [0, -1],
        [10.6, -1],
        [10.6, 1.4],
        [9.8, 4],
      ] as const),
      ...([
        [8, 6],
        [5.6, 7.2],
        [0, 7.6],
      ] as const),
    ]),
  },
  {
    ...{ name: "button", look: BUTTON },
    mesh: moved(ball([5, 5, 3.4], [0, 2, 7.4], 16), (s) => s),
  },
];
export const doorbell: Thing = {
  ...{ unit: ROOF_UNIT, ink: roofInk(2.8, 2) },
  pieces,
  marks: [{ line: slot, color: "#0d0d0f", wide: 2.2, much: 0.7 }],
  weight: [0, 1, 0.5],
  grips: { button: [0, 2, 10.8], back: [0, 0, -THICK] },
};
