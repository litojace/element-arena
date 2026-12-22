// The timing and chance the attacks' effects share. Chance is fixed by a
// seed: an attack looks the same on every screen and in every frame.
export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
/** Quick at first, then settling. */
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3;
export const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
/** Shoots a little past its place, then back to it. */
export const overshoot = (t: number) => {
  const c = clamp(t) - 1;
  return 1 + 2.4 * c ** 3 + 1.4 * c ** 2;
};
/** In over `rise`, whole, then out over `fall` before `life` ends. */
export const swell = (age: number, life: number, rise: number, fall: number) =>
  smooth(age / rise) * smooth((life - age) / fall);
