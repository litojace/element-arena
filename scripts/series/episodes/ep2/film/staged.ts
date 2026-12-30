/** What a frame of the film stages (drawn-at.ts), told in the room's own
 *  places and ways, so that its two cameras can be compared (jumps.ts). */
import type { Spot, Standing } from "../../../continuity/jumps";
import type { DrawnAt } from "./drawn-at";

type Looks = DrawnAt["lens"]["looks"];
type Actor = DrawnAt["actors"][number];
/** A champion is this many rig units tall: one unit of the room. */
const TALL = 85;

/** From the way to the camera, clockwise on the map, to each view's front. */
const TURN = { down: 0, left: 90, up: 180, right: -90 } as const;
/** Drawn from one of four sides, a figure faces so many degrees on the map. */
const facesOf = ({ at, facing }: Actor, { eye }: DrawnAt["lens"]) =>
  (Math.atan2(eye.y - at.y, eye.x - at.x) * 180) / Math.PI + TURN[facing];
/** Camera A looks at the back wall; B along the bench to the oven, so that its
 *  right is the wall and its left is toward A. */
const across = (looks: Looks, by: number): Omit<Spot, "up"> =>
  looks === "wall" ? { x: by, y: 0 } : { x: 0, y: -by };

/** The box somebody has at its paws. */
function heldBox(it: Actor, looks: Looks): Standing[] {
  if (!it.box || !("x" in it.box)) return [];
  const { x, y } = across(looks, it.box.x / TALL),
    { at } = it;
  return [
    {
      who: "box",
      at: { x: at.x + x, y: at.y + y, up: at.up + it.box.up / TALL },
    },
  ];
}
/** Its own right or left. `armL` is the picture's left from the front and from
 *  behind, and the far one from the side. */
function pawOf({ facing }: Actor, arm: "armL" | "armR") {
  const rights = { down: "armL", up: "armR", right: "armR", left: "armL" };
  return rights[facing] === arm ? "right" : "left";
}
function figure(it: Actor, lens: DrawnAt["lens"]): Standing[] {
  const { at, lifted = 0, sits = 0, floured = 0 } = it;
  return [
    {
      ...{ who: it.id, at: { ...at, up: at.up + lifted } },
      faces: facesOf(it, lens),
      is: { sits: sits > 0.5 ? "yes" : "no" },
      ...{ much: { flour: floured }, arms: armsOf(it), eyes: eyesOf(it) },
    },
    ...heldBox(it, lens.looks),
    ...(it.spoon
      ? [{ who: "spoon", heldBy: it.id, is: { paw: pawOf(it, it.spoon.arm) } }]
      : []),
    ...(it.bag ? [{ who: "bag", heldBy: it.id }] : []),
  ];
}
/** (`gaze` is the way in the picture.) */
const eyesOf = ({ gaze, mood }: Actor) =>
  [mood, gaze && `looks ${gaze} in the picture`].filter(Boolean).join(", ");
const armsOf = ({ arms = [] }: Actor) =>
  Object.fromEntries(
    arms.flatMap(({ arm, bones }) => (bones ? [[arm, bones]] : [])),
  );

/** The things that stay what they are from shot to shot, by who makes them. */
const THINGS: Readonly<Record<string, string>> = {
  "ready.box": "box",
  "ready.tumblingBox": "box",
  "ready.bag": "bag",
  "ready.spoon": "spoon",
  "ready.stuck": "spoon",
  "ready.nut": "chestnut",
  "ready.burningNut": "chestnut",
};
const thing = ({ made = "", at }: DrawnAt["things"][number]): Standing[] =>
  THINGS[made] && at ? [{ who: THINGS[made], at }] : [];

/** (kitchen/room.ts draws the empty one wherever dust lies.) */
const stateOf = (sack: DrawnAt["rest"]["sack"], dusted: number) =>
  sack === "burst" || (!sack && dusted) ? "empty" : "full";
/** Oven, lamps, the sack and how much flour lies about. */
function room({ rest }: DrawnAt): Standing {
  const { ovenOpen, evening, sack, dusted = 0 } = rest;
  return {
    who: "the room",
    is: {
      oven: ovenOpen > 0.5 ? "open" : "shut",
      fire: evening.fire > 0.5 ? "burns" : "out",
      lamps: evening.lamps.map((it) => (it > 0.5 ? "1" : "0")).join(""),
      "work lamp": evening.workLamp > 0.5 ? "on" : "out",
      ...(sack === "unseen" ? {} : { sack: stateOf(sack, dusted) }),
    },
    much: { "flour about": dusted },
  };
}
export const stagedIn = (frame: DrawnAt): Standing[] => [
  ...frame.actors.flatMap((it) => figure(it, frame.lens)),
  ...frame.things.flatMap(thing),
  room(frame),
];
