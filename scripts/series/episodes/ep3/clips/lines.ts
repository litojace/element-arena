/** The recorded lines' mouths, by the sounds of their words. */
import type { Line } from "../../../engine/speech";
import { lineOfTake } from "../../../engine/take-lines";
import { startOfLine } from "../plan/cut";
import SOUNDS from "../takes/sounds.json";

export { saying } from "../../../engine/take-lines";

/** A line of `takes/sounds.json`, where plan/cut.ts has it in that shot. */
export const lineIn = (shot: number, id: keyof typeof SOUNDS): Line =>
  lineOfTake(SOUNDS[id], {
    ...{ id, who: id.split("-").at(-1)! },
    at: startOfLine(String(shot), id),
  });
