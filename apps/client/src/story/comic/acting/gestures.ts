/**
 * What a champion does with its body as it talks or listens, by name
 * (ComicActor.acts), for every champion and skin alike: the poses of the
 * arms are the ones the film's figures use (docs/story-comics.md, "Acting").
 * How big and how quick each champion makes them is manners.ts's.
 *
 * Angles are degrees. An arm's are its upper arm's and forearm's, out from
 * hanging straight down: from the front to its own side, from the side ahead;
 * under 0, in across the body or back. A paw never comes near a face.
 */
import type { ToldMood } from "../../../art/story-faces";

export interface ArmAngles {
  upper: number;
  fore: number;
  /** Its open palm to the reader. */
  palm?: true;
  /** From the side: its shoulder goes ahead with it, for a paw as far out as
   *  it can be. */
  stretched?: true;
}

/** What the body does; 0, or none: as it stands. */
export interface BodyAngles {
  /** The torso leans this far ahead, from the side. */
  ahead?: number;
  /** From the front it leans to the side of the paw that leads. */
  aside?: number;
  /** The face goes down (under 0: up). */
  nod?: number;
  /** From the front the head tips to the side of the paw that leads. */
  cock?: number;
  /** Rig units (a champion is about 85 tall): the shoulders go up; all over
   *  the legs sinks; the head sinks between the shoulders. */
  shoulders?: number;
  sink?: number;
  tuck?: number;
  /** The ears droop, 1 all the way; under 0 they prick up. */
  ears?: number;
  /** The tail lifts: a little, or its tip (Pyranda's flame, Voltkit's orb)
   *  goes behind the head. */
  tail?: number;
}

/** What comes back again and again over a pose, and stops: a nod, a laugh. */
export interface Pulse {
  adds: BodyAngles;
  every: number;
  times: number;
}

export interface Gesture {
  /** Its face, unless the actor's own data gives one just then. */
  face?: ToldMood | "happy";
  body: BodyAngles;
  /** `swings`: with each beat of its pulse the paw that leads goes over to
   *  there and back. */
  front?: { lead: ArmAngles; other?: ArmAngles; swings?: ArmAngles };
  /** `reach`: one paw held out, the far one where it is free: it shows past
   *  the body; `swings` as in front. `body`: what the body does otherwise than
   *  from the front. */
  side?: {
    near?: ArmAngles;
    far?: ArmAngles;
    reach?: ArmAngles;
    swings?: ArmAngles;
    body?: BodyAngles;
  };
  pulse?: Pulse;
  /** How soon it is there, ms, if not at the usual pace. */
  ms?: number;
  /** Once it was there its arms ease back to this much of their way (rest.ts);
   *  none: they stay, as paws on a belly or hips do. */
  eases?: number;
}

const arm = (upper: number, fore: number): ArmAngles => ({ upper, fore });
const palm = (upper: number, fore: number): ArmAngles => ({
  upper,
  fore,
  palm: true,
});

/** Paws on the belly, and together low before it. */
const BELLY = arm(36, -50),
  LAP = arm(40, -30);

