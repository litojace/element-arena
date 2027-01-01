/** Is the line round a leg over its own body one soft line (props/leg-line.ts)?
 *  Thin at each free end, with no corner, and never there all at once. */
import type { LegLine } from "./props/leg-line";
import { spellsOf, type Seen, type Spell } from "./spells";

/** One leg's line in one frame. */
export interface LegLineAt extends LegLine {
  frame: number;
  name: string;
}
/** Thinner than that, of a whole one, a line is as good as none. */
const THERE = 0.1;
/** From one of its points to the next it gets no more thicker than that: more
 *  is a cut end. */
const CUT = 0.2;
/** It turns no more than that from one point to the next, in radians: more is
 *  a corner. */
const CORNER = 0.45;
/** From one frame to the next no point of it gets more thicker than that. */
const AT_ONCE = 0.75;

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
/** What is wrong with one line by itself. */
export function faultsOf({ frame, name, edge, over }: LegLineAt): Seen[] {
  const steps = over.map((it, i) => Math.abs(it - over[(i + 1) % over.length])),
    cut = Math.max(...steps),
    corner = Math.max(
      ...turnsOf(edge).map((turn, i) => (over[i] > THERE ? turn : 0)),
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
 *  most: at the same share of its way round. */
export function changeFrom(before: LegLineAt, now: LegLineAt): Seen[] {
  const much = Math.max(
    ...now.over.map((it, i) => {
      const at = Math.round((i / now.over.length) * before.over.length);
      return Math.abs(it - before.over[at % before.over.length]);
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
/** All that is wrong with such lines, of any legs in any order, as spells; over
 *  the frames in `cuts` nothing goes on. */
export function spellsOfLegs(
  lines: readonly LegLineAt[],
  cuts: ReadonlySet<number> = new Set(),
): Spell[] {
  const names = [...new Set(lines.map(({ name }) => name))];
  return spellsOf(
    names.flatMap((name) =>
      lines
        .filter((it) => it.name === name)
        .sort((a, b) => a.frame - b.frame)
        .flatMap((it, i, all) => {
          const before = all[i - 1],
            follows = before?.frame === it.frame - 1 && !cuts.has(it.frame);
          return [...faultsOf(it), ...(follows ? changeFrom(before, it) : [])];
        }),
    ),
  );
}
