// The heat that breaks out of him as he gets angrier: one light, whether it
// shows in his crown, along his horns or between the curls of his wool.
import type { Vec } from "../kit/view";
import { cell } from "../kit/noise";
import {
  at as scaledTo,
  blend,
  noise,
  rgb,
  smooth,
  type Rgb,
} from "../sculpt/materials";
import type { Stuff } from "./palette";

/** `c` with the heat in it: 0 none, by its burnt edge and its glow to 1, its heart. */
export function heated(m: Stuff) {
  const [edge, heat, heart] = m.crack.map(rgb);
  return (c: Rgb, hot: number): Rgb =>
    hot < 0.5
      ? blend(c, edge, hot * 2)
      : hot < 0.8
        ? blend(edge, heat, (hot - 0.5) / 0.3)
        : blend(heat, heart, (hot - 0.8) / 0.2);
}
/** How deep in a crack a point is: 0 whole, 1 its heart. `size`: of the pieces between. */
export function cracked(p: Vec, wide: number, size: number, salt: number) {
  if (wide <= 0) return 0;
  const { gap } = cell(scaledTo(p, 1 / size), salt),
    // They run out here and there on the way.
    open = wide * (0.45 + 0.9 * noise(scaledTo(p, 0.06), salt + 16));
  return smooth(open, open * 0.25, gap);
}
