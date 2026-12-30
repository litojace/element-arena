/**
 * A hole in the picture: somebody was seen in one shot, the next shows the very
 * place it was at, and nobody is there. (Who is there again but slipped, turned
 * or got up: jumps.ts.)
 */
import type { Spot, StagedShot, Standing } from "./jumps";

/** What a frame shows. */
export interface View {
  /** Another place has other holes: what was seen here is looked for here. */
  place: string;
  /** Where a spot lands in the picture, in pixels, and how many a champion's
   *  height is there. None: behind the camera. */
  lands(at: Spot): { x: number; y: number; size: number } | undefined;
}
export interface FilmedShot extends StagedShot {
  views: { start: View; end: View };
  /** So near one thing that nobody misses the rest. */
  alone?: boolean;
}
/** How far one reaches to each side and up from where it stands, in
 *  champion's heights. */
export interface Size {
  half: number;
  high: number;
}
export interface Hole {
  who: string;
  /** The film's second of the cut, and when it was last seen. */
  at: number;
  last: number;
  from: string;
  to: string;
  /** What it leaves empty of the picture: pixels across. */
  across: Across;
  /** What it takes to have everybody whole who should be in that shot. */
  whole: { wider: number; aside: number };
  /** Where the film puts it instead, out of the picture. */
  put?: Spot;
}
export const PICTURE = { width: 1080, height: 1920 } as const;
/** So little of the width, at the picture's edge, isn't missed. */
const MISSED = 0.05;

interface Across {
  from: number;
  to: number;
}
/** From where to where it reaches, in the picture's pixels and past its edges;
 *  none if the picture is over or under it. */
function reaches(at: Spot, { half, high }: Size, view: View) {
  const it = view.lands(at);
  if (!it || it.y < 0 || it.y - high * it.size > PICTURE.height) return;
  return { from: it.x - half * it.size, to: it.x + half * it.size };
}
/** From where to where in the picture it is; none if too little is. */
export function acrossPicture(at: Spot, size: Size, view: View) {
  const it = reaches(at, size, view);
  if (!it) return;
  const from = Math.max(0, it.from),
    to = Math.min(PICTURE.width, it.to);
  return to - from < MISSED * PICTURE.width ? undefined : { from, to };
}
/** The narrowest picture with all of them whole: how many times as wide as
 *  this one, and how far its middle is to the right, in this one's pixels. */
function wholeIn(all: readonly Across[]) {
  const from = Math.min(...all.map((it) => it.from)),
    to = Math.max(...all.map((it) => it.to));
  return {
    wider: (to - from) / PICTURE.width,
    aside: (from + to - PICTURE.width) / 2,
  };
}
/** Of those staged in a frame, the ones its picture shows. */
export const shownIn = (
  staged: readonly Standing[],
  view: View,
  sizeOf: (who: string) => Size,
) =>
  staged.filter(({ who, at }) => !at || !!acrossPicture(at, sizeOf(who), view));
interface Last {
  at: Spot;
  place: string;
  shot: string;
  till: number;
}
/** `sizeOf` those that can be missed; what is held goes with its holder. */
export function holesIn(
  shots: readonly FilmedShot[],
  sizeOf: (who: string) => Size,
): Hole[] {
  const last = new Map<string, Last>();
  return shots.flatMap(({ shot, from, to, start, end, views, alone }) => {
    const seen = new Set(
        shownIn(start, views.start, sizeOf).map(({ who }) => who),
      ),
      missing = alone
        ? []
        : [...last].flatMap(([who, was]) => {
            if (seen.has(who) || was.place !== views.start.place) return [];
            const across = acrossPicture(was.at, sizeOf(who), views.start);
            return across ? [{ who, was, across }] : [];
          }),
      whole = wholeIn(
        [
          ...missing.map(({ who, was }) => ({ who, at: was.at })),
          ...start.filter(({ who }) => seen.has(who)),
        ].flatMap(({ who, at }) => {
          const it = at && reaches(at, sizeOf(who), views.start);
          return it && it.to > it.from ? [it] : [];
        }),
      ),
      holes = missing.map(({ who, was, across }) => ({
        ...{ who, at: from, last: was.till, from: was.shot, to: shot },
        ...{ across, whole },
        put: start.find((it) => it.who === who)?.at,
      }));
    for (const [staged, view, till] of [
      [start, views.start, from],
      [end, views.end, to],
    ] as const)
      for (const { who, at, heldBy } of shownIn(staged, view, sizeOf)) {
        if (at) last.set(who, { at, place: view.place, shot, till });
        // (In a paw it is where its holder is.)
        else if (heldBy) last.delete(who);
      }
    return holes;
  });
}
/** A frame or two is a cut. */
const CUT = 0.1;
export function holeTold(hole: Hole) {
  const { who, at, last, from, to, across, put, whole } = hole;
  const wide = (100 * (across.to - across.from)) / PICTURE.width,
    when = at - last > CUT ? `last seen ${(at - last).toFixed(1)} s ago` : "",
    where = put
      ? `the film has it at ${put.x.toFixed(2)}, out of the picture`
      : "",
    { wider, aside } = whole,
    mend = `all are whole in a picture ${wider.toFixed(2)} times as wide, its middle ${Math.abs(aside).toFixed(0)} pixels to the ${aside < 0 ? "left" : "right"}`;
  return `HOLE   ${from} to ${to}, ${[who, when].filter(Boolean).join(", ")}: ${[
    `${wide.toFixed(0)}% of the width is empty, pixels ${across.from.toFixed(0)} to ${across.to.toFixed(0)}`,
    where,
    mend,
  ]
    .filter(Boolean)
    .join("; ")}`;
}
