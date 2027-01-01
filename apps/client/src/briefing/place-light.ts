/**
 * A place's own colors and light, on the page from its first frame: what a
 * briefing opens on while its picture is still loading. Each is the picture
 * itself in bands from its top to its foot, measured by
 * scripts/stage-briefings/light.spec.ts.
 */
import type { Snapshot } from "@arena/shared";
import { spireCourtView } from "../spire-court-rig";
import { COURT, placeOf } from "./place";
import colors from "./place-light.json";

/** The picture `s` is briefed on: a story's place, a Spire zone, a raid. */
export function lightKey(s: Snapshot) {
  const place = placeOf(s);
  if (place !== COURT) return place;
  const climb = spireCourtView(s.raid);
  return climb && climb.kind !== "boss"
    ? `spire ${climb.zone}`
    : `raid ${s.raid!.boss}`;
}

/** As a CSS background; undefined: nobody measured this one yet. */
export function placeLight(s: Snapshot): string | undefined {
  const bands = (colors as Record<string, string[]>)[lightKey(s)];
  return bands && `linear-gradient(${bands.join(", ")})`;
}
