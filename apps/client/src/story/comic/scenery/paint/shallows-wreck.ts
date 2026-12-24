/**
 * At the Wreck (chapter 2, panels 5 and 6), painted by scripts/story-paint
 * over shallows.ts's sky and sea:
 *
 * - `shallows-wreck`: the hull close on the left, its anchor before it, dry
 *   sand where the cast stands, a thin current running across the frame's
 *   foot, old mooring posts off to the right;
 * - `shallows-wave` and `shallows-slide`: the tea-time wave, and the same
 *   wave frozen, for a panel to place and fade between;
 * - `shallows-surge` and `shallows-column`: panel 2's long wave and the
 *   water over the idol.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { clamp01, fbm, type Ctx } from "./brush";
import { flats, strandline, type Lay } from "./shallows-flats";
import { oldPosts, shipAnchor, wreck } from "./shallows-hull";
import { current } from "./shallows-tide";
import {
  COLUMN_SIZE,
  SURGE_SIZE,
  WAVE_SIZE,
  column,
  slide,
  surge,
  wave,
} from "./shallows-waves";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** Where the sand gives way to the current at x. */
const bank = (x: number) => 834 + (fbm(x / 300, 0.5, 251, 3) - 0.5) * 46;
/** Firm sand under the cast, down to the current. */
const lay: Lay = (_x, y) => -clamp01((y - HY - 100) / 70) * 0.16;

function wreckside(c: Ctx) {
  flats(c, { lay });
  strandline(c, 252, { foot: 800, lay });
  current(c, bank);
  oldPosts(c, [
    [W * 0.79, HY + 168, 190, 0.06],
    [W * 0.838, HY + 138, 142, -0.09],
    [W * 0.872, HY + 116, 118, 0.13],
    [W * 0.897, HY + 100, 84, 0.02],
  ]);
  wreck(c, W * 0.215, HY + 136, 700);
  shipAnchor(c, W * 0.384, HY + 182, 158);
}

export const SHALLOWS_WRECK_SET = {
  id: "shallows-wreck",
  pictures: {
    "shallows-wreck": { w: W, h: H, scale: DEN_SCALE, paint: wreckside },
    "shallows-wave": { ...WAVE_SIZE, scale: DEN_SCALE, paint: wave },
    "shallows-slide": { ...WAVE_SIZE, scale: DEN_SCALE, paint: slide },
    "shallows-surge": { ...SURGE_SIZE, scale: DEN_SCALE, paint: surge },
    "shallows-column": { ...COLUMN_SIZE, scale: DEN_SCALE, paint: column },
  },
} satisfies ScenerySet;
