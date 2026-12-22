/**
 * What each of the Octave's seven notes asks (packages/shared/src/story/
 * octave-game.ts has the numbers and the places): one maker a note, in the
 * notes' order. A move is made as its two seconds of watching begin, and
 * stepped from the moment you may act. It only judges: the beat, the misses
 * and the rest are the conductor's (octave.ts).
 */
import {
  move,
  type Fighter,
  type Vec,
} from "../../../../../../packages/shared/src/index.js";
import {
  OCTAVE,
  OCTAVE_BUBBLE_ID,
  OCTAVE_FIZZ_ID,
  besideSpot,
  fizzSpot,
  galePush,
  lanternSpots,
  runePads,
  type OctaveSnapshot,
  type octaveEase,
} from "../../../../../../packages/shared/src/story/octave-game.js";
import { noteSpot } from "../../../../../../packages/shared/src/story/octave.js";

/** What a move reads and may do. */
export interface MoveContext {
  note: number;
  player: Fighter;
  /** How much wider and longer this go is. */
  ease: ReturnType<typeof octaveEase>;
  /** A whole number from 0 up to, not with, `of`: which of several is right. */
  pick: (of: number) => number;
  /** Someone to hit, on the floor until the note is over. */
  seat: (
    id: string,
    name: string,
    body: NonNullable<Fighter["body"]>,
  ) => Fighter;
  /** The snapshot as it goes out: what the player's own screen reads too. */
  told: () => OctaveSnapshot;
  time: () => number;
}
/** Your move, `t` seconds after it began: over, one way or the other, or not yet. */
export interface NoteMove {
  /** Its longest (s): past it, the note is missed. */
  seconds: number;
  /** `hits`: your basics that reached the one the move seated, this tick. */
  step(t: number, dt: number, hits: number): "rings" | "sour" | undefined;
  /** What the screen can't work out from the note and its time. */
  told?(watching: boolean): Partial<Pick<OctaveSnapshot, "pick" | "done">>;
}
type MoveMaker = (c: MoveContext) => NoteMove;

const within = (p: Vec, at: Vec, radius: number) =>
  Math.hypot(p.x - at.x, p.y - at.y) <= radius;

/** DO: be under the meteor as it lands. */
const underTheMeteor: MoveMaker = ({ note, player, ease }) => {
  const { lands, radius } = OCTAVE.meteor;
  return {
    seconds: OCTAVE.move,
    step: (t) =>
      t < lands
        ? undefined
        : within(player, noteSpot(note), radius * ease.radius)
          ? "rings"
          : "sour",
  };
};

/** RE: three hits on a bubble that drifts round the ring. */
const popTheBubble: MoveMaker = ({ note, ease, pick, seat }) => {
  const { hits: needed, drift } = OCTAVE.bubble;
  const bubble = seat(OCTAVE_BUBBLE_ID, "Bubble", "octave-bubble");
  const way = pick(2) ? 1 : -1;
  let popped = 0;
  Object.assign(bubble, noteSpot(note));
  return {
    seconds: OCTAVE.move * ease.time,
    step(t, _dt, hits) {
      Object.assign(bubble, besideSpot(note, way * drift * t));
      popped += hits;
      return popped >= needed ? "rings" : undefined;
    },
    told: () => ({ done: Math.min(1, popped / needed) }),
  };
};

/** MI: be under the one lantern with a shadow as the three land. */
const catchTheLantern: MoveMaker = ({ player, ease, pick }) => {
  const { falls, radius } = OCTAVE.lanterns;
  const spots = lanternSpots();
  const real = pick(spots.length);
  return {
    seconds: OCTAVE.move * ease.time,
    step: (t) =>
      t < falls * ease.time
        ? undefined
        : within(player, spots[real], radius * ease.radius)
          ? "rings"
          : "sour",
    told: () => ({ pick: real }),
  };
};

/** FA: the first pad you stop on is your choice. */
const stepOnTheRune: MoveMaker = ({ player, ease, pick }) => {
  const { radius, stand } = OCTAVE.runes;
  const pads = runePads();
  const right = pick(pads.length);
  let on = -1,
    held = 0;
  return {
    seconds: OCTAVE.move * ease.time,
    step(_t, dt) {
      // Never so wide that two pads share a place.
      const reach = Math.min(radius * ease.radius, OCTAVE.runes.off * 0.7);
      const now = pads.findIndex((p) => within(player, p, reach));
      held = now >= 0 && now === on ? held + dt : 0;
      on = now;
      if (on < 0 || held < stand) return undefined;
      return on === right ? "rings" : "sour";
    },
    // Blank once you may move: the screen isn't told until the note is over.
    told: (watching) => (watching ? { pick: right } : {}),
  };
};

/** SOL: stand in the light, aim it at Lumoth, and hold it there. */
const passTheLight: MoveMaker = ({ note, player, ease }) => {
  const { radius, within: arc, seconds, lumoth } = OCTAVE.light;
  let held = 0;
  return {
    seconds: OCTAVE.move * ease.time,
    step(_t, dt) {
      const to = Math.atan2(lumoth.y - player.y, lumoth.x - player.x);
      const off = Math.abs(
        Math.atan2(Math.sin(player.angle - to), Math.cos(player.angle - to)),
      );
      const lit =
        off <= arc && within(player, noteSpot(note), radius * ease.radius);
      held = lit ? held + dt : 0;
      return held >= seconds ? "rings" : undefined;
    },
    told: () => ({ done: Math.min(1, held / seconds) }),
  };
};

/** LA: two seconds in the ring, with one gale to walk into. */
const holdTheRing: MoveMaker = ({ note, player, ease, pick, told, time }) => {
  const { radius, hold } = OCTAVE.gale;
  const blows = pick(2);
  let held = 0;
  return {
    seconds: OCTAVE.move * ease.time,
    step(_t, dt) {
      const push = galePush(told(), time());
      if (push) move(player, push.x * dt, push.y * dt);
      if (within(player, noteSpot(note), radius * ease.radius)) held += dt;
      return held >= hold ? "rings" : undefined;
    },
    told: () => ({ pick: blows, done: Math.min(1, held / hold) }),
  };
};

/** TI: one hit on Fizz, as the ribbon is brightest. */
const hitOnTheBeat: MoveMaker = ({ ease, seat }) => {
  const { full, within: near, stray } = OCTAVE.ribbon;
  const fizz = seat(OCTAVE_FIZZ_ID, "Fizz", "octave-fizz");
  Object.assign(fizz, fizzSpot());
  const window = near * ease.time;
  return {
    seconds: full + window,
    step(t, _dt, hits) {
      if (!hits || t < stray) return undefined;
      return Math.abs(t - full) <= window ? "rings" : "sour";
    },
  };
};

/** Every note's move, DO to TI. */
export const NOTE_MOVES: readonly MoveMaker[] = [
  underTheMeteor,
  popTheBubble,
  catchTheLantern,
  stepOnTheRune,
  passTheLight,
  holdTheRing,
  hitOnTheBeat,
];
