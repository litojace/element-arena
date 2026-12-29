/** Shots 61 and 62: the 7 goes down behind the glass, and the whole roof
 *  stands still to be counted. */
import { alive } from "../../../engine/acting";
import { mix } from "../../../engine/time";
import {
  boxInCab,
  INTO_THE_CAB,
  riders,
  SECOND_VISITOR,
} from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";

const SINKS = { seconds: 1.2, from: 0.04, to: 0.17 } as const;
export const SINKS_WITH_THE_7: Clip = {
  shot: shotOf(SECOND_VISITOR, 61),
  seconds: SINKS.seconds,
  moves(t, _, ready) {
    const sunk = mix(SINKS.from, SINKS.to, t / SINKS.seconds);
    return {
      state: { sunk },
      box: boxInCab(sunk, INTO_THE_CAB),
      who: riders(ready, sunk).map((it, i) => ({
        ...it,
        act: (s) => alive(s, t + i, 2.6, 0.6),
      })),
    };
  },
};

/** It moves this long, slower and slower; then nothing does. */
const COMES_TO_REST = 0.7;
export const THE_FREEZE: Clip = {
  shot: shotOf(SECOND_VISITOR, 62),
  seconds: 5.5,
  moves(t, { who }) {
    const left = Math.max(0, 1 - t / COMES_TO_REST) ** 2;
    return {
      who: who.map((it) =>
        it.rides
          ? it
          : {
              ...it,
              act(s) {
                it.act?.(s);
                s.move(0, -5 * left * Math.abs(Math.sin(t * 11)));
              },
            },
      ),
    };
  },
};
