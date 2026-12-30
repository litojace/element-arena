/** Two who blink at once in a beat that lives on a look: for that moment no
 *  face tells anything. */
import type { CharacterId } from "@arena/shared";
import { LOOKS } from "./episodes/ep1/looks";

/** Eyes no higher than this tell nothing. Wide open they are 0.5 high; a doubt
 *  that holds its lids at 0.35 still looks at somebody. Shut, they are below 0. */
const SHUT = 0.2;
export interface Eyes {
  t: number;
  /** How high each one's are, in the check's own measure. */
  eyes: ReadonlyMap<CharacterId, number>;
}
export interface Together {
  from: number;
  to: number;
  who: readonly CharacterId[];
  /** The look that is lost by it, if it is in such a beat. */
  on?: string;
}
/** So long and they sleep, seconds: then nothing is lost. */
const ASLEEP = 0.8;
export function shutTogether(frames: readonly Eyes[]): Together[] {
  const found: Together[] = [];
  for (const { t, eyes } of frames) {
    const who = [...eyes].filter(([, open]) => open < SHUT).map(([id]) => id);
    if (who.length < 2) continue;
    const last = found.at(-1);
    if (last && t - last.to < 0.05 && String(last.who) === String(who))
      last.to = t;
    else found.push({ from: t, to: t, who });
  }
  return found
    .filter(({ from, to }) => to - from < ASLEEP)
    .map((it) => ({
      ...it,
      on: LOOKS.find(
        (look) =>
          it.from <= look.to &&
          it.to >= look.from &&
          look.who.filter((id) => it.who.includes(id)).length > 1,
      )?.what,
    }));
}
