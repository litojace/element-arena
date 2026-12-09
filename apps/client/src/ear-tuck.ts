/**
 * Where a swaying part's base runs on to under the head (owner, 9 Dec).
 *
 * The battle rig turns and stretches the ears' layers (ears, earFar) on
 * their own about the ears' joint (100, 65), up to about ±0.3 rad and 1.2×
 * tall (animation/rig.ts). A part that tucks behind the head (horns, tufts,
 * antennae, Pyranda's ears) keeps its outline outside the head as drawn and
 * closes under it through points moved most of the way from its base toward
 * (100, 80), deep in every view's head, where a sway moves them least: no
 * background opens at the joint and no base corner turns out past the
 * head's edge (tests/visual/ear-joint.spec.ts).
 */
export function tuck(x: number, y: number, k = 0.6) {
  return `${+(x + (100 - x) * k).toFixed(1)} ${+(y + (80 - y) * k).toFixed(1)}`;
}

type Point = readonly [number, number];

/**
 * The champions' shared gradients a tucked piece can be filled with, in
 * the box units their own definitions use (creature-design.ts).
 */
const BOXED: Record<string, string> = {
  body: 'radialGradient cx=".3" cy=".18" r=".95"',
  jewel: 'linearGradient x1="0" y1="0" x2=".8" y2="1"',
};

/** The box of a path drawn with absolute M, L and Q only. */
function box(d: string) {
  const n = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  const cmds = d.match(/[MLQ]/g) ?? [];
  const xs: number[] = [],
    ys: number[] = [];
  let i = 0,
    px = 0,
    py = 0;
  for (const c of cmds) {
    if (c === "Q") {
      const [cx, cy, x, y] = n.slice(i, (i += 4));
      // A quadratic's own extremes, where it turns.
      for (const [a, b, e, out] of [
        [px, cx, x, xs],
        [py, cy, y, ys],
      ] as const) {
        const den = a - 2 * b + e,
          t = den ? (a - b) / den : -1;
        if (t > 0 && t < 1)
          out.push((1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * e);
      }
      [px, py] = [x, y];
    } else [px, py] = n.slice(i, (i += 2));
    xs.push(px);
    ys.push(py);
  }
  const x = Math.min(...xs),
    y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y].map(
    (v) => +v.toFixed(2),
  );
}

/**
 * A filled piece that tucks under the head. `outline` (absolute M, L and Q)
 * runs from its base point `first` round what shows to its base point
 * `last`; the piece closes under the head through the tucked points, one
 * outline round it all. A shared gradient fill keeps the box of the shape
 * as drawn (`outline` closed), so what shows keeps its colours exactly; the
 * root under the head carries on the gradient's end. That gradient comes
 * back in `defs`, for the drawing's own definitions: in the part it would
 * be copied with it (a skin's pattern masks the part with a copy of it)
 * and its id defined twice.
 */
export function tucked(
  outline: string,
  first: Point,
  last: Point,
  fill: string,
  extra = "",
) {
  const d = `${outline}L${tuck(last[0], last[1])}L${tuck(first[0], first[1])}Z`;
  const shared = fill.match(/^url\(#(.+)-(body|jewel)\)$/);
  if (!shared)
    return { svg: `<path d="${d}" fill="${fill}"${extra}/>`, defs: "" };
  const [x, y, w, h] = box(outline);
  const [tag, ...units] = BOXED[shared[2]].split(" ");
  const id = `${shared[1]}-${shared[2]}-${first[0]}-${first[1]}`.replace(
    /\./g,
    "_",
  );
  return {
    svg: `<path d="${d}" fill="url(#${id})"${extra}/>`,
    defs: `<defs><${tag} id="${id}" href="#${shared[1]}-${shared[2]}" gradientUnits="userSpaceOnUse" gradientTransform="matrix(${w} 0 0 ${h} ${x} ${y})" ${units.join(" ")}/></defs>`,
  };
}
