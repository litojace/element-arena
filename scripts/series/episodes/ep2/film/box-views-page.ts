/** In the page: where the box is in each shot, and how the camera sees it. For
 *  box-views.mts. */
import type { Actor } from "../cast/actors";
import type { Ready } from "../clips/clip";
import { boxSeen, type BoxSeen } from "../kitchen/box-seen";
import type { Lens, Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM } from "../kitchen/surfaces";
import { BOX } from "../kitchen-map";
import { timedShots } from "../plan/timed";
import { onCrown } from "../../../props/on-crown";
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
  tumblingBox: (at: Place, turn: number) => kept(at, "in the air", turn),
  ...{ stuck: nothing, burningNut: nothing, bag: nothing },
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
  const { at, box, id, facing } = it,
    along = box.onHead ? onCrown({ x: 0, y: 0, tall: 1 }).x : box.x / CM,
    up = box.onHead ? -onCrown({ x: 0, y: 0, tall: 1 }).y : box.up / CM;
  return [
    {
      at: {
        ...(lens.looks === "wall"
          ? { x: at.x + along, y: at.y }
          : { x: at.x, y: at.y - along }),
        up: at.up + up,
      },
      how: `${id} (${facing}), ${box.onHead ? "on its head" : "held"}`,
      tip: box.tip ?? 0,
    },
  ];
}
export function boxViews(): BoxView[] {
  return KITCHEN_SHOTS.flatMap((shot) => {
    const timed = timedShots()[shot.shot - 1],
      clip = played(shot, timed, MOTIONS[shot.shot]);
    return [0, 0.5, 1].flatMap((k) => {
      const t = k * (timed.lasts - 1 / 30),
        { lens, actors, things = [] } = clip.shows(t, READY);
      return [
        ...actors.flatMap((it) => ofActor(it, lens)),
        ...things.flatMap((it) => {
          const box = boxes.get(it);
          return box ? [{ at: it.at, ...box }] : [];
        }),
      ].map(({ at, how, tip }) => {
        const middle = { ...at, up: at.up + BOX.tall / 2 },
          far = lens.looks === "wall" ? lens.eye.y - at.y : lens.eye.x - at.x;
        return {
          ...{ shot: shot.shot, t, how, tip, ...boxSeen(lens, middle) },
          wide: (BOX.wide * lens.focal) / far,
        };
      });
    });
  });
}
