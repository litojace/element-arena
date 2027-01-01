/** In the page: which marks in the flour are wrong in each frame of a shot. For
 *  check-traces.mts. */
import { toldMakers } from "../../../continuity/told-maker";
import type { Ready } from "../clips/clip";
import { paintFallenFlour } from "../kitchen/fallen-flour";
import { paintInk } from "../kitchen/ink-trails";
import { lands } from "../kitchen/lens";
import { createPushTrack } from "../kitchen/push-track";
import { seesBenchFront } from "../kitchen/room";
import type { Surface } from "../kitchen/surfaces";
import type { Shown } from "../kitchen-stage";
import { once } from "../once";
import { shownAt } from "./drawn-at";
import { tracesWrong, type Trace, type TraceWrong } from "./traces";

const PICTURE = { wide: 1080, high: 1920 } as const;
/** The flour and the track are really painted: their marks say their names. */
const theReady = once(() => {
  const painted: Partial<Ready> = {
    ...{ flour: paintFallenFlour(), ink: paintInk() },
    pushTrack: createPushTrack(),
  };
  return toldMakers(painted);
});
const shows =
  (lens: Shown["lens"]) =>
  ({ places, onTheFront }: Trace) =>
    (!onTheFront || seesBenchFront(lens)) &&
    places.some((place) => {
      const { x, y, size } = lands(lens, place);
      return size > 0 && x > 0 && x < PICTURE.wide && y > 0 && y < PICTURE.high;
    });
/** A frame's covers, whatever they lie on. */
const coversOf = ({ covers }: Shown) =>
  Object.values(covers ?? {}).flatMap((it?: readonly Surface[]) => it ?? []);
const drawnIn = (shown: Shown) => [
  ...coversOf(shown).flatMap(({ trace }) => trace ?? []),
  ...(shown.things ?? []).flatMap((it) =>
    "made" in it && it.made === "ready.drift" ? ["Cindrake's drift"] : [],
  ),
];
export const wrongTracesOf = (
  number: number,
  times: readonly number[],
): TraceWrong[][] =>
  shownAt(number, times, theReady()).map((shown, i) =>
    tracesWrong({
      ...{ shot: number, t: times[i], drawn: drawnIn(shown) },
      shows: shows(shown.lens),
    }),
  );
