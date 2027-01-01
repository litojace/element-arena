/** Every mark left in the flour, and how long it is there: a mark stays until
 *  the story takes it away. The list in words, with what has no mark at all:
 *  docs/series/episode-2-traces.md. */
import { BENCH, BOX, DRIFT, LONE_NUT, VOLTKIT_FLOURED } from "../kitchen-map";
import type { Place } from "../kitchen/lens";

export interface Trace {
  name: string;
  /** Where one looks for it: one of these in the picture is enough. */
  places: readonly Place[];
  /** The shot that leaves it. */
  from: number;
  /** What takes it away on screen: so many seconds into that shot. */
  taken?: { shot: number; at: number };
  /** Seen only where the bench's front is. */
  onTheFront?: boolean;
}
/** All over the track, its two sides too: a shot can show only one of them.
 *  (Toward the cake its last stretch lies under the blast's flour.) */
const ON_THE_TRACK = [-0.7, -1.1, -1.5, -2, -2.5, -3].flatMap((x) =>
  [-0.5, 0, 0.5].map((side) => ({
    ...{ x, y: BENCH.lane + side * BOX.deep, up: BENCH.tall },
  })),
);
/** The wave of flour in 39 has rolled over the floor's marks. */
const THE_WAVE = { shot: 39, at: 0.26 } as const;
export const TRACES: readonly Trace[] = [
  {
    name: "the box's track",
    places: ON_THE_TRACK,
    from: 33,
  },
  {
    name: "flour over the bench's edge",
    places: [-1, -2].map((x) => ({ x, y: BENCH.front, up: BENCH.tall })),
    ...{ from: 33, onTheFront: true },
  },
  {
    name: "the nut's dent and the prints",
    places: [{ ...LONE_NUT, up: 0 }],
    ...{ from: 29, taken: THE_WAVE },
  },
  {
    name: "where Voltkit was dragged",
    places: [{ ...VOLTKIT_FLOURED, x: 1.2, up: 0 }],
    ...{ from: 29, taken: THE_WAVE },
  },
  {
    name: "Cindrake's drift",
    places: [{ ...DRIFT, up: 0.1 }],
    ...{ from: 29.5, taken: THE_WAVE },
  },
];

/** A picture of the film: when it is, which marks are drawn in it, and which
 *  places it shows. */
export interface TracedPicture {
  shot: number;
  t: number;
  drawn: readonly string[];
  shows: (trace: Trace) => boolean;
}
/** Whether it is to lie there by then. (Shot 1 looks ahead to 33.) */
const isThere = (
  { from, taken }: Trace,
  { shot, t }: Pick<TracedPicture, "shot" | "t">,
) => {
  const now = shot === 1 ? 33 : shot;
  return (
    now >= from &&
    (!taken || now < taken.shot || (now === taken.shot && t < taken.at))
  );
};
export interface TraceWrong {
  name: string;
  /** Gone with nothing that took it, or there though it was taken. */
  what: "gone" | "back";
}
export const tracesWrong = (
  picture: TracedPicture,
  traces: readonly Trace[] = TRACES,
): TraceWrong[] =>
  traces.flatMap((trace): TraceWrong[] => {
    const { name } = trace,
      drawn = picture.drawn.includes(name),
      due = isThere(trace, picture);
    if (due && !drawn && picture.shows(trace)) return [{ name, what: "gone" }];
    return trace.taken && !due && drawn && picture.shot >= trace.taken.shot
      ? [{ name, what: "back" }]
      : [];
  });
