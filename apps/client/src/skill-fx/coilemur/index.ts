import type { ChampionFx } from "../move";
import { coilSwipe } from "./coil-swipe";
import { liveWire } from "./live-wire";
import { magnetLash } from "./magnet-lash";
import { staticClamp } from "./static-clamp";

/** Coilemur's basic attack and skills, a file each. */
export const coilemurFx: ChampionFx = {
  "coil-swipe": coilSwipe,
  "magnet-lash": magnetLash,
  "static-clamp": staticClamp,
  "live-wire": liveWire,
};
