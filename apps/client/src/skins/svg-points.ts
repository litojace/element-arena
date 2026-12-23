/**
 * The points an SVG drawing reaches: each path command's points (an arc's
 * end with its radii round it, so its bulge counts), each circle's and
 * ellipse's box. For pieces drawn in absolute coordinates (M, L, H, V, C, Q,
 * A; no inner transforms: `mainShape` reads those), to check them against a
 * crop box or to place a new piece where an old one sat (goldmend-pieces.ts).
 */
export function svgPoints(svg: string): [number, number][] {
  const out: [number, number][] = [];
  for (const [, d] of svg.matchAll(/ d="([^"]+)"/g)) {
    const toks = d.match(/[MLHVCQAZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
    let cmd = "",
      args: number[] = [];
    const take = () => {
      const size =
        { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7 }[cmd.toUpperCase()] ?? 0;
      while (size && args.length >= size) {
        const a = args.splice(0, size),
          [lastX, lastY] = out.at(-1) ?? [0, 0];
        if (cmd.toUpperCase() === "H") out.push([a[0], lastY]);
        else if (cmd.toUpperCase() === "V") out.push([lastX, a[0]]);
        else if (cmd.toUpperCase() === "A") {
          const [rx, ry, , , , x, y] = a;
          out.push([x - rx, y - ry], [x + rx, y + ry]);
        } else for (let i = 0; i < a.length; i += 2) out.push([a[i], a[i + 1]]);
      }
    };
    for (const t of toks) {
      if (/[a-z]/i.test(t)) {
        take();
        cmd = t;
      } else args.push(+t);
    }
    take();
  }
  for (const [, cx, cy, r] of svg.matchAll(
    /cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="([\d.]+)"/g,
  ))
    out.push([+cx - +r, +cy - +r], [+cx + +r, +cy + +r]);
  for (const [, cx, cy, rx, ry] of svg.matchAll(
    /cx="(-?[\d.]+)" cy="(-?[\d.]+)" rx="([\d.]+)" ry="([\d.]+)"/g,
  ))
    out.push([+cx - +rx, +cy - +ry], [+cx + +rx, +cy + +ry]);
  return out;
}

/** An affine map, as SVG writes it: x' = ax + cy + e, y' = bx + dy + f. */
type Matrix = readonly [number, number, number, number, number, number];
const PLAIN: Matrix = [1, 0, 0, 1, 0, 0];
const times = (p: Matrix, q: Matrix): Matrix => [
  p[0] * q[0] + p[2] * q[1],
  p[1] * q[0] + p[3] * q[1],
  p[0] * q[2] + p[2] * q[3],
  p[1] * q[2] + p[3] * q[3],
  p[0] * q[4] + p[2] * q[5] + p[4],
  p[1] * q[4] + p[3] * q[5] + p[5],
];
/** A `transform` attribute's map: its steps, each inside the one before. */
function matrixOf(transform: string): Matrix {
  let m = PLAIN;
  for (const [, step, list] of transform.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const n = (list.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
    if (step === "matrix") m = times(m, n as unknown as Matrix);
    else if (step === "translate") m = times(m, [1, 0, 0, 1, n[0], n[1] ?? 0]);
    else if (step === "scale") m = times(m, [n[0], 0, 0, n[1] ?? n[0], 0, 0]);
    else if (step === "rotate") {
      const a = (n[0] * Math.PI) / 180,
        [x, y] = [n[1] ?? 0, n[2] ?? 0],
        [cos, sin] = [Math.cos(a), Math.sin(a)];
      m = times(
        times(times(m, [1, 0, 0, 1, x, y]), [cos, sin, -sin, cos, 0, 0]),
        [1, 0, 0, 1, -x, -y],
      );
    } else throw new Error(`svg-points: no reading of transform "${step}"`);
  }
  return m;
}
/**
 * Each shape of a layer (its paths, ellipses and circles, in the order they
 * are drawn) as points on the canvas: every group it is drawn in applied, a
 * limb mirrored or turned on its shoulder included.
 */
export function* drawnShapes(svg: string): Generator<[number, number][]> {
  const open: Matrix[] = [PLAIN];
  for (const [tag, name] of svg
    .replace(/<defs>.*?<\/defs>/gs, "")
    .matchAll(/<(\/?g|path|ellipse|circle)\b[^>]*>/g)) {
    if (name === "/g") open.pop();
    else {
      const turn = /\stransform="([^"]*)"/.exec(tag)?.[1],
        here = open[open.length - 1],
        m = turn ? times(here, matrixOf(turn)) : here;
      if (name === "g") open.push(m);
      else
        yield svgPoints(tag).map(([x, y]) => [
          m[0] * x + m[2] * y + m[4],
          m[1] * x + m[3] * y + m[5],
        ]);
    }
  }
}
/**
 * The points of a layer's main shape: the first one drawn. Null for a layer
 * with no shape.
 */
export const mainShape = (svg: string): [number, number][] | null =>
  drawnShapes(svg).next().value ?? null;
