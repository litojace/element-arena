/**
 * What the small Keepers' acts are made of (docs/den-keepers.md, "What each
 * one does"): short moves of painted parts, by transform and opacity only,
 * each from rest and back to it. Data only: ../acts.ts plays them,
 * ../minds/whims.ts chooses them.
 */

/** A loop's class in themes/poster/den-keepers.css: `dk-<loop>`. */
export type KeeperLoop =
  | "doze"
  | "soak"
  | "rise"
  | "float" // Snoozaku's cloud with nobody on it
  | "lantern" // Lumiwick on the air
  | "flame"
  | "bounce" // Fizz on the air
  | "hover"; // Crackle on the air

/** Every part at once: the whole drawing, about its feet. */
export const WHOLE = "whole";
type Parts = readonly string[] | typeof WHOLE;

export interface KeeperMove {
  parts: Parts;
  frames: Keyframe[];
  ms: number;
  /** When in the act it begins, ms. */
  at?: number;
}
export interface KeeperAct {
  moves: readonly KeeperMove[];
  /** A face laid over the one at rest meanwhile. */
  face?: { parts: readonly string[]; ms: number; at?: number };
  /** Only when something calls for it, never out of the blue. */
  cue?: true;
  /** How far it goes out of its own picture: to a side, and up. */
  reach?: { side: number; up: number };
}
/** Its moments in one view. */
export interface KeeperMoments<Name extends string = string> {
  /** Closed eyes, laid over the face for a blink. */
  blinks: readonly string[];
  /** The answer to a tap: a face for as long as it talks, and a move. */
  tap: { face: readonly string[]; moves: readonly KeeperMove[] };
  /** What it does by its own will, or when called for. */
  acts: Readonly<Record<Name, KeeperAct>>;
  /** The one of them it says hello with. */
  greets: Name;
}
/** A tub, a cloud: it stays where it is while its Keeper is out. */
export interface KeeperSeat {
  /** Its painted parts, back to front. */
  stays: readonly string[];
  /** The parts, or groups by name, that are the Keeper itself. */
  rises: readonly string[];
  /** What the empty one does. */
  loop?: KeeperLoop;
  /** Which of those lie over its rim, in front of it. */
  overRim?: readonly string[];
  /** How high over the floor one is on it, or comes up out of it. */
  top: number;
  /** Off it, and on again: so far along the floor, so high over its top. */
  hop: { long: number; high: number };
  /** The act it gets up with. */
  up?: string;
}
export interface KeeperHabit extends KeeperMoments {
  /**
   * Its painted parts at rest, back to front, in groups: a loop moves its
   * group, and so does an act by the group's `name`, as if it were a part.
   */
  groups: readonly {
    parts: readonly string[];
    loop?: KeeperLoop;
    name?: string;
  }[];
  /**
   * What lies over a part, drawn on it, unseen till it is wanted: other
   * faces, a light. It goes wherever that part goes, so a move is one move.
   */
  over?: Partial<Record<string, readonly string[]>>;
  /** Of those, what shows at rest too (den-keepers.css has how much). */
  always?: readonly string[];
  /** A part with a loop of its own inside its group. */
  loops?: Partial<Record<string, KeeperLoop>>;
  /** The place it keeps on the floor, and comes home to. */
  seat?: KeeperSeat;
  /** Where a part turns (drawing units from the feet); else its middle. */
  pivots?: Partial<Record<string, readonly [number, number]>>;
}

