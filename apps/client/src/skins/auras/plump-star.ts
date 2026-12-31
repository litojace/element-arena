import { shape, TAU, type G, type Pt } from "./aura-kit";
import { bead } from "./round";

/** A plump five-pointed star that faces the camera, each point lit on its
 *  left and shaded on its right. */
export interface StarMatter {
  ink: number;
  shade: number;
  base: number;
  lit: number;
}
/** Draws one `r` out to its points. */
export function plumpStar(g: G, { x, y }: Pt, r: number, star: StarMatter) {
  const point = (i: number, out: number): Pt => {
      const b = -Math.PI / 2 + (i / 10) * TAU;
      return { x: x + Math.cos(b) * out, y: y + Math.sin(b) * out };
    },
    fan = (out: number, notch: number, colors: readonly number[]) => {
      for (let i = 0; i < 10; i++) {
        const [from, to] = i % 2 ? [notch, out] : [out, notch];
        shape(g, [{ x, y }, point(i, from), point(i + 1, to)], colors[i % 2]);
      }
    };
  fan(r * 1.3, r * 0.79, [star.ink, star.ink]);
  fan(r, r * 0.57, [star.shade, star.base]);
  bead(g, { x: x - r * 0.17, y: y - r * 0.19 }, r * 0.26, star.lit);
}
