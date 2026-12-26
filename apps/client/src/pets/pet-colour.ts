/**
 * The pets' colour helpers, one copy for the art, the bodies and the
 * effects (pet-art.ts, pet-bodies.ts, pet-fx.ts): a skin's hex colours
 * parsed, mixed, lightened and darkened.
 */

/** A hex colour (#rgb, #rrggbb; any alpha after them is ignored) as [r, g, b]. */
export function hex(c: string): [number, number, number] {
  const v = c.replace("#", "");
  const n = parseInt(
    v.length === 3
      ? v
          .split("")
          .map((x) => x + x)
          .join("")
      : v.slice(0, 6),
    16,
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** [r, g, b] (clamped and rounded) as #rrggbb. */
export const toHex = (r: number, g: number, b: number) =>
  "#" +
  [r, g, b]
    .map((x) =>
      Math.max(0, Math.min(255, Math.round(x)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
/** Mix `a` toward `b` by t (0..1). */
export function mix(a: string, b: string, t: number) {
  const [r1, g1, b1] = hex(a),
    [r2, g2, b2] = hex(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
/** Toward white by t. */
export const light = (c: string, t: number) => mix(c, "#ffffff", t);
/** `light(c, t)` undone: the colour a light tint was made from (to rounding). */
export function unlight(c: string, t: number) {
  const back = (x: number) => (x - 255 * t) / (1 - t);
  const [r, g, b] = hex(c);
  return toHex(back(r), back(g), back(b));
}
/** Toward the pets' ink (a deep violet, not black) by t. */
export const dark = (c: string, t: number) => mix(c, "#141026", t);
/** A colour as a number (Phaser tints and glows). */
export const colorNumber = (c: string) => {
  const [r, g, b] = hex(c);
  return (r << 16) | (g << 8) | b;
};
