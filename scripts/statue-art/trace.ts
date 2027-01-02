/**
 * Turns a picture sorted into tones into flat shapes: one outline round every
 * patch of a tone, the larger first, so that each smaller patch is laid on
 * the one it lies in and no shape needs a hole.
 */
export type Pt = [x: number, y: number];
export interface Patch {
  tone: number;
  points: Pt[];
}

/** Each patch's cells, as numbers, and the tone they share. */
function patches(tones: Int8Array, wide: number) {
  const of = new Int32Array(tones.length).fill(-1),
    found: { tone: number; cells: number[] }[] = [];
  tones.forEach((tone, start) => {
    if (tone < 0 || of[start] >= 0) return;
    const cells = [start];
    of[start] = found.length;
    for (let i = 0; i < cells.length; i++) {
      const at = cells[i],
        x = at % wide;
      for (const next of [
        x > 0 ? at - 1 : -1,
        x < wide - 1 ? at + 1 : -1,
        at - wide,
        at + wide,
      ])
        if (tones[next] === tone && of[next] < 0) {
          of[next] = found.length;
          cells.push(next);
        }
    }
    found.push({ tone, cells });
  });
  return { of, found };
}

/** The picture without what floats free of its largest part: a statue has no
 *  sparks in the air. */
export function largestPart(tones: Int8Array, wide: number) {
  const { of, found } = patches(
      tones.map((tone) => (tone < 0 ? -1 : 0)),
      wide,
    ),
    largest = found.reduce(
      (best, { cells }, i) =>
        cells.length > found[best].cells.length ? i : best,
      0,
    );
  return tones.map((tone, i) => (of[i] === largest ? tone : -1));
}

/** Gives every patch under `least` cells the tone most of its border has. */
export function withoutSpecks(tones: Int8Array, wide: number, least: number) {
  const { of, found } = patches(tones, wide);
  const out = tones.slice();
  found
    .map((patch, i) => ({ ...patch, i }))
    .filter(({ cells }) => cells.length < least)
    .sort((a, b) => a.cells.length - b.cells.length)
    .forEach(({ cells, i }) => {
      const beside = new Map<number, number>();
      for (const at of cells)
        for (const next of [at - 1, at + 1, at - wide, at + wide])
          if (of[next] !== i && out[next] >= 0)
            beside.set(out[next], (beside.get(out[next]) ?? 0) + 1);
      const most = [...beside].sort((a, b) => b[1] - a[1])[0];
      for (const at of cells) out[at] = most?.[0] ?? -1;
    });
  return out;
}

/** The outer edge of a patch, from corner to corner of its cells. */
function edgeOf(
  start: number,
  inside: (x: number, y: number) => boolean,
  wide: number,
): Pt[] {
  // `start` is its first cell in reading order: its upper left corner is on
  // the edge. Go round with the patch on the right.
  const from: Pt = [start % wide, Math.floor(start / wide)],
    WAYS: Pt[] = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ],
    /** The cells ahead to the left and right of a corner, by the way taken. */
    AHEAD: [Pt, Pt][] = [
      [
        [0, -1],
        [0, 0],
      ],
      [
        [0, 0],
        [-1, 0],
      ],
      [
        [-1, 0],
        [-1, -1],
      ],
      [
        [-1, -1],
        [0, -1],
      ],
    ];
  const edge: Pt[] = [];
  let [x, y] = from,
    way = 0;
  do {
    edge.push([x, y]);
    x += WAYS[way][0];
    y += WAYS[way][1];
    const [left, right] = AHEAD[way].map(([dx, dy]) => inside(x + dx, y + dy));
    if (!right) way = (way + 1) % 4;
    else if (left) way = (way + 3) % 4;
  } while (x !== from[0] || y !== from[1] || way !== 0);
  return edge;
}

/** Each step of the stairs replaced by its middle: the slope they stand for. */
const sloped = (edge: Pt[]): Pt[] =>
  edge.map(([x, y], i) => {
    const [u, v] = edge[(i + 1) % edge.length];
    return [(x + u) / 2, (y + v) / 2];
  });

/** The line with every corner left out that lies within `off` of it. */
function straightened(line: Pt[], off: number): Pt[] {
  if (line.length < 3) return line;
  const [a, b] = [line[0], line[line.length - 1]],
    long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0,
    at = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const [dx, dy] = [line[i][0] - a[0], line[i][1] - a[1]],
      d = long
        ? Math.abs(dx * (b[1] - a[1]) - dy * (b[0] - a[0])) / long
        : Math.hypot(dx, dy);
    if (d > far) [far, at] = [d, i];
  }
  if (far <= off) return [a, b];
  return [
    ...straightened(line.slice(0, at + 1), off).slice(0, -1),
    ...straightened(line.slice(at), off),
  ];
}
function simpler(edge: Pt[], off: number): Pt[] {
  // Cut the loop in two at its corner farthest from the first.
  const far = edge.reduce(
    (best, p, i) => {
      const d = Math.hypot(p[0] - edge[0][0], p[1] - edge[0][1]);
      return d > best.d ? { d, i } : best;
    },
    { d: 0, i: 0 },
  ).i;
  return [
    ...straightened(edge.slice(0, far + 1), off).slice(0, -1),
    ...straightened([...edge.slice(far), edge[0]], off).slice(0, -1),
  ];
}

/** The shapes of a picture `wide` cells across; -1 is nothing there. */
export function traced(tones: Int8Array, wide: number, off: number): Patch[] {
  const { of, found } = patches(tones, wide);
  return found
    .map(({ tone, cells }, i) => {
      const inside = (x: number, y: number) =>
          x >= 0 && x < wide && y >= 0 && of[y * wide + x] === i,
        edge = edgeOf(
          cells.reduce((a, b) => Math.min(a, b)),
          inside,
          wide,
        ),
        /** What its outline holds, holes and all. */
        room = Math.abs(
          edge.reduce((sum, [x, y], n) => {
            const [u, v] = edge[(n + 1) % edge.length];
            return sum + x * v - u * y;
          }, 0) / 2,
        );
      return { tone, room, points: simpler(sloped(edge), off) };
    })
    .filter(({ points }) => points.length > 2)
    .sort((a, b) => b.room - a.room)
    .map(({ tone, points }) => ({ tone, points }));
}
