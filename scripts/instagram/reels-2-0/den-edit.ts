/** The 16 Jan Reel, "flat hunting" (den-scene.ts), cut (README.md here). */
import { songFrom } from "./beats";
import { DEN_FILM, FRIENDS, ROOM, SECONDS, STAYS } from "./den-scene";
import type { Reel } from "./reel";

/** Over the room's edge. */
const top = ROOM.y - 148;
/** One take, in parts for its words: each den, then the friends. */
const starts = [...STAYS.map((s) => s.at), FRIENDS[0].at, SECONDS];

export const DEN_EDITS: Record<string, Reel> = {
  "den-16jan": {
    // The first den changes on a bar.
    song: { track: "pvp", from: songFrom("pvp", 16 * 4, 0) },
    hits: [],
    shots: starts.slice(0, -1).map((from, i) => ({
      film: DEN_FILM,
      from,
      seconds: starts[i + 1] - from,
      ...(i ? { cut: true } : {}),
    })),
    lines: [
      "FINDING A PLACE.",
      "BEACH HUT?",
      "SPACE DECK?",
      "ROOFTOP?",
      "THIS ONE.",
      "...AND EVERYONE MOVED IN.",
    ].map((text, i) => ({ text, on: [i, i] as [number, number], top })),
    end: { colour: STAYS[STAYS.length - 1].colour, seconds: 2.2 },
  },
};
