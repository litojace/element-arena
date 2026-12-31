/**
 * What each stretch of the Peaks' trail (chapter 6) is laid with
 * (../zones.ts says how the stretches meet).
 */
import type { TrailSceneId } from "../../trail-scenes";
import type { TrailFrame } from "../trail-frame";
import { zonesOf, type Zone as AnyZone } from "../zones";

/** Where the ground behind the road meets what rises over it. */
export const BACK_Y = 440;

/** What a stretch is laid with. */
export type Cover = "flags" | "sand" | "ash" | "leaves";
const COVER: Partial<Record<TrailSceneId, Cover>> = {
  hearthhollow: "flags",
  redCanyon: "sand",
  emberRain: "sand",
  firstHearth: "flags",
  chestnutGrove: "leaves",
};

export type Zone = AnyZone<Cover>;
export const peaksZones = (frame: TrailFrame) => zonesOf(frame, COVER, "ash");
