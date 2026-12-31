import { mixColour } from "../animation/colour-cycle";
import type { Fx } from "../fx-engine";
import type { G } from "../fx-kits";
import { StillDrawings } from "../graphics-list/still-drawings";
import { iceTones, spike } from "../fx-bits/crystal";
import { SQ } from "../ultimate-fx/solids";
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

/** The sheet, and each clump, before and behind, for either side. */
const stills = new StillDrawings<string>(5);
const FLAT = SQ * 0.62;
/** How high a crystal is when it first shows: flatter, it is a grey smear. */
const BUD = 0.35;

function sheet(g: G, alpha: number) {
  g.fillStyle(UNDER, 0.3 * alpha)
    .fillEllipse(0, 1, 60, 60 * FLAT)
    .fillStyle(SHEET, 0.62 * alpha)
    .fillEllipse(0, 0, 52, 52 * FLAT);
}

/** `lit` 0 to 1: how far the ice has grown. */
export function drawIce(fx: Fx, m: Marked, lit: number, tall: Side) {
  const w = m.wide;
  stills.put(fx.floorSolid, "sheet", m.x, m.feetY, lit, sheet, {
    wider: w,
    higher: w,
  });
  for (const [name, off] of [
    ["behind", BEHIND],
    ["before", BEFORE],
  ] as const)
    stills.put(
      fx.stand(m.standsAt + off),
      `${name} ${tall}`,
      m.x,
      m.feetY,
      Math.min(1, lit * 2),
      (g, alpha) => {
        for (const c of CRYSTALS)
          if (c.y > 0 === off > 0)
            spike(
              g,
              { x: c.x * tall, y: c.y * 0.62 },
              c.high,
              c.half,
              c.lean * tall,
              TONES,
              alpha,
            );
      },
      { wider: w, higher: w * (BUD + (1 - BUD) * lit) },
    );
}

/** What the cold takes out of its colours; its ink stays ink. */
const CHILL = 0xd2ebff;
/** The tint `own` (none: its own colours), `lit` of the way into the cold. */
export const chilled = (lit: number, own = 0xffffff) =>
  mixColour(own, multiplied(own, CHILL), lit);

/** Two tints, one over the other. */
function multiplied(a: number, b: number) {
  const at = (shift: number) =>
    Math.round((((a >> shift) & 0xff) * ((b >> shift) & 0xff)) / 0xff) << shift;
  return at(16) | at(8) | at(0);
}
