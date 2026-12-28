/** A spruce by night: a straight stem, and boughs that hang from it in tiers,
 *  each with its fringe of needles. Pixels in, pixels out. */
import {
  css,
  mix,
  rng,
  type Ctx,
  type RGB,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";

export interface SpruceColors {
  /** Under the boughs, and where the sky lies on them. */
  deep: RGB;
  lit: RGB;
}
type Luck = () => number;

/** A bough from the stem out to one side: it droops, and lifts at its tip. */
function bough(
  c: Ctx,
  from: { x: number; y: number },
  long: number,
  { deep, lit }: SpruceColors,
  luck: Luck,
) {
  const reach = Math.abs(long),
    side = Math.sign(long);
  const steps = Math.max(9, Math.round(reach / 4.5));
  const at = (u: number) => ({
    x: from.x + long * u,
    y: from.y + reach * (0.6 * u - 0.2 * u ** 3),
  });
  c.lineCap = "round";
  // The fringe that hangs, then what lies on top, toward the sky.
  for (const { color, hangs, thick } of [
    { color: deep, hangs: 0.46, thick: 0.062 },
    { color: mix(deep, lit, 0.42), hangs: 0.24, thick: 0.036 },
    { color: lit, hangs: 0.07, thick: 0.02 },
  ]) {
    c.strokeStyle = css(color);
    c.lineWidth = Math.max(1.3, reach * thick);
    c.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps,
        { x, y } = at(u);
      const falls = reach * hangs * (1 - 0.55 * u) * (0.6 + luck() * 0.7);
      c.moveTo(x, y);
      c.lineTo(x + side * falls * (0.25 + 0.75 * u), y + falls);
    }
    c.stroke();
  }
}
/** Its foot at `x`, `y`. */
export function spruce(
  c: Ctx,
  { x, y, tall, seed }: { x: number; y: number; tall: number; seed: number },
  colors: SpruceColors,
) {
  const luck = rng(seed);
  c.fillStyle = css(colors.deep);
  c.beginPath();
  c.moveTo(x - tall * 0.016, y);
  c.lineTo(x, y - tall);
  c.lineTo(x + tall * 0.016, y);
  c.fill();
  const tiers = 24;
  for (let i = 0; i < tiers; i++) {
    const up = (i + 0.5) / tiers;
    const reach = tall * (0.016 + 0.215 * (1 - up) ** 0.88);
    for (const side of [-1, 1, -0.72, 0.66, -0.4, 0.36]) {
      const long = side * reach * (0.78 + luck() * 0.42);
      const from = {
        x: x + long * 0.02,
        y: y - tall * (0.07 + 0.92 * up) + (luck() - 0.5) * tall * 0.022,
      };
      bough(c, from, long, colors, luck);
    }
  }
}
