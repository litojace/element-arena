import { swell } from "./gait";
import { stance, type Stance } from "./stance";

/**
 * What the cat does on its feet, seen from the side. Each is a stance, and
 * the little it moves while it holds it. `since` is how long it has been at
 * it; `calm` (Reduce motion) keeps the stance and leaves out the fidgeting.
 */

/** The tail: three points from its root, then its tip. */
const TAIL = {
  up: [-7.6, 1.6, -5.6, -10.4, -9.6, -15.4],
  curl: [-8, -6, 2, -14, -3, -18],
  low: [-10, 4, -15, 6, -23, 2],
  round: [-11, 6, -4, 9, 9, 7.6],
  stiff: [-5, -7, -5, -14, -4, -21],
};
/** Its weight on its seat, the forepaws together in front. */
const SEATED: Partial<Stance> = {
  hip: [2.6, 7.6],
  shoulder: [-3.4, -3.6],
  head: [-5.4, -4.6],
  feet: [
    [9, 0],
    [-1.6, 0],
    [9, 0],
    [0.4, 0],
  ],
  flat: 1,
};
/** Low to the ground, elbows up, the head below the back. */
const LOW: Partial<Stance> = {
  hip: [1, 5],
  shoulder: [0, 5.4],
  head: [3.4, 11.4],
  nod: 0.06,
  feet: [
    [4, 0],
    [1, 0],
    [4, 0],
    [3, 0],
  ],
  back: 0.25,
};

type Hold = (since: number, calm: boolean) => Stance;
const wave = (t: number, perSecond: number) =>
  Math.sin(t * perSecond * Math.PI * 2);

export const CAT_POSES = {
  walk: () => stance(TAIL.up),
  /** Standing, looking about. */
  stand: () => stance(TAIL.curl),
  sit: () => stance(TAIL.round, SEATED),
  /** Chest down and arms out, then up on them with a leg out behind. */
  stretch: (since) => {
    const back = swell(since, 1.5, 1.5, 0.45);
    if (back > 0)
      return stance(TAIL.low, {
        hip: [3.4 * back, 1.6 * back],
        shoulder: [3 * back, 0.6 * back],
        head: [4 * back, -1.6 * back],
        nod: -0.16 * back,
        raised: [
          [0, 0],
          [0, 0],
          [-6.4 * back, -3.4 * back],
          [0, 0],
        ],
        lid: back,
      });
    const down = since < 1.5 ? swell(since, 0, 1.5, 0.45) : 0;
    return stance(TAIL.stiff, {
      hip: [-1.6 * down, -0.8 * down],
      shoulder: [-3 * down, 7.6 * down],
      head: [-1.6 * down, 11.6 * down],
      nod: -0.2 * down,
      raised: [
        [0, 0],
        [7 * down, 0],
        [0, 0],
        [7.6 * down, 0],
      ],
      lid: down,
      open: swell(since, 0.35, 0.9, 0.3),
    });
  },
  /** A paw licked three times, then drawn over the ear. */
  wash: (since, calm) => {
    const at = since % 4.2,
      ear = swell(at, 2, 2.1, 0.35),
      lick = calm ? 0 : wave(at, 1.7) * (1 - ear),
      rub = calm ? 0 : wave(at, 1.3) * ear;
    return stance(TAIL.round, {
      ...SEATED,
      head: [-4.6 - ear * 0.6, -3.2 + ear * 1.8 + lick * 0.7],
      nod: 0.2 + ear * 0.16 + lick * 0.07,
      raised: [
        [0, 0],
        [0, 0],
        [0, 0],
        [6.4 - ear * 4.4, -20.6 - ear * 9 + lick * 0.5 - rub * 2.4],
      ],
      lid: 1,
      over: 1,
    });
  },
  /** Lying with its paws in front of it. */
  lie: () =>
    stance(TAIL.round, {
      hip: [0.6, 8],
      shoulder: [-1, 8],
      head: [-1.6, 6.2],
      feet: [
        [7.6, 0],
        [8, 0],
        [7.6, 0],
        [10, 0],
      ],
      flat: 1,
    }),
  /** Creeping on, belly to the grass. */
  stalk: () => stance(TAIL.low, LOW),
  /** Just before it springs: the seat up, wiggling. */
  wiggle: (since, calm) =>
    stance(TAIL.low, {
      ...LOW,
      hip: [1 + (calm ? 0 : wave(since, 2.6) * 1.1), 2.6],
      head: [3.4, 12],
    }),
  /** In the air, arms out, and down on both forepaws. */
  pounce: (since) => {
    const k = Math.min(1, since / 0.62),
      high = Math.sin(Math.PI * k) * 15,
      dive = (k - 0.45) * 1.2;
    return stance(TAIL.stiff, {
      hip: [-1, -high + dive * -3],
      shoulder: [2, -high + dive * 5],
      head: [3.4, -high + dive * 8 + 3],
      nod: dive * 0.5,
      raised: [
        [-7, -high * 0.9 - 2],
        [8, -high * 0.9 - (1 - k) * 6],
        [-9, -high * 0.9 - 1],
        [10, -high * 0.9 - (1 - k) * 7],
      ],
      air: 1,
      back: 0.3,
    });
  },
  /** Up against a trunk, one paw and then the other down the bark. */
  claw: (since, calm) => {
    const pull = calm ? 0 : wave(since, 1.5) * 2.6;
    return stance(TAIL.low, {
      hip: [6, 3.6],
      shoulder: [-7, -15],
      head: [-9.6, -14],
      nod: -0.24,
      feet: [
        [7, 0],
        [0, 0],
        [7, 0],
        [0, 0],
      ],
      raised: [
        [0, 0],
        [3.6, -31 - pull],
        [0, 0],
        [7.4, -30 + pull],
      ],
      flat: 0.55,
      lid: 0.5,
      back: 0.2,
    });
  },
  /** Its cheek, then its side, along a post. */
  rub: (since, calm) => {
    const lean = calm ? 0.5 : 0.5 + 0.5 * wave(since, 0.5);
    return stance(TAIL.stiff, {
      head: [1.4 + lean, 1.4 - lean * 2],
      nod: -0.1 - lean * 0.24,
      lid: 1,
    });
  },
  /** The head up and back: something overhead. */
  lookUp: () =>
    stance(TAIL.round, {
      ...SEATED,
      head: [-5.8, -5],
      nod: -0.34,
    }),
  /** Looking down at the water, tail still. */
  lookDown: () =>
    stance(TAIL.round, {
      ...SEATED,
      shoulder: [-1.4, -1.6],
      head: [-1, 1.4],
      nod: 0.36,
    }),
} satisfies Record<string, Hold>;
export type CatPose = keyof typeof CAT_POSES;
export const isCatPose = (st: string): st is CatPose => st in CAT_POSES;
