/**
 * Prism Promenade's trail (land.ts says what the two layers are): the
 * boulevard from the West Arch to the Sun Atrium, a runway of rose marble
 * down its middle, the town's glass roofs across the lawn behind it, and
 * at its end the Keeper's doors, ajar, with the Glare pouring out. Once
 * Prismell is won the Glare is gone (evening-land.ts).
 */
import { blob, type Ctx } from "../../../../comic/scenery/paint/brush";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import type { TrailLand } from "../land";
import { SHOWN_H, type TrailFrame } from "../trail-frame";
import { boulevard, lawnAndTown, longWater, settingOf } from "./boulevard";
import { PROMENADE_HOUR } from "./hour";
import { doorLight, lampGlows, lampsOf, windowsOf } from "./light";

function ground(c: Ctx, frame: TrailFrame) {
  const hour = PROMENADE_HOUR;
  const setting = settingOf(frame);
  const { placements, hall, last } = setting;
  lawnAndTown(c, frame, setting, hour.haze);
  // The Glare stands over the hall, and whitens what is near it.
  if (hall) blob(c, hall.x, hall.y - 120, 900, 330, PROM.white, 0.4);
  longWater(c, frame, setting, hour);
  boulevard(c, frame, setting, { light: last[0], shade: hour.shade });
  const lamps = lampsOf(placements);
  hour.relight(c, frame.w, [...lamps, ...windowsOf(placements)]);
  lampGlows(c, lamps);
  if (hall) doorLight(c, hall, last);
  // The cut's edge at the picture's foot stays clean.
  c.clearRect(0, SHOWN_H + 8, frame.w, 20);
}

export const PROMENADE_LAND: TrailLand = {
  far: (c) => PROMENADE_HOUR.sky(c),
  ground,
};
