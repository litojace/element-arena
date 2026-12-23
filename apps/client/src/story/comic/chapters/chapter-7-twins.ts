/**
 * Fizz and Crackle where chapter 7's comics show them again and again: small
 * over the town, and side by side over the Ring once the storm is gone.
 */
import type { ComicActor } from "../comic-types";

/** Over the whole town, pulling apart in the storm or close and calm. */
export const overTheTown = (mood: "hurt" | "happy"): ComicActor[] => {
  const lean = mood === "hurt" ? 14 : undefined;
  const place = { pose: "idle", layer: "mid", noShadow: "in the air" } as const;
  return [
    { who: "ribbon", ...place, spot: { x: 59, bottom: 78.5, height: 2 } },
    {
      who: "fizz",
      ...place,
      mood,
      tilt: lean && -lean,
      spot: { x: 55.6, bottom: 74, height: 11.5 },
    },
    {
      who: "crackle",
      ...place,
      mood,
      tilt: lean,
      spot: { x: 62.4, bottom: 74, height: 11.5 },
    },
  ];
};

/** Over the Ring, side by side at last, the ribbon slack. */
export const TOGETHER: ComicActor[] = [
  {
    who: "ribbon",
    pose: "idle",
    mood: "happy",
    on: "the air",
    noShadow: "hanging",
    spot: { x: 50, bottom: 46, height: 7, width: 18, inset: 8 },
  },
  {
    who: "fizz",
    pose: "idle",
    mood: "happy",
    on: "the air",
    floats: 15,
    grips: 1,
    spot: { x: 41, bottom: 40, height: 26 },
  },
  {
    who: "crackle",
    pose: "idle",
    on: "the air",
    floats: 15,
    grips: -1,
    spot: { x: 59, bottom: 40, height: 26 },
  },
];

/** The same two, listening for what answered them. */
export const LISTENING: ComicActor[] = TOGETHER.map((twin) =>
  twin.who === "ribbon" ? twin : { ...twin, mood: "focus" },
);
