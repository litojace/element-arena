/** Who stands where at each beat, on the kitchen's floor (kitchen-map.ts). */
import {
  BAG,
  BENCH,
  BOX_FIRST,
  BOX_LAST,
  BOX_SLIDES,
  CINDRAKE_WORKS,
  FLOUR_DRIFT,
  LONE_NUT,
  MOSSLOTH,
  PYRANDA_ALONE,
  SPOON_LANDS,
  type Spot,
  VOLTKIT_FLOURED,
} from "../kitchen-map";
import { numberOf } from "./shots";

export type Who = "voltkit" | "pyranda" | "mossloth" | "cindrake";
type Way = "left" | "right" | "us" | "away";
export interface Stand extends Spot {
  /** Which way it faces on the map: `right` is toward the door. */
  faces: Way;
  /** On the bench, not on the floor. */
  onBench?: boolean;
}
export interface Beat {
  /** The number of its shot in shots.md. */
  shot: number;
  name: string;
  who: Partial<Record<Who, Stand>>;
  /** Where the box stands, and whether on somebody (`held`) or the bench. */
  box?: Spot & { held?: Who };
  bag?: Spot;
  nut?: Spot;
  spoon?: Spot;
  /** The blast has shut the oven, and its fire is out. */
  ovenShut?: boolean;
  /** Thick arrows: what goes where in this beat. */
  moves?: readonly { from: Spot; to: Spot; what: string }[];
}
const at = (spot: Spot, faces: Way, onBench = false): Stand => ({
  ...spot,
  faces,
  onBench,
});
const spot = (x: number, y: number): Spot => ({ x, y });

export const BEATS: readonly Beat[] = [
  {
    ...{
      shot: numberOf("lamps-go"),
      name: "They come in; the lamps by the door go out",
    },
    who: {
      voltkit: at(spot(3.4, 2.2), "left"),
      pyranda: at(spot(4.05, 2.25), "left"),
      mossloth: at(spot(5.3, 2.2), "left"),
    },
    box: { ...spot(3.4, 2.2), held: "voltkit" },
    moves: [{ from: spot(6.2, -1.3), to: spot(5.6, 2.1), what: "the way in" }],
  },
  {
    ...{
      shot: numberOf("shadow"),
      name: "The shadow: Cindrake works behind the cake",
    },
    who: {
      voltkit: at(spot(2.1, 2.2), "left"),
      pyranda: at(spot(2.6, 2.45), "left"),
      mossloth: at(spot(3.1, 2.2), "left"),
      cindrake: at(CINDRAKE_WORKS, "right"),
    },
    box: { ...spot(2.1, 2.2), held: "voltkit" },
    bag: spot(2.6, 2.75),
  },
  {
    ...{
      shot: numberOf("first-knock"),
      name: "The first knock: the box at Mossloth's back",
    },
    who: {
      voltkit: at(spot(0.75, 2), "right"),
      pyranda: at(spot(3.3, 2.15), "left"),
      mossloth: at(MOSSLOTH[0], "right"),
      cindrake: at(spot(1.45, BENCH.lane), "right", true),
    },
    box: BOX_FIRST,
    bag: spot(3.3, 2.15),
  },
  {
    ...{
      shot: numberOf("spark-dart"),
      name: "Spark Dart, the sack; the nut lies by Mossloth",
    },
    who: {
      voltkit: at(VOLTKIT_FLOURED, "left"),
      pyranda: at(PYRANDA_ALONE, "right"),
      mossloth: at(MOSSLOTH[0], "right"),
      cindrake: at(spot(0.2, BENCH.lane), "left", true),
    },
    ...{ bag: BAG, nut: LONE_NUT },
    box: { ...spot(-0.15, BENCH.lane), held: "cindrake" },
    moves: [{ from: spot(1.5, 1.95), to: spot(-0.8, 0.7), what: "Spark Dart" }],
  },
  {
    ...{
      shot: numberOf("toward-oven"),
      name: "Toward the oven; Mossloth one step on",
    },
    who: {
      voltkit: at(spot(-1.35, BENCH.lane), "left", true),
      pyranda: at(PYRANDA_ALONE, "left"),
      mossloth: at(MOSSLOTH[1], "right"),
      cindrake: at(spot(0, BENCH.lane), "left", true),
    },
    ...{ bag: BAG, box: spot(-1.85, BENCH.lane) },
    moves: [
      { from: BOX_SLIDES, to: spot(-3.2, BENCH.lane), what: "3 lengths" },
    ],
  },
  {
    ...{
      shot: numberOf("last-step"),
      name: "After the blast; Mossloth's last step",
    },
    who: {
      voltkit: at(FLOUR_DRIFT, "right"),
      pyranda: at(PYRANDA_ALONE, "right"),
      mossloth: at(MOSSLOTH[4], "right"),
      cindrake: at(spot(0, BENCH.lane), "right", true),
    },
    box: { ...PYRANDA_ALONE, held: "pyranda" },
    ...{ bag: BAG, spoon: SPOON_LANDS, ovenShut: true },
    moves: [
      { from: spot(-3, 1), to: spot(4.4, 2.3), what: "the box, by air" },
      { from: spot(-2.6, 0.9), to: spot(4.3, 0.35), what: "Voltkit, by air" },
    ],
  },
  {
    ...{
      shot: numberOf("the-end"),
      name: "The end: all four with their backs to the oven",
    },
    who: {
      pyranda: at(spot(4.35, 2.55), "right"),
      mossloth: at(MOSSLOTH[4], "right"),
      voltkit: at(spot(4.4, 0.4), "right"),
      cindrake: at(spot(4.5, -0.3), "right"),
    },
    ...{ box: BOX_LAST, bag: spot(4.35, 2.55), ovenShut: true },
    moves: [
      { from: spot(3.3, 1), to: spot(-3.7, 1.2), what: "ink, after the dark" },
    ],
  },
];
