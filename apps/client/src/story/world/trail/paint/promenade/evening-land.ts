/**
 * Prism Promenade once Prismell is won (docs/story/chapter-5.md: "a night
 * for the first time in weeks: lamps on, ... the sunglasses in a basket by
 * the arch, and ... a rainbow on the Atrium's wall with one gray band in
 * it"). The same boulevard as by the Glare (land.ts), everything in its own
 * place, on a soft evening: painted by day, then lit by the dusk and by its
 * lamps together (comic/scenery/paint/night.ts).
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import {
  paintLamplight,
  paintMoonlit,
  type NightScene,
} from "../../../../comic/scenery/paint/night";
import type { TrailLand } from "../land";
import type { Burner } from "../stand";
import { SHOWN_H, type TrailFrame } from "../trail-frame";
import {
  boulevard,
  lawnAndTown,
  longWater,
  settingOf,
  type Setting,
} from "./boulevard";
import {
  DUSK_AIR,
  DUSK_WATER,
  duskShade,
  duskSky,
  lastLight,
  skyLight,
} from "./evening";
import { rosyPools, streetLamps, windowLamps } from "./evening-lamps";
import { sunglassesBasket } from "./basket";
import { hallRainbow } from "./hall-rainbow";

type Group = "lamps" | "water";
type Painter = (c: Ctx, burner: Burner) => void;

/** `paint`ed by day, then by dusk with every lamp lit, onto `c`. */
function atDusk(c: Ctx, w: number, paint: Painter) {
  const scene: NightScene<Group> = {
    w,
    h: SHOWN_H,
    moon: skyLight(w),
    // What holds the sky's own light needs no lamp for it.
    always: ["water"],
    daylight: (own, lamps) =>
      paint(own, {
        on: lamps.burns("lamps"),
        light: (...lit) => lamps.add("lamps", ...lit),
        glow: (...lit) => lamps.add("water", ...lit),
      }),
  };
  paintMoonlit(c, scene);
  paintLamplight(c, scene, "lamps");
}

/** Behind the boulevard: the town with its windows lit, and the canal. */
const beyond =
  (frame: TrailFrame, setting: Setting): Painter =>
  (c, burner) => {
    lawnAndTown(c, frame, setting, DUSK_AIR, burner);
    longWater(c, frame, setting, {
      above: DUSK_AIR,
      below: DUSK_AIR,
    });
    burner.glow({
      x: 0,
      y: 0,
      reach: 0,
      power: 0,
      halo: 0,
      shine: (to) => longWater(to, frame, setting, DUSK_WATER),
    });
  };

const alongTheWay =
  (frame: TrailFrame, setting: Setting): Painter =>
  (c, burner) => {
    // The sun went down in the west: every shade falls east.
    boulevard(c, frame, setting, { light: 0, shade: duskShade }, burner);
    sunglassesBasket(c, setting);
    lastLight(c, frame.w, SHOWN_H);
    burner.light(...streetLamps(setting), ...windowLamps(setting));
  };

function ground(c: Ctx, frame: TrailFrame) {
  const { w } = frame;
  const setting = settingOf(frame);
  atDusk(c, w, beyond(frame, setting));
  if (setting.hall) hallRainbow(c, setting.hall);
  atDusk(c, w, alongTheWay(frame, setting));
  rosyPools(c, [...streetLamps(setting), ...windowLamps(setting)]);
}

export const PROMENADE_EVENING: TrailLand = { far: duskSky, ground };
