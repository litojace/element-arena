import { mixColour } from "../../animation/colour-cycle";
import type { Fx } from "../../fx-engine";
import { iceTones, spike } from "../../fx-bits/crystal";
import { SQ } from "../../ultimate-fx/solids";
import { BEFORE, BEHIND, type Marked } from "./marked";

/**
 * Frozen, whatever froze it: a thin sheet of ice under the fighter and two
 * low clumps of crystals at its feet. Nothing moves while it holds. The rime
 * on its head and shoulders is rime.ts.
 */
const TONES = iceTones(0x8fdcff),
  SHEET = 0xdff5ff,
  UNDER = 0x4fa9dc;

/** Which way from the fighter its tall clump stands. */
export type Side = -1 | 1;
interface Crystal {
  /** From its middle: toward the tall clump's side, and before it. */
  x: number;
  y: number;
  high: number;
  half: number;
  lean: number;
}
/** The tall clump on the side it looks away from, low ones by its face. */
const CRYSTALS: readonly Crystal[] = [
  { x: 21, y: -12, high: 25, half: 5.5, lean: 0.24 },
  { x: 29, y: -8, high: 15, half: 4.5, lean: 0.42 },
  { x: -22, y: -10, high: 9, half: 4, lean: -0.3 },
  { x: 21, y: 9, high: 13, half: 5, lean: 0.2 },
  { x: 29, y: 5, high: 19, half: 5, lean: 0.34 },
  { x: -27, y: 5, high: 11, half: 4.6, lean: -0.36 },
  { x: -19, y: 10, high: 8, half: 4.4, lean: -0.14 },
];

/** `lit` 0 to 1: how far the ice has grown. */
export function drawIce(fx: Fx, m: Marked, lit: number, tall: Side) {
  const w = m.wide,
    flat = SQ * 0.62;
  fx.floorSolid
    .fillStyle(UNDER, 0.3 * lit)
    .fillEllipse(m.x, m.feetY + 1, 60 * w, 60 * w * flat)
    .fillStyle(SHEET, 0.62 * lit)
    .fillEllipse(m.x, m.feetY, 52 * w, 52 * w * flat);
  for (const c of CRYSTALS)
    spike(
      fx.stand(m.standsAt + (c.y > 0 ? BEFORE : BEHIND)),
      { x: m.x + c.x * tall * w, y: m.feetY + c.y * 0.62 * w },
      c.high * w * lit,
      c.half * w,
      c.lean * tall,
      TONES,
      Math.min(1, lit * 2),
    );
}

/** What the cold takes out of its colours; its ink stays ink. */
const CHILL = 0xd2ebff;
export const chilled = (lit: number) => mixColour(0xffffff, CHILL, lit);
