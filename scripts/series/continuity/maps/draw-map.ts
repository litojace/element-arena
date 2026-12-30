/** Writes the maps from above of a film: where it really stages everybody, shot
 *  by shot, one panel for each stretch of shots. */
import { writeFileSync } from "node:fs";
import type { Ground, MappedShot } from "./ground";
import { legend, panel } from "./ways-map";

const WIDE = 1600,
  HEAD = 40,
  TOP = 120;

export interface Stretch {
  name: string;
  shots: readonly MappedShot[];
  ground: Ground;
}
/** At least so wide a piece of the ground, and so far round whoever is on it. */
const LEAST = 9,
  AROUND = { x: 1.2, back: 1, front: 1.5 } as const;
/** The piece of the ground these shots play on. */
function pieceOf({ view, ...ground }: Ground, shots: readonly MappedShot[]) {
  const spots = shots.flatMap(({ start, end }) =>
      [...start, ...end].flatMap(({ who, at }) =>
        at && who in ground.colors ? [at] : [],
      ),
    ),
    [xs, ys] = [spots.map(({ x }) => x), spots.map(({ y }) => y)];
  if (!spots.length) return { ...ground, view };
  const [from, to] = [Math.min(...xs), Math.max(...xs)],
    half = Math.max(LEAST, to - from + 2 * AROUND.x) / 2,
    middle = (from + to) / 2;
  return {
    ...ground,
    view: {
      left: Math.max(view.left, middle - half),
      right: Math.min(view.right, middle + half),
      back: Math.max(view.back, Math.min(...ys) - AROUND.back),
      front: Math.min(view.front, Math.max(...ys) + AROUND.front),
    },
  };
}
/** "21-26": from one shot to another, by their names; "8": that one. */
export function stretchOf(
  group: string,
  all: readonly MappedShot[],
  ground: Ground,
): Stretch {
  const [from, to = from] = group.split("-"),
    [first, last] = [from, to].map((name) => {
      const i = all.findIndex(({ shot }) => shot === name);
      if (i < 0)
        throw new Error(`Map ${group}: nobody is staged in a shot "${name}"`);
      return i;
    }),
    shots = all.slice(first, last + 1);
  return {
    name: from === to ? `Shot ${from}` : `Shots ${from} to ${to}`,
    ...{ shots, ground: pieceOf(ground, shots) },
  };
}
export function drawMap(
  out: string,
  title: string,
  stretches: readonly Stretch[],
) {
  if (!stretches.length) throw new Error(`${out}: no shots to map`);
  let down = TOP;
  const panels = stretches.map(({ name, shots, ground }) => {
      const drawn = panel(shots, ground, WIDE, down + HEAD),
        svg = `<text x="14" y="${down + 28}" font-size="24" font-weight="700">${name}</text>${drawn.svg}`;
      down += drawn.tall + HEAD;
      return svg;
    }),
    tall = Math.ceil(down),
    colors = Object.assign({}, ...stretches.map(({ ground }) => ground.colors));
  writeFileSync(
    out,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDE} ${tall}" width="${WIDE}" height="${tall}" font-family="Archivo, Arial, sans-serif"><rect width="100%" height="100%" fill="#fff"/><text x="14" y="34" font-size="24" font-weight="700">${title}: who stands where, measured in the film's code</text><text x="14" y="66" font-size="19">${legend(colors)}<tspan fill="#2a4a8a">◄ camera (on the edge if it is farther off)</tspan></text><text x="14" y="98" font-size="19" fill="#555">1 on the grid is a champion's height. Dotted: over a cut, nobody sees it on its way. Below, a line a shot: ring = first frame, dot = last; blue = what its last picture shows.</text>${panels.join("")}</svg>\n`,
  );
  console.log(`${out}: ${stretches.length} panels`);
}
