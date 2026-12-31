/** How far every point of a grid is from the nearest marked one, in points, and
 *  which one that is (-1: none)
 *  (Felzenszwalb and Huttenlocher's way: rows, then columns). */
export function distanceTo(marked: Uint8Array, wide: number, tall: number) {
  const far = new Float32Array(wide * tall),
    most = Math.max(wide, tall),
    [line, place] = [new Float64Array(most), new Int32Array(most)],
    edge = new Float64Array(most + 1),
    from = new Int32Array(wide * tall),
    was = new Int32Array(most),
    NONE = 1e12;
  for (let n = 0; n < far.length; n++) {
    far[n] = marked[n] ? 0 : NONE;
    from[n] = marked[n] ? n : -1;
  }
  const pass = (first: number, step: number, count: number) => {
    for (let q = 0; q < count; q++) {
      line[q] = far[first + q * step];
      was[q] = from[first + q * step];
    }
    let k = 0;
    place[0] = 0;
    edge[0] = -Infinity;
    edge[1] = Infinity;
    const meet = (q: number, p: number) =>
      (line[q] + q * q - line[p] - p * p) / (2 * (q - p));
    for (let q = 1; q < count; q++) {
      let s = meet(q, place[k]);
      while (s <= edge[k]) s = meet(q, place[--k]);
      place[++k] = q;
      edge[k] = s;
      edge[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < count; q++) {
      while (edge[k + 1] < q) k++;
      far[first + q * step] = (q - place[k]) ** 2 + line[place[k]];
      from[first + q * step] = was[place[k]];
    }
  };
  for (let i = 0; i < wide; i++) pass(i, wide, tall);
  for (let j = 0; j < tall; j++) pass(j * wide, 1, wide);
  return { far: far.map(Math.sqrt), from };
}
