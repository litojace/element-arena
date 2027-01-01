/**
 * The sky over Dozy Heights and the sea of cloud under it, for the trail and
 * chapter 4's clues.
 */
import { FRAME, HORIZON } from "../vale-frame";
import type { Ctx } from "./brush";
import { cloudSeaOf } from "./cloud-sea";
import type { HeightsLight } from "./heights-light";
import {
  crescentMoon,
  dome,
  starField,
  streaks,
  type Moon,
} from "./heights-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** The evening sky and the sea of cloud under it. */
export function openSky(c: Ctx, light: HeightsLight, moon?: Moon) {
  dome(c, light);
  starField(c, light, moon);
  streaks(c, light);
  crescentMoon(c, light, moon);
  cloudSeaOf(c, light, { hy: HY, bottom: H + 60, w: W, loose: 1 });
}
