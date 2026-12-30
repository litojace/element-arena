/** Where the players sit, how loud each is, and what all of them do at once:
 *  stop dead. */
import { fromDb, samples, silence } from "../dsp";
import type { Stereo } from "../mix";
import { hall } from "./hall";

/** A player's place: -1 left to 1 right, and how loud, in dB. */
export interface Seat {
  pan: number;
  db: number;
}
/** How much of the hall comes back. */
const HALL = 0.2;
/** A hand on the strings: not a click. */
const DAMPED_S = 0.035;

export function theStage(seconds: number, stops: readonly number[] = []) {
  const ears = [silence(seconds), silence(seconds)] as const;
  const damped = samples(DAMPED_S);
  return {
    /** Somebody plays: what is still ringing at a stop is damped there. */
    play(piece: Float32Array, at: number, { pan, db }: Seat) {
      const stop = stops.find((it) => it > at + 1e-3),
        from = samples(at),
        until = stop === undefined ? Infinity : samples(stop) + damped,
        angle = ((pan + 1) * Math.PI) / 4,
        loud = fromDb(db);
      [Math.cos(angle), Math.sin(angle)].forEach((side, ear) => {
        const into = ears[ear],
          end = Math.min(from + piece.length, into.length, until);
        for (let i = Math.max(0, from); i < end; i++)
          into[i] +=
            piece[i - from] * side * loud * Math.min(1, (until - i) / damped);
      });
    },
    /** All that was played, in its hall. */
    heard(): Stereo {
      const back = hall(ears);
      return [
        ears[0].map((v, i) => v + HALL * back[0][i]),
        ears[1].map((v, i) => v + HALL * back[1][i]),
      ];
    },
  };
}
export type Stage = ReturnType<typeof theStage>;
