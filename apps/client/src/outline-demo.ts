/**
 * DEMO ONLY, not for merge (owner, 6 Dec: "nét vẽ ... mỏng lại một chút").
 * Thins the outlines and inner lines of champion and pet art by one factor,
 * from `?outline=0.85` or `globalThis.__OUTLINE__`, to compare looks. At 1
 * (the default) the art is untouched.
 *
 * Only strokes up to `max` art units are lines: wider ones are shapes drawn
 * with a stroke (a tail, a ribbon, a glowing stripe), which keep their width.
 */
let scale: number | null = null;

export function outlineScale(): number {
  if (scale !== null) return scale;
  let k = 1;
  try {
    const g = (globalThis as { __OUTLINE__?: unknown }).__OUTLINE__;
    const raw =
      g ??
      new URLSearchParams(globalThis.location?.search ?? "").get("outline");
    const v = Number(raw);
    if (raw != null && v >= 0.3 && v <= 1.5) k = v;
  } catch {
    // no location (Node): untouched
  }
  return (scale = k);
}

/** Scripts set the factor themselves (scripts/outline-demo). */
export function setOutlineScale(k: number) {
  scale = k;
}

export function thinStrokes(svg: string, max: number, k = outlineScale()) {
  if (k === 1) return svg;
  return svg.replace(/stroke-width="([0-9]*\.?[0-9]+)"/g, (m, w: string) => {
    const n = Number(w);
    return n > max + 1e-6 ? m : `stroke-width="${+(n * k).toFixed(2)}"`;
  });
}
