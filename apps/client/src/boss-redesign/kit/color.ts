// Colors for the painted bosses: hex in, canvas colors out, and ramps from a
// material's shade to its light.
export type Rgb = [number, number, number];
/** A color a material lays, and how solid it is there (1 if left out). */
export type Paint = [r: number, g: number, b: number, solid?: number];
/** A material's tones, evenly spaced from deep shade to full light. */
export type Ramp = readonly string[];

const parsed = new Map<string, Rgb>();
export function rgb(hex: string): Rgb {
  let c = parsed.get(hex);
  if (!c) {
    c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
    if (c.some(Number.isNaN)) throw Error(`boss color "${hex}" is not #rrggbb`);
    parsed.set(hex, c);
  }
  return c;
}
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const css = (c: Rgb, alpha: number) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${alpha})`;
/** A hex color at an opacity. */
export const alpha = (hex: string, a: number) => css(rgb(hex), a);
/** Between two hex colors. */
export const mix = (a: string, b: string, t: number, opacity = 1) => {
  const [p, q] = [rgb(a), rgb(b)];
  return css(p.map((v, i) => lerp(v, q[i], t)) as Rgb, opacity);
};
/** A material at a light level: 0 deep shade, 1 full light. */
export function tone(ramp: Ramp, light: number, opacity = 1) {
  const at = clamp(light) * (ramp.length - 1);
  const i = Math.min(ramp.length - 2, Math.floor(at));
  return mix(ramp[i], ramp[i + 1], at - i, opacity);
}

/** The same random numbers every time, from a seed. */
export function seeded(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