export const GESTURES = {
  /** All ears for whoever talks. */
  listen: {
    face: "listening",
    body: { ahead: 3, aside: 1, cock: 6, nod: -2, ears: -0.4 },
  },
  think: {
    body: { ahead: -4, cock: 11, nod: -6, shoulders: 0.6, ears: 0.2, tail: 4 },
    front: { lead: BELLY },
    side: { near: arm(4, 71) },
  },
  shy: {
    face: "ashamed",
    body: {
      ahead: 3,
      nod: 8,
      cock: 6,
      sink: 1.4,
      tuck: 1.4,
      shoulders: 0.6,
      ears: 0.9,
      tail: -14,
    },
    front: { lead: LAP, other: LAP },
    side: { near: arm(-10, 46), far: arm(-14, 74) },
  },
  worry: {
    face: "worried",
    body: { ahead: 2, cock: 3, nod: 3, tuck: 0.8, shoulders: 1.6, ears: 0.6 },
    front: { lead: BELLY, other: BELLY },
    side: { near: arm(4, 71), far: arm(4, 50) },
  },
  /** Something is suddenly there. */
  start: {
    face: "surprised",
    body: {
      ahead: -7,
      nod: -5,
      sink: -0.7,
      shoulders: 1.8,
      ears: -1,
      tail: 7,
    },
    front: { lead: palm(84, 106), other: palm(84, 106) },
    side: { near: arm(46, 80), far: arm(58, 90) },
    ms: 190,
    eases: 0.7,
  },
  cheer: {
    face: "happy",
    body: { ahead: -3, nod: -7, sink: -0.7, ears: -0.8, tail: 6 },
    front: { lead: palm(70, 124), other: palm(70, 124) },
    side: { near: arm(52, 88), far: arm(60, 96) },
    ms: 320,
    eases: 0.8,
  },
  /** Something for you, or: after you. */
  offer: {
    body: { ahead: 8, aside: 5, cock: 8, ears: -0.4, tail: 4 },
    front: { lead: palm(72, 96) },
    side: { reach: arm(56, 88) },
    eases: 0.8,
  },
  /** Hi: a raised paw goes from side to side. From the side the head is far
   *  wider than an arm is long: it leans back with its chin up, and the paw
   *  waves before the face, clear of it, with nothing behind. */
  wave: {
    face: "happy",
    body: { aside: 3, cock: 9, nod: -3, ears: -0.5, tail: 4 },
    front: { lead: palm(70, 104), swings: palm(70, 140) },
    side: {
      reach: { ...arm(104, 142), stretched: true },
      swings: { ...arm(66, 76), stretched: true },
      body: { ahead: -11, nod: -20 },
    },
    pulse: { adds: { ahead: 2, nod: 4 }, every: 400, times: 3 },
    ms: 320,
    eases: 0.8,
  },
  /** That one, over there. */
  point: {
    body: { ahead: 8, aside: 6, cock: 4, nod: -3, ears: -0.5, tail: 4 },
    front: { lead: arm(78, 90) },
    side: { reach: arm(66, 90) },
    ms: 380,
    eases: 0.8,
  },
  /** A paw that talks along. */
  explain: {
    body: { ahead: 5, aside: 4, cock: 7, ears: -0.2, tail: 3 },
    front: { lead: palm(68, 88) },
    side: { reach: arm(50, 78) },
    eases: 0.75,
  },
  shrug: {
    body: { cock: 8, tuck: 0.9, shoulders: 2, ears: 0.3 },
    front: { lead: palm(66, 110), other: palm(66, 110) },
    side: { near: arm(18, 92), far: arm(38, 96) },
    ms: 420,
    eases: 0.7,
  },
  /** Paws on the hips: so there. */
  hips: {
    face: "proud",
    body: {
      ahead: -5,
      aside: 2,
      nod: -6,
      cock: 3,
      sink: -0.7,
      ears: -0.4,
      tail: 5,
    },
    front: { lead: arm(80, -35), other: arm(80, -35) },
    side: { near: arm(-34, 14) },
  },
  /** Chest out, chin up. */
  proud: {
    face: "proud",
    body: {
      ahead: -6,
      nod: -9,
      sink: -1,
      shoulders: 0.6,
      ears: -0.6,
      tail: 6,
    },
  },
  laugh: {
    face: "happy",
    body: { ahead: -4, nod: -9, cock: -5, ears: 0.2 },
    front: { lead: BELLY },
    side: { near: arm(4, 71) },
    pulse: {
      adds: { shoulders: 1.3, sink: 0.8, nod: 2 },
      every: 230,
      times: 5,
    },
  },
  sulk: {
    face: "sad",
    body: { ahead: 5, nod: 12, sink: 1.8, tuck: 0.8, ears: 1, tail: -20 },
    ms: 900,
  },
  /** Yes. */
  nod: {
    body: { ahead: 2 },
    pulse: { adds: { nod: 9, tuck: 1 }, every: 380, times: 2 },
  },
} satisfies Record<string, Gesture>;

export type GestureName = keyof typeof GESTURES;
export const gestureOf = (name: GestureName): Gesture => GESTURES[name];
