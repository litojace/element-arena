/**
 * What of a thing is seen where: at every point of a grid the nearest of its
 * pieces, how near that is, which way it looks and which of its places it is.
 * In cm in the picture.
 */
import { cross, dot, minus, unit, type Mesh, type Spot } from "./mesh";
import type { Piece, Thing } from "./thing";
import { seenIn, trueShares, type View } from "./view";

export interface Grid {
  wide: number;
  tall: number;
  /** Points to a cm, and the cm of its first one. */
  fine: number;
  x: number;
  y: number;
}
export interface SeenThing extends Grid {
  /** The piece's number at each point, or -1. */
  piece: Int16Array;
  near: Float32Array;
  /** Three each: which way it looks in the picture, and its own place. */
  looks: Float32Array;
  spots: Float32Array;
  /** 1 where its inner side is seen. */
  inner: Uint8Array;
}
/** Two faces that meet in less than this many degrees are one round surface. */
const CREASE = Math.cos((42 * Math.PI) / 180);

/** Which way each corner of each face looks. */
function cornersOf({ points, faces }: Mesh): Spot[][] {
  const flat = faces.map(([a, b, c]) =>
      cross(minus(points[b], points[a]), minus(points[c], points[a])),
    ),
    ways = flat.map(unit),
    keys = points.map((p) => p.map((v) => v.toFixed(3)).join()),
    round = new Map<string, number[]>();
  faces.forEach((face, i) =>
    face.forEach((p) => {
      const list = round.get(keys[p]);
      if (list) list.push(i);
      else round.set(keys[p], [i]);
    }),
  );
  return faces.map((face, i) =>
    face.map((p) => {
      const sum = [0, 0, 0];
      for (const other of new Set(round.get(keys[p])))
        if (dot(ways[other], ways[i]) > CREASE)
          for (const k of [0, 1, 2]) sum[k] += flat[other][k];
      return unit(sum as unknown as Spot);
    }),
  );
}
interface Placed {
  points: Spot[];
  corners: Spot[][];
}
/** (These are the same from everywhere.) */
const known = new WeakMap<Piece, Placed>();
export function placedOf(piece: Piece): Placed {
  let placed = known.get(piece);
  if (!placed) {
    const { mesh, place } = piece,
      points = place ? mesh.points.map(place) : mesh.points;
    placed = { points, corners: cornersOf({ ...mesh, points }) };
    known.set(piece, placed);
  }
  return placed;
}

export function rasterOf(
  { unit: size, pieces }: Thing,
  view: View,
  fine: number,
  margin: number,
  /** Only these of its pieces, on the whole thing's grid. */
  only: (piece: Piece) => boolean = () => true,
): SeenThing {
  const see = seenIn(view),
    turnedOnly = seenIn({ ...view, eye: undefined }),
    shares = trueShares(view),
    seen = pieces.map((it) =>
      placedOf(it).points.map((p) =>
        see([p[0] * size, p[1] * size, p[2] * size]),
      ),
    );
  let [left, top, right, low] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [i, points] of seen.entries())
    for (const [x, y] of pieces[i].hides ? [] : points) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      low = Math.max(low, y);
    }
  const x0 = Math.floor(left - margin),
    y0 = Math.floor(top - margin),
    wide = Math.ceil((right + margin - x0) * fine),
    tall = Math.ceil((low + margin - y0) * fine),
    count = wide * tall;
  const grid: SeenThing = {
    ...{ wide, tall, fine, x: x0, y: y0 },
    ...{ piece: new Int16Array(count).fill(-1) },
    ...{ near: new Float32Array(count).fill(-Infinity) },
    ...{ looks: new Float32Array(3 * count) },
    ...{ spots: new Float32Array(3 * count), inner: new Uint8Array(count) },
  };
  pieces.forEach((it, number) => {
    if (!only(it) && !it.hides) return;
    const { mesh, keeps, farWalls } = it,
      { corners } = placedOf(it);
    mesh.faces.forEach((face, f) => {
      const [a, b, c] = face.map((p) => seen[number][p]),
        own = face.map((p) => mesh.points[p]),
        looks = corners[f].map(turnedOnly),
        area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-9 || (farWalls && area < 0)) return;
      const from = (v: number, first: number) =>
          Math.max(0, Math.ceil((v - first) * fine - 0.5)),
        to = (v: number, first: number, most: number) =>
          Math.min(most - 1, Math.floor((v - first) * fine - 0.5));
      const [i0, i1, j0, j1] = [
        from(Math.min(a[0], b[0], c[0]), x0),
        to(Math.max(a[0], b[0], c[0]), x0, wide),
        from(Math.min(a[1], b[1], c[1]), y0),
        to(Math.max(a[1], b[1], c[1]), y0, tall),
      ];
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const x = x0 + (i + 0.5) / fine,
            y = y0 + (j + 0.5) / fine,
            byB =
              ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / area,
            byC =
              ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / area,
            byA = 1 - byB - byC;
          if (byA < -1e-7 || byB < -1e-7 || byC < -1e-7) continue;
          const n = j * wide + i,
            [u, v, w] = shares([byA, byB, byC], [a[2], b[2], c[2]]),
            near = u * a[2] + v * b[2] + w * c[2];
          if (near <= grid.near[n]) continue;
          const mixed = (them: readonly Spot[], k: 0 | 1 | 2) =>
              u * them[0][k] + v * them[1][k] + w * them[2][k],
            spot: Spot = [mixed(own, 0), mixed(own, 1), mixed(own, 2)];
          if (keeps && !keeps(spot)) continue;
          const look = unit([
              mixed(looks, 0),
              mixed(looks, 1),
              mixed(looks, 2),
            ]),
            // (Which side of the face we see: its corners' order in the picture.)
            away = area > 0 ? -1 : 1;
          grid.near[n] = near;
          grid.piece[n] = number;
          grid.inner[n] = away < 0 ? 1 : 0;
          for (const k of [0, 1, 2] as const) {
            grid.looks[3 * n + k] = away * look[k];
            grid.spots[3 * n + k] = spot[k];
          }
        }
    });
  });
  for (let n = 0; n < count; n++)
    if (grid.piece[n] >= 0 && pieces[grid.piece[n]].hides) grid.piece[n] = -1;
  return grid;
}
