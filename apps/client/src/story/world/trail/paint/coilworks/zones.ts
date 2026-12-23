/**
 * What each stretch of Coilworks' trail (chapter 7) is laid with
 * (../zones.ts says how the stretches meet), and whose half of the storm it
 * lies in: blue in the west, yellow in the east (coilworks-palette.ts).
 */
import { clamp01, mix, type RGB } from "../../../../comic/scenery/paint/brush";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import type { TrailSceneId } from "../../trail-scenes";
import type { TrailFrame } from "../trail-frame";
import { zonesOf, type Zone as AnyZone } from "../zones";

/** Where the ground behind the road meets what rises over it. */
export const BACK_Y = 446;

/** What a stretch is laid with. */
export type Cover = "setts" | "pavers" | "cinders" | "plates";
const COVER: Partial<Record<TrailSceneId, Cover>> = {
  coilworksStreet: "setts",
  neonRoof: "pavers",
  darkStreet: "setts",
  worksFloor: "plates",
};

export type Zone = AnyZone<Cover>;
export const coilworksZones = (frame: TrailFrame) =>
  zonesOf(frame, COVER, "cinders");

/** The storm line crosses the trail here, in parts of its width. */
const STORM_LINE = { from: 0.4, to: 0.5 } as const;
const eastward = (x: number, w: number) =>
  clamp01((x / w - STORM_LINE.from) / (STORM_LINE.to - STORM_LINE.from));
export const sideAt = (x: number, w: number): "west" | "east" =>
  eastward(x, w) < 0.5 ? "west" : "east";
/** The storm's light over (x), from one half's colour to the other's. */
export const stormAt = (x: number, w: number): RGB =>
  mix(COIL.west, COIL.east, eastward(x, w));
