/** Where a shot takes its time. A clip is told on a clock of its own; here some
 *  stretches of it are given more seconds of film, so that what is done has its
 *  start, its doing and its rest (the owner, 1 Jan: it was rushed). What falls or
 *  flies, and every spoken line, stays at its own pace: only what is between them
 *  is stretched. The clips, their lines and their sounds all read it here. */
import { clamp } from "../../../engine/time";

/** From one second of the clip to another takes so many seconds of film. */
type Stretch = readonly [from: number, until: number, takes: number];
const PACE: Readonly<Record<string, readonly Stretch[]>> = {
  // After the crash behind the door, before it opens.
  "13": [[0.34, 0.8, 0.8]],
  // Three looks: after the spoon, and after the umbrella.
  "15": [
    [0.84, 1.1, 0.44],
    [1.46, 1.68, 0.4],
  ],
  // Up at the nails, for a moment longer.
  "18a": [[0.6, 0.8, 0.35]],
  // The box topples, is caught, turned and hauled.
  "18": [
    [0, 0.5, 1.1],
    [0.5, 1.1, 0.8],
  ],
  // Box up; off; on its feet.
  "25": [
    [0, 0.27, 0.5],
    [0.27, 0.59, 0.55],
  ],
  // Mossloth goes by; Coilemur lifts its head.
  "42": [
    [0.5, 1.3, 1.15],
    [1.36, 1.62, 0.51],
  ],
  // The 7: seen, passed over, seen again.
  "49": [[1.4, 1.98, 0.98]],
};
const stretchesOf = (shot: string) => PACE[shot] ?? [];

/** When of the film's seconds of that shot a moment of its clip is. */
export const filmedAt = (shot: string, acted: number) =>
  stretchesOf(shot).reduce(
    (at, [from, until, takes]) =>
      at + clamp((acted - from) / (until - from)) * (takes - (until - from)),
    acted,
  );
/** And back: which moment of its clip is there `filmed` seconds into it. */
export function actedAt(shot: string, filmed: number) {
  let more = 0;
  for (const [from, until, takes] of stretchesOf(shot)) {
    const into = filmed - more - from;
    if (into <= 0) break;
    if (into < takes) return from + (into / takes) * (until - from);
    more += takes - (until - from);
  }
  return filmed - more;
}
