/**
 * The kerb where a stone's paving meets its rim: a row of dressed stones
 * along the edge, so the road ends on something and never on bare sky. Only where the
 * marble steps cross: a bridge's deck covers its own ends.
 */
import {
  css,
  hash01,
  ink,
  tone,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { HEIGHTS } from "../../../../comic/scenery/paint/heights-light";
import { topRim } from "../../../../comic/scenery/paint/heights-outline";
import type { Stone } from "../../../../comic/scenery/paint/heights-stones";
import { roadHalf } from "../trail-placement";

type P = [number, number];

/** How far a kerb stone reaches in from the rim, and how thick it is. */
const IN = 9;
const THICK = 5;
/** About how long each one is. */
const LONG = 15;

/** The rim's points across the road's width at one end, top to bottom. */
export function kerbLine(
  s: Stone,
  end: "west" | "east",
  lineY: (x: number) => number,
): P[] {
  return topRim(s)
    .filter(([x, y]) => {
      const way = lineY(x);
      return (
        (end === "east") === x > s.x && Math.abs(y - way) < roadHalf(way) + 3
      );
    })
    .sort((a, b) => a[1] - b[1]);
}

/** Splits a line into about equal runs of `long` units each. */
function runs(line: readonly P[], long: number): [P, P][] {
  const out: [P, P][] = [];
  let from = line[0];
  for (const at of line.slice(1)) {
    if (Math.hypot(at[0] - from[0], at[1] - from[1]) < long) continue;
    out.push([from, at]);
    from = at;
  }
  const last = line[line.length - 1];
  if (out.length && last !== from) out[out.length - 1][1] = last;
  return out;
}

/** The kerb at one end of a stone's paving. */
export function kerb(
  c: Ctx,
  line: readonly P[],
  end: "west" | "east",
  seed: number,
) {
  const inward = end === "east" ? -1 : 1;
  runs(line, LONG).forEach(([a, b], i) => {
    const deep = IN + hash01(i, seed) * 3;
    const top: P[] = [
      [a[0] + inward * deep, a[1]],
      a,
      b,
      [b[0] + inward * deep, b[1]],
    ];
    // Its thickness, below; the next one down covers all but the last's.
    trace(
      c,
      top.map(([x, y]): P => [x, y + THICK]),
    );
    c.fillStyle = css(HEIGHTS.pathDeep);
    c.fill();
    ink(c, 1.6, 0.6);
    trace(c, top);
    c.fillStyle = css(
      tone(HEIGHTS.path, 0.1 + (hash01(i, seed + 4) - 0.5) * 0.16),
    );
    c.fill();
    ink(c, 1.8, 0.65);
  });
}
