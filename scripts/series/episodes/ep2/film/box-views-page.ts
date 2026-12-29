/** In the page: where the box is in each shot, and how the camera sees it. For
 *  box-views.mts. */
import type { Actor } from "../cast/actors";
import type { InTheAir } from "../cast/box-alone";
import { boxMiddle } from "../cast/box-where";
import type { Ready } from "../clips/clip";
import { boxSeen, type BoxSeen } from "../kitchen/box-seen";
import type { Lens, Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { BOX } from "../kitchen-map";
import { theShot } from "../plan/timed";
import { KITCHEN_SHOTS } from "../shots/all";
import { MOTIONS } from "./motions";
import { played } from "./played";

export interface BoxView extends BoxSeen {
  shot: number;
  t: number;
  /** Who has it, or how it is there. */
  how: string;
  /** Turned in the picture's own plane, in degrees, clockwise. */
  tip: number;
  /** How wide its front is, in pixels. */
  wide: number;
}
/** The things that are the box, among those laid about the kitchen. */
const boxes = new Map<InRoom, { how: string; tip: number }>();
const kept = (at: Place, how: string, tip = 0) => {
  const it: InRoom = { at, shadow: [0, 0], lights: [], surfaces: () => [] };
  boxes.set(it, { how, tip });
  return it;
};
const nothing = (at: Place): InRoom => ({
  ...{ at, shadow: [0, 0], lights: [], surfaces: () => [] },
});
const LAID = {
  box: (_: number, at: Place) => kept(at, "alone"),
  tumblingBox: (at: Place, { roll }: InTheAir) => kept(at, "in the air", roll),
  ...{ stuck: nothing, hole: nothing, burningNut: nothing, bag: nothing },
  ...{ nut: nothing, spoon: nothing },
};
/** (Whatever else a shot asks for isn't the box: it can be called, and any of
 *  its parts too.) */
const ANYTHING: unknown = new Proxy(() => undefined, {
  get: (_, name) => (name === Symbol.toPrimitive ? () => 0 : ANYTHING),
  apply: () => ANYTHING,
});
const READY = new Proxy(LAID, {
  get: (all, name) => (name in all ? all[name as keyof typeof all] : ANYTHING),
}) as unknown as Ready;

function ofActor(it: Actor, lens: Lens) {
  if (!it.box) return [];
  const { box, id, facing } = it;
  return [
    {
      middle: boxMiddle(it, box, lens),
      how: `${id} (${facing}), ${box.onHead ? "on its head" : "held"}`,
      tip: box.tip ?? 0,
    },
  ];
}
/** (In the air it is told where its middle is; standing, its foot's.) */
const middleOf = (at: Place, how: string): Place =>
  how === "in the air" ? at : { ...at, up: at.up + BOX.tall / 2 };
export function boxViews(): BoxView[] {
  return KITCHEN_SHOTS.flatMap((shot) => {
    const timed = theShot(shot.shot),
      clip = played(shot, timed, MOTIONS[shot.shot]);
    return [0, 0.5, 1].flatMap((k) => {
      const t = k * (timed.lasts - 1 / 30),
        { lens, actors, things = [] } = clip.shows(t, READY);
      return [
        ...actors.flatMap((it) => ofActor(it, lens)),
        ...things.flatMap((it) => {
          const box = boxes.get(it);
          return box ? [{ middle: middleOf(it.at, box.how), ...box }] : [];
        }),
      ].map(({ middle, how, tip }) => {
        const far =
          lens.looks === "wall" ? lens.eye.y - middle.y : lens.eye.x - middle.x;
        return {
          ...{ shot: shot.shot, t, how, tip, ...boxSeen(lens, middle) },
          wide: (BOX.wide * lens.focal) / far,
        };
      });
    });
  });
}
