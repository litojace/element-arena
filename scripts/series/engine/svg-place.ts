/** Where a drawing inside an SVG really is: the transforms of the groups round
 *  it, as one. */

/** a, b, c, d, e, f, as SVG and canvas write them. */
export type Matrix = readonly [number, number, number, number, number, number];

/** `inner`, then `outer`. */
const times = (o: Matrix, i: Matrix): Matrix => [
  o[0] * i[0] + o[2] * i[1],
  o[1] * i[0] + o[3] * i[1],
  o[0] * i[2] + o[2] * i[3],
  o[1] * i[2] + o[3] * i[3],
  o[0] * i[4] + o[2] * i[5] + o[4],
  o[1] * i[4] + o[3] * i[5] + o[5],
];
const STILL: Matrix = [1, 0, 0, 1, 0, 0];

function read(transform: string): Matrix {
  let all = STILL;
  for (const [, name, inside] of transform.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [a = 0, b, c = 0, d = 0, e = 0, f = 0] = inside
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (name === "matrix") all = times(all, [a, b, c, d, e, f]);
    else if (name === "translate") all = times(all, [1, 0, 0, 1, a, b ?? 0]);
    else if (name === "scale") all = times(all, [a, 0, 0, b ?? a, 0, 0]);
    else throw new Error(`A transform this can't read: ${transform}`);
  }
  return all;
}

/** From what is drawn at `index` in the text of `svg` to the picture. */
export function placeAt(svg: string, index: number): Matrix {
  const open: string[] = [];
  for (const [tag] of svg.slice(0, index).matchAll(/<g\b[^>]*>|<\/g>/g))
    if (tag === "</g>") open.pop();
    else if (!tag.endsWith("/>"))
      open.push(/\stransform="([^"]*)"/.exec(tag)?.[1] ?? "");
  return open.map(read).reduce(times, STILL);
}
