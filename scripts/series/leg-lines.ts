/** Is the line round a leg over its own body one soft line (props/leg-line.ts)?
 *  Thin at each free end, with no corner, and never there all at once. */
import type { LegLine } from "./props/leg-line";
import type { Seen } from "./spells";

/** One leg's line in one frame. */
export interface LegLineAt extends LegLine {
  frame: number;
  name: string;
  /** Its body turns round in space then. */
  turns?: boolean;
}
/** Thinner than that, of a whole one, a line is as good as none. */
const THERE = 0.1;
/** From one of its points to the next it gets no more thicker than that: more
 *  is a cut end. */
const CUT = 0.2;
/** It turns no more than that from one point to the next, in radians: more is
 *  a corner. */
const CORNER = 0.45;
/** From one frame to the next no point of it gets more thicker than that: a
 *  hair first, then all of it, reads as a line that fades in. */
const AT_ONCE = 0.9;

/** How far that edge turns at each of its points. */
function turnsOf(edge: LegLine["edge"]) {
  const count = edge.length;
  return edge.map((b, i) => {
    const a = edge[(i - 1 + count) % count],
      c = edge[(i + 1) % count],
      into = { x: b.x - a.x, y: b.y - a.y },
      out = { x: c.x - b.x, y: c.y - b.y };
    return Math.abs(
      Math.atan2(
        into.x * out.y - into.y * out.x,
        into.x * out.x + into.y * out.y,
      ),
    );
  });
}
/** What is wrong with one line by itself, where it is seen. */
export function faultsOf(it: LegLineAt): Seen[] {
  const { frame, name, edge, over, covered } = it,
    steps = over.map((thick, i) => {
      const next = (i + 1) % over.length;
      return covered[i] || covered[next] ? 0 : Math.abs(thick - over[next]);
    }),
    cut = Math.max(...steps),
    corner = Math.max(
      ...turnsOf(edge).map((turn, i) =>
        over[i] > THERE && !covered[i] ? turn : 0,
      ),
    );
  return [
    ...(cut > CUT
      ? [
          {
            ...{ frame, name: `${name}'s line has a cut end`, much: cut },
            what: `${Math.round(cut * 100)}% of its thickness at once`,
          },
        ]
      : []),
    ...(corner > CORNER
      ? [
          {
            ...{ frame, name: `${name}'s line has a corner`, much: corner },
            what: `${Math.round((corner * 180) / Math.PI)} degrees`,
          },
        ]
      : []),
  ];
}
/** How much thicker or thinner it is than in the frame before, where that is
 *  most: at the same share of its way round, and seen in both. None for one who
 *  turns round: from one frame to the next that shows another side of its leg. */
export function changeFrom(before: LegLineAt, now: LegLineAt): Seen[] {
  if (before.turns || now.turns) return [];
  const much = Math.max(
    ...now.over.map((it, i) => {
      const { length } = before.over,
        at = Math.round((i / now.over.length) * length) % length;
      return now.covered[i] || before.covered[at]
        ? 0
        : Math.abs(it - before.over[at]);
    }),
  );
  return much > AT_ONCE
    ? [
        {
          ...{
            frame: now.frame,
            name: `${now.name}'s line comes or goes`,
            much,
          },
          what: `${Math.round(much * 100)}% of its thickness in one frame`,
        },
      ]
    : [];
}
