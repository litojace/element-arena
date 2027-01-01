/** The box of an SVG path's points. Paths here use absolute commands; H and
 * V break the x y pairing, so only the M/L/Q/C/T points are read. */
export function pathBox(d: string) {
  const xs: number[] = [],
    ys: number[] = [];
  for (const m of d.matchAll(/[MLQCT]\s*([-\d.\s,]+)/g)) {
    const v = (m[1].match(/-?\d*\.?\d+/g) ?? []).map(Number);
    for (let i = 0; i + 1 < v.length; i += 2) {
      xs.push(v[i]);
      ys.push(v[i + 1]);
    }
  }
  if (!xs.length) return null;
  return {
    x0: Math.min(...xs),
    x1: Math.max(...xs),
    y0: Math.min(...ys),
    y1: Math.max(...ys),
  };
}