/** How a part stands at a moment: moved, turned, squashed. */
interface Stand {
  x?: number;
  y?: number;
  turn?: number;
  sx?: number;
  sy?: number;
}
const AT_REST: Stand = {};
/** From rest, through `stands` (0 to 1 through the move), and back to it. */
export function move(
  parts: Parts,
  ms: number,
  stands: readonly (readonly [offset: number, stand: Stand])[],
  /**
   * `about`: where it turns, when that isn't the part's own pivot; `ends`:
   * a stand that looks as it did at rest (once round).
   */
  {
    at = 0,
    about,
    ends = AT_REST,
  }: { at?: number; about?: readonly [number, number]; ends?: Stand } = {},
): KeeperMove {
  const [ax, ay] = about ?? [0, 0];
  const frame = (offset: number, s: Stand): Keyframe => ({
    offset,
    easing: "ease-in-out",
    transform: `translate(${(s.x ?? 0) + ax}px, ${(s.y ?? 0) + ay}px) rotate(${s.turn ?? 0}deg) scale(${s.sx ?? 1}, ${s.sy ?? 1})${about ? ` translate(${-ax}px, ${-ay}px)` : ""}`,
  });
  return {
    parts,
    ms,
    at,
    frames: [
      frame(0, AT_REST),
      ...stands.map(([offset, s]) => frame(offset, s)),
      frame(1, ends),
    ],
  };
}
/** To one side and the other, `times` times, ever less. */
export const wag = (
  parts: Parts,
  deg: number,
  ms: number,
  times = 1,
  more: { at?: number; about?: readonly [number, number] } = {},
): KeeperMove =>
  move(
    parts,
    ms,
    Array.from({ length: times }, (_, i) => {
      const k = 1 - (i / times) * 0.4;
      return [
        [(i + 0.28) / times, { turn: deg * k }],
        [(i + 0.72) / times, { turn: -deg * k }],
      ] as const;
    }).flat(),
    more,
  );
/** Up off its feet and down on them, `times` times. */
export const hop = (
  parts: Parts,
  up: number,
  ms = 560,
  times = 1,
  at = 0,
): KeeperMove =>
  move(
    parts,
    ms * times,
    Array.from({ length: times }, (_, i) =>
      (
        [
          [0.16, { sx: 1.08, sy: 0.88 }],
          [0.5, { y: -up, sx: 0.96, sy: 1.06 }],
          [0.8, { sx: 1.07, sy: 0.9 }],
        ] as const
      ).map(([t, stand]) => [(i + t) / times, stand] as const),
    ).flat(),
    { at },
  );
/** A part's own light, from `from` through `levels` and back. */
export const shine = (
  part: string,
  ms: number,
  levels: readonly (readonly [offset: number, opacity: number])[],
  { at = 0, from = 0 }: { at?: number; from?: number } = {},
): KeeperMove => ({
  parts: [part],
  ms,
  at,
  frames: [[0, from] as const, ...levels, [1, from] as const].map(
    ([offset, opacity]) => ({ offset, opacity, easing: "ease-in-out" }),
  ),
});

/** One point for several parts that turn together. */
export const pivot = (parts: readonly string[], x: number, y: number) =>
  Object.fromEntries(parts.map((p) => [p, [x, y] as const]));

/**
 * Frames played for `ms` from `at`, as frames of a whole act of `all` ms: at
 * rest before and after. Without a first frame they begin from where the
 * part is.
 */
export const within = (
  frames: readonly Keyframe[],
  { at = 0, ms }: { at?: number; ms: number },
  all: number,
): Keyframe[] => {
  const placed = frames.map((f, i) => ({
    ...f,
    offset: (at + ms * (f.offset ?? i / (frames.length - 1))) / all,
  }));
  return [
    ...(at > 0 && frames[0].offset === 0 ? [{ ...placed[0], offset: 0 }] : []),
    ...placed,
    ...(at + ms < all ? [{ ...placed[placed.length - 1], offset: 1 }] : []),
  ];
};
/** Another face on, as an act's move: in and out by a short fade. */
export const faceMove = ({
  parts,
  ms,
  at = 0,
}: NonNullable<KeeperAct["face"]>): KeeperMove => {
  const fade = Math.min(0.4, 90 / ms);
  return {
    parts,
    ms,
    at,
    frames: [
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: fade },
      { opacity: 1, offset: 1 - fade },
      { opacity: 0, offset: 1 },
    ],
  };
};

/** From its first move to its last, ms. */
export const lasts = ({ moves, face }: KeeperAct) =>
  Math.max(
    ...moves.map((m) => (m.at ?? 0) + m.ms),
    face ? (face.at ?? 0) + face.ms : 0,
  );
