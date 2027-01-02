import type { Gait, Ground } from "./giving-way";
import { gone, Mind, nearest, type Whim } from "./mind";
import { CIRCLE_TWICE_S, type Place, type Spot } from "./timetable";

/** The corgi's places, and what it does at each. */
export const CORGI_PLACES: readonly Place[] = [
  {
    name: "the middle of the square",
    x: 1240,
    y: 1062,
    face: 1,
    acts: [
      [
        { do: "sit", for: 4 },
        { do: "bark", for: 0.8 },
        { do: "sit", for: 99 },
      ],
      [
        { do: "bow", for: 2.6 },
        { do: "stand", for: 1 },
        { do: "sit", for: 99 },
      ],
    ],
  },
  {
    name: "the flower bush",
    x: 1590,
    y: 1313,
    face: 1,
    acts: [
      [
        { do: "sniff", for: 4.4 },
        { do: "stand", for: 1.2 },
        { do: "sit", for: 99 },
      ],
    ],
  },
  {
    name: "the gate's lamp",
    x: 1250,
    y: 1304,
    face: 1,
    acts: [
      [
        { do: "sniff", for: 3.2 },
        { do: "alert", for: 1.6 },
        { do: "stand", for: 99 },
      ],
    ],
  },
  {
    name: "the orange tree",
    x: 1738,
    y: 1258,
    face: 1,
    acts: [
      [
        { do: "sniff", for: 2 },
        { do: "dig", for: 3.6 },
        { do: "sniff", for: 1.4 },
        { do: "shake", for: 1.2 },
        { do: "sit", for: 99 },
      ],
    ],
  },
  {
    name: "the pond's edge",
    wet: true,
    x: 1956,
    y: 1462,
    face: 1,
    acts: [
      [
        { do: "sniff", for: 3.4 },
        { do: "stand", for: 0.5 },
        { do: "shake", for: 1.2 },
        { do: "stand", for: 99 },
      ],
    ],
  },
  {
    name: "the side of the pitch",
    x: 1922,
    y: 1010,
    face: 1,
    acts: [
      [
        { do: "sit", for: 5 },
        { do: "alert", for: 1.6 },
        { do: "sit", for: 99 },
      ],
      [
        { do: "bow", for: 2.4 },
        { do: "bark", for: 0.8 },
        { do: "sit", for: 99 },
      ],
    ],
  },
  {
    name: "the quiet lawn",
    x: 1068,
    y: 1352,
    face: 1,
    acts: [
      [
        { do: "yawn", for: 1.5 },
        { do: "circle", for: CIRCLE_TWICE_S },
        { do: "lie", for: 99, atNight: "sleep" },
      ],
    ],
  },
  {
    name: "below the cat's bench",
    x: 1085,
    y: 752,
    face: -1,
    acts: [
      [
        { do: "sit", for: 2.4, atNight: "lie" },
        { do: "bow", for: 2.4, atNight: "lie" },
        { do: "sit", for: 99, atNight: "sleep" },
      ],
      [
        { do: "circle", for: CIRCLE_TWICE_S },
        { do: "lie", for: 99, atNight: "sleep" },
      ],
    ],
  },
];
export const CORGI_TURN_S = 20,
  CORGI_SPEED = 112;
const CORGI_GAIT: Gait = { r: 13, speed: CORGI_SPEED, dodge: 275, shy: 7 };

/** A dog with a mind: what it does about what goes on round it. */
export function corgiMind(ground: Ground) {
  let ballWas: Spot | null = null,
    barksNext = false;
  return new Mind(
    (me, plan, world, ready): Whim | null => {
      const rolls =
        ballWas &&
        Math.hypot(world.ball.x - ballWas.x, world.ball.y - ballWas.y) > 1.2;
      ballWas = { x: world.ball.x, y: world.ball.y };
      // Asleep, nothing wakes it.
      if (world.night > 0.5 && plan.atNight === "sleep") return null;
      const show = nearest(world.people, me, 150, (p) => p.emoteT > 1.5);
      if (show && ready("show"))
        // Somebody dances or waves beside it: on its back, or come and play.
        return (barksNext = !barksNext)
          ? { kind: "show", st: "roll", for: 3.4, at: () => show, rest: 30 }
          : { kind: "show", st: "bow", for: 2.8, at: () => show, rest: 30 };
      // Digging, or getting its nap, it has no time for anybody.
      if (["dig", "yawn", "lie"].includes(plan.do)) return null;
      const { stir } = world;
      if (stir && ready("stir"))
        return {
          kind: "stir",
          st: "alert",
          for: 2.6,
          at: () => stir,
          rest: 30,
        };
      if (
        rolls &&
        ready("ball") &&
        Math.hypot(world.ball.x - me.x, world.ball.y - me.y) < 340
      )
        // After the ball, and then it gives up.
        return {
          kind: "ball",
          st: "stand",
          for: 2.6,
          at: () => world.ball,
          after: { spot: () => world.ball, far: 150, speed: 150 },
          glad: true,
          rest: 24,
        };
      const walker = nearest(world.people, me, 105, (p) => p.sp > 90);
      if (walker && ready("walker"))
        // A few steps along with them, and it lets them go.
        return {
          kind: "walker",
          st: "stand",
          for: 1.9,
          at: () => walker,
          after: { spot: () => walker, far: 120, speed: 125 },
          glad: true,
          rest: 22,
        };
      const friend = nearest(world.people, me, 115, (p) => p.sp < 15);
      if (friend && ready("friend"))
        return {
          kind: "friend",
          st: "sit",
          for: 5,
          at: () => friend,
          over: () => gone(friend, me),
          tip: 0.28,
          glad: true,
          rest: 17,
        };
      const cat = world.other;
      if (cat && ready("cat") && Math.hypot(cat.x - me.x, cat.y - me.y) < 130)
        return { kind: "cat", st: "bow", for: 2.6, at: () => cat, rest: 40 };
      return null;
    },
    CORGI_GAIT,
    ground,
  );
}
