/**
 * The points an SVG drawing reaches: each path command's points (an arc's
 * end with its radii round it, so its bulge counts), each circle's and
 * ellipse's box. For pieces drawn in absolute coordinates (M, L, C, Q, A; no
 * inner transforms): to check them against a crop box, or to place a new
 * piece where an old one sat (goldmend-pieces.ts).
 */
export function svgPoints(svg: string): [number, number][] {
  const out: [number, number][] = [];
  for (const [, d] of svg.matchAll(/ d="([^"]+)"/g)) {
    const toks = d.match(/[MLCQAZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
    let cmd = "",
      args: number[] = [];
    const take = () => {
      const size = { M: 2, L: 2, C: 6, Q: 4, A: 7 }[cmd.toUpperCase()] ?? 0;
      while (size && args.length >= size) {
        const a = args.splice(0, size);
        if (cmd.toUpperCase() === "A") {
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
