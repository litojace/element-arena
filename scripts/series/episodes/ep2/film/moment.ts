/** What a shot's moves can ask about its clock. */
import type { CharacterId } from "@arena/shared";
import { effort, type Speaks } from "../../../engine/acting";
import { mouthAt, type Line } from "../../../engine/speech";
import type { TimedShot } from "../plan/timed";

export interface Moment {
  t: number;
  /** How long the shot lasts. */
  lasts: number;
  lines: readonly Line<CharacterId>[];
  speaks: Speaks;
  /** How hard somebody is speaking just now, 0 to 1. */
  effort(id: CharacterId): number;
  /** When a phrase of a line starts, both counted from 0. */
  says(phrase?: number, line?: number): number;
}
export function momentAt(
  shot: TimedShot,
  lines: readonly Line<CharacterId>[],
  t: number,
): Moment {
  const speaks: Speaks = (then, id) => mouthAt(then, id, lines);
  return {
    ...{ t, lasts: shot.lasts, lines, speaks },
    effort: (id) => effort(speaks, t, id),
    says(phrase = 0, line = 0) {
      const at = lines[line]?.take?.phrases[phrase]?.[0];
      if (at === undefined)
        throw new Error(
          `Shot ${shot.number} has no phrase ${phrase} in its line ${line}`,
        );
      return lines[line].at + at;
    },
  };
}
