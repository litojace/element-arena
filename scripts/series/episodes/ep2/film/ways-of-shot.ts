/** In the page: which way everybody is turned in a shot's frames, and where in
 *  the picture what they turn to is (continuity/ways.ts). */
import type { WaysFrame } from "../../../continuity/ways";
import { lands, seen, type Lens, type Place } from "../kitchen/lens";
import { PLACES } from "../plan/ways";
import { drawnAt, type DrawnAt } from "./drawn-at";
import { stagedIn } from "./staged";

/** Behind the lens, or right beside it, a place has no side. */
const NEAREST = 0.5;
function across(lens: Lens, all: readonly (readonly [string, Place])[]) {
  return Object.fromEntries(
    all.flatMap(([name, at]) =>
      seen(lens, at).far > NEAREST ? [[name, lands(lens, at).x]] : [],
    ),
  );
}
const wayIn = (frame: DrawnAt, first: DrawnAt): WaysFrame => {
  const placed = [
    ...Object.entries(PLACES),
    ...stagedIn(frame).flatMap(({ who, at }) =>
      at ? [[who, { ...at, up: at.up ?? 0 }] as const] : [],
    ),
  ];
  return {
    camera: frame.lens.looks,
    who: frame.actors.map(({ id, facing, gaze, shut, arms = [] }) => ({
      ...{ who: id, facing, gaze, shut: shut > 0.5 },
      arms: Object.fromEntries(
        arms.flatMap(({ arm, bones }) => (bones ? [[arm, bones.fore]] : [])),
      ),
    })),
    x: across(frame.lens, placed),
    stillX: across(first.lens, placed),
  };
};
export function waysOf(number: number, times: readonly number[]) {
  const frames = drawnAt(number, times);
  return frames.map((it) => wayIn(it, frames[0]));
}
