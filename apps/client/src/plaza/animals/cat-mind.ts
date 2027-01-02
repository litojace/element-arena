import type { Gait, Ground } from "./giving-way";
import { gone, Mind, nearest, type Whim } from "./mind";
import { HOP_S, type Act, type Place, type Spot } from "./timetable";

/** A butterfly comes down on the grass in front of it. After the miss it
 *  looks after it, and then: nothing happened, it was only going to wash. */
const HUNT: readonly Act[] = [
  { do: "lookDown", for: 1.8 },
  { do: "stalk", for: 3, ahead: 26 },
  { do: "wiggle", for: 1.5 },
  { do: "pounce", for: HOP_S, ahead: 40 },
  { do: "lookUp", for: 2 },
  { do: "wash", for: 99 },
];

/** The cat's places. `bench` is where its bench stands. */
export const catPlaces = (bench: Spot): readonly Place[] => [
  {
    name: "its bench",
    x: bench.x - 14,
    y: bench.y + 22,
    face: 1,
    seat: { up: 40 },
    acts: [[{ do: "bench", for: 99 }]],
  },
  {
    name: "the apple tree",
    x: 914,
    y: 1184,
    face: 1,
    acts: [
      [
        { do: "stand", for: 0.5 },
        { do: "claw", for: 4.2 },
        { do: "stretch", for: 3.1 },
        { do: "sit", for: 99 },
      ],
    ],
  },
  {
    name: "the lamp by the track",
    x: 950,
    y: 800,
    face: 1,
    acts: [
      [
        { do: "rub", for: 2.6, ahead: 7 },
        { do: "rub", for: 2.6, ahead: 7 },
        { do: "sit", for: 99 },
      ],
    ],
  },
  {
    name: "the lawn by the orange tree",
    x: 1596,
    y: 1202,
    face: 1,
    acts: [HUNT],
  },
  {
    name: "the stage's corner",
    x: 1085,
    y: 560,
    face: 1,
    acts: [
      [
        { do: "sit", for: 2 },
        { do: "wash", for: 8.4 },
        { do: "lie", for: 99 },
      ],
      HUNT,
    ],
  },
  {
    name: "the pond",
    x: 1966,
    y: 1446,
    face: 1,
    acts: [
      [
        { do: "sit", for: 1 },
        { do: "lookDown", for: 6.4 },
        { do: "wash", for: 99 },
      ],
    ],
  },
];
export const CAT_TURN_S = 30,
  CAT_SPEED = 66;
const CAT_GAIT: Gait = { r: 10, speed: CAT_SPEED, dodge: 290, shy: 24 };

/** Its own master. */
export function catMind(ground: Ground) {
  return new Mind(
    (me, plan, world, ready): Whim | null => {
      // Busy with a hunt, a trunk or a post, it sees nobody.
      if (!["sit", "wash", "lie", "lookDown"].includes(plan.do)) return null;
      if (plan.prey) return null;
      const { stir } = world;
      if (stir && ready("stir"))
        return {
          kind: "stir",
          st: "lookUp",
          for: 3,
          at: () => stir,
          rest: 30,
        };
      const close = nearest(world.people, me, 62);
      if (close && ready("crowd"))
        // Too near: it turns its back on them.
        return {
          kind: "crowd",
          st: "sit",
          for: 6,
          at: () => close,
          away: true,
          rest: 12,
        };
      const friend = nearest(world.people, me, 125, (p) => p.sp < 15);
      if (friend && !close && ready("friend"))
        return {
          kind: "friend",
          st: "sit",
          for: 3.4,
          at: () => friend,
          over: () => gone(friend, me),
          slow: true,
          rest: 11,
        };
      const dog = world.other;
      if (dog && ready("dog") && Math.hypot(dog.x - me.x, dog.y - me.y) < 130)
        return { kind: "dog", st: "stand", for: 2.6, at: () => dog, rest: 40 };
      return null;
    },
    CAT_GAIT,
    ground,
  );
}
