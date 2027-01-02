/** In the page: which way everybody is turned in a shot's frames, and where in
 *  the picture what they turn to is (continuity/ways.ts). */
import type { WaysFrame } from "../../../continuity/ways";
import { lands, seen, type Lens, type Place } from "../../ep2/kitchen/lens";
import { PLACES } from "../plan/ways";
import { TANK } from "../roof-map";
import { drawnAt, type DrawnAt } from "./drawn-at";

/** Behind the lens, or right beside it, a place has no side. */
const NEAREST = 0.5;
function across(lens: Lens, all: readonly (readonly [string, Place])[]) {
  return Object.fromEntries(
    all.flatMap(([name, at]) =>
      seen(lens, at).far > NEAREST ? [[name, lands(lens, at).x]] : [],
    ),
  );
}
/** Two pictures of the wall show the same place only if both are by the stairs,
 *  or both by Coilemur's house: in between they walk the whole roof. */
const cameraOf = ({ looks, eye }: Lens) =>
  looks === "wall" ? `wall, ${eye.x < TANK.x ? "stairs" : "house"}` : looks;
const wayIn = (frame: DrawnAt, first: DrawnAt): WaysFrame => {
  const placed = [
    ...Object.entries(PLACES),
    ...frame.actors.map(({ id, at }) => [id, at] as const),
  ];
  return {
    camera: cameraOf(frame.lens),
    who: frame.actors.map(({ id, facing, gaze, arms = [] }) => ({
      ...{ who: id, facing, gaze },
      arms: Object.fromEntries(
        arms.flatMap(({ arm, bones }) => (bones ? [[arm, bones.fore]] : [])),
      ),
    })),
    x: across(frame.lens, placed),
    stillX: across(first.lens, placed),
  };
};
export async function waysOf(name: string, times: readonly number[]) {
  const frames = await drawnAt(name, times);
  return frames.map((it) => wayIn(it, frames[0]));
}
