/**
 * Fizz and Crackle where chapter 7's comics show them: tied to each other by
 * their ribbon, small over the town, and side by side over the Ring once the
 * storm is gone.
 */
import type { ComicActor } from "../comic-types";

type Twin = Omit<ComicActor, "who" | "pose">;

/**
 * The gold end of a twin's wire nearest the other, in shares of its spot's
 * height: how far out from its middle, how far up from its foot, and how much
 * further up for each degree it leans away from the other. The ribbon, behind
 * them, goes just under it.
 */
const HEM = {
  fizz: { out: 0.335, up: 0.355, lifts: 0.006 },
  crackle: { out: 0.232, up: 0.257, lifts: 0.0035 },
} as const;
/** A twin's height, in rig units. */
const TALL = 164;
/**
 * The ribbon's picture in each of its moods, in its rig units: how far it
 * reaches over and under the middle of its two ends when they are level.
 */
const RIBBON = {
  normal: { over: 6, under: 6, size: 2 },
  focus: { over: 17.7, under: 19.3, size: 2 },
  happy: { over: 1.3, under: 53.7, size: 1 },
} as const;
/** Half its thickness by its end, its edge with it. */
const HALF_THICK = 4;

interface Ribbon {
  /** Taut, about to snap (focus) or slack (happy). */
  mood?: keyof typeof RIBBON;
  light?: number;
  /** Its thickness, against what is usual for its mood beside such twins. */
  thick?: number;
  /** The scenery layer the three are in, if they are part of one. */
  layer?: ComicActor["layer"];
}

/**
 * Fizz, Crackle and the ribbon between them, its ends at their wires at every
 * panel shape (tests/visual/story-comic-ribbon.spec.ts).
 */
export function tiedTwins(
  { mood = "normal", light, thick = 1, layer }: Ribbon,
  fizz: Twin,
  crackle: Twin,
): ComicActor[] {
  const look = RIBBON[mood];
  const size = look.size * thick;
  /** Percent of the panel's height to one of its rig units. */
  const unit = (size * fizz.spot.height) / TALL;
  const end = ({ spot, tilt = 0 }: Twin, id: keyof typeof HEM) => ({
    out: HEM[id].out * spot.height,
    up:
      spot.bottom +
      spot.height *
        (HEM[id].up + HEM[id].lifts * (id === "fizz" ? -tilt : tilt)),
  });
  const from = end(fizz, "fizz"),
    to = end(crackle, "crackle");
  const falls = (from.up - to.up) / unit;
  const sloped = Math.abs(falls) / 2;
  const over = Math.max(
      look.over,
      sloped + (mood === "happy" ? 1.3 : HALF_THICK),
    ),
    under = Math.max(look.under, sloped + HALF_THICK);
  const height = (over + under) * unit;
  return [
    {
      who: "ribbon",
      pose: "idle",
      mood,
      light,
      layer,
      on: "the air",
      noShadow: "hanging",
      tied: { falls: rounded(falls), size },
      spot: {
        x: (fizz.spot.x + crackle.spot.x) / 2,
        aside: rounded((from.out - to.out) / 2 / height),
        bottom: rounded((from.up + to.up) / 2 - under * unit),
        height: rounded(height),
        width: crackle.spot.x - fizz.spot.x,
        inset: rounded((from.out + to.out) / 2),
      },
    },
    { who: "fizz", pose: "idle", ...fizz },
    { who: "crackle", pose: "idle", ...crackle },
  ];
}

/**
 * One of them close, the ribbon leaving its wire toward the other, outside the
 * picture: `off` to the side and `up` (percent of the panel).
 */
export function tiedToTheOther(
  who: "fizz" | "crackle",
  twin: Twin,
  { off, up = 0 }: { off: number; up?: number },
  ribbon: Ribbon = {},
): ComicActor[] {
  const other: Twin = {
    spot: {
      ...twin.spot,
      x: twin.spot.x + (who === "fizz" ? off : -off),
      bottom: twin.spot.bottom + up,
    },
  };
  const all =
    who === "fizz"
      ? tiedTwins(ribbon, twin, other)
      : tiedTwins(ribbon, other, twin);
  return all.filter((a) => a.who === "ribbon" || a.who === who);
}
const rounded = (n: number) => Math.round(n * 1000) / 1000;

/** Over the whole town, pulling apart in the storm or close and calm. */
export const overTheTown = (mood: "hurt" | "happy"): ComicActor[] => {
  const lean = mood === "hurt" ? 14 : undefined;
  const place = { layer: "mid", noShadow: "in the air" } as const;
  return tiedTwins(
    { layer: "mid" },
    {
      ...place,
      mood,
      tilt: lean && -lean,
      spot: { x: 55.6, bottom: 74, height: 11.5 },
    },
    {
      ...place,
      mood,
      tilt: lean,
      spot: { x: 62.4, bottom: 74, height: 11.5 },
    },
  );
};

/** Over the Ring, side by side at last, the ribbon slack. */
export const TOGETHER: ComicActor[] = tiedTwins(
  { mood: "happy" },
  {
    mood: "happy",
    on: "the air",
    floats: 15,
    spot: { x: 41, bottom: 40, height: 26 },
  },
  {
    on: "the air",
    floats: 15,
    spot: { x: 59, bottom: 40, height: 26 },
  },
);

/** The same two, listening for what answered them. */
export const LISTENING: ComicActor[] = TOGETHER.map((twin) =>
  twin.who === "ribbon" ? twin : { ...twin, mood: "focus" },
);
