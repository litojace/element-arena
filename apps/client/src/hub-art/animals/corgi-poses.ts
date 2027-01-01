import { swell } from "./gait";
import { stance, type Stance } from "./stance";

/**
 * What the corgi does, seen from the side, over the way it stands: the
 * same kind of data as the cat's (cat-poses.ts). Its walk, its sit and its
 * bark are corgi.ts's own.
 */

/** The tail: how far it is turned from where it stands up. */
const UP = [0],
  HIGH = [0.34],
  DOWN = [-0.9];
const LYING: Partial<Stance> = {
  hip: [1, 7.6],
  shoulder: [-1, 7.4],
  head: [-1, 1.6],
  feet: [
    [9, 0],
    [7, 0],
    [9, 0],
    [8, 0],
  ],
  flat: 1,
};
type Hold = (since: number, calm: boolean) => Stance;
const wave = (t: number, perSecond: number) =>
  Math.sin(t * perSecond * Math.PI * 2);
const STAND = stance(UP);

export const CORGI_POSES = {
  /** On its feet, looking, nothing more. */
  stand: () => STAND,
  /** Come and play: the chest on the ground, the seat in the air. */
  bow: (since, calm) => {
    const hop = calm ? 0 : Math.max(0, wave(since, 0.8)) ** 3;
    return stance(HIGH, {
      hip: [-2, -1 - hop * 0.8],
      shoulder: [-2.6, 7.4 - hop],
      head: [-0.6, 1.2 - hop],
      nod: -0.1,
      raised: [
        [0, 0],
        [8, 0],
        [0, 0],
        [8.6, 0],
      ],
      open: 0.85,
    });
  },
  sniff: (since, calm) => {
    const search = calm ? 0 : wave(since, 0.45) * 1.6;
    return stance(UP, {
      shoulder: [0, 1.6],
      head: [6.6 + search, 16.6 + (calm ? 0 : wave(since, 2.2) * 0.6)],
      nod: 0.42,
    });
  },
  /** One forepaw and then the other, the nose in the hole. */
  dig: (since, calm) => {
    const a = calm ? 0 : wave(since, 2.6),
      scoop = (v: number): [number, number] => [
        6.4 + v * 2.6,
        -Math.max(0, v) * 3.4,
      ];
    return stance(HIGH, {
      hip: [0, -0.6 + a * 0.3],
      shoulder: [0.6, 4.4 - a * 0.4],
      head: [5.4, 11.6 + a * 0.5],
      nod: 0.44,
      raised: [[0, 0], scoop(-a), [0, 0], scoop(a)],
    });
  },
  /** The water off, from the nose to the tail. */
  shake: (since, calm) => {
    const k = swell(since, 0, 1.15, 0.25) * (calm ? 0.25 : 1),
      a = wave(since, 2.9) * k,
      b = wave(since - 0.07, 2.9) * k;
    return stance([b * 0.7], {
      hip: [b * 1.2, 0.8 * k],
      shoulder: [a * 1.1, 0.8 * k],
      head: [a * 2.2, 2.6 * k],
      nod: 0.1 * k + a * 0.36,
      lid: k,
      back: a * 0.5,
    });
  },
  lie: () => stance(UP, LYING),
  /** Chin on its paws; a forepaw runs in its dream. */
  sleep: (since, calm) => {
    const dream = calm ? 0 : swell(since % 7, 3, 1.3, 0.2) * wave(since, 2.4);
    return stance(DOWN, {
      ...LYING,
      head: [3.4, 14 + Math.sin(since * 1.5) * 0.25],
      nod: 0.06,
      raised: [
        [0, 0],
        [0, 0],
        [0, 0],
        [1 + dream * 1.4, -Math.abs(dream) * 0.9],
      ],
      lid: 1,
      back: 0.16,
    });
  },
  /** A yawn with its whole head, before it lies down. */
  yawn: (since) => {
    const k = swell(since, 0.1, 1.3, 0.4);
    return stance(UP, {
      head: [-0.6 * k, -1.4 * k],
      nod: -0.24 * k,
      open: k,
      lid: k,
      back: k * 0.3,
    });
  },
  /** Something up there: ears high, nose up, one paw off the ground. */
  alert: () =>
    stance(HIGH, {
      shoulder: [0.4, -0.6],
      head: [0.4, -2.2],
      nod: -0.2,
      raised: [
        [0, 0],
        [0, 0],
        [0, 0],
        [4.4, -4],
      ],
      back: -0.12,
    }),
  /** On its back (drawn by corgi-roll.ts). */
  roll: () => stance(DOWN, LYING),
} satisfies Record<string, Hold>;
export type CorgiPoseName = keyof typeof CORGI_POSES;
export const isCorgiPose = (st: string): st is CorgiPoseName =>
  st in CORGI_POSES;
