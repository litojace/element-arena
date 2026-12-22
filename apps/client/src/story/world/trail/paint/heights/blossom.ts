/** A small pale flower fallen from the Heights' round trees. */
import { css, type Ctx } from "../../../../comic/scenery/paint/brush";
import { HEIGHTS } from "../../../../comic/scenery/paint/heights-light";

export function blossom(
  c: Ctx,
  x: number,
  y: number,
  size: number,
  seed: number,
) {
  c.fillStyle = css(seed % 2 ? HEIGHTS.cream : HEIGHTS.cloth.lilac);
  for (let p = 0; p < 4; p++) {
    const a = (p / 4) * Math.PI * 2 + seed;
    c.beginPath();
    c.ellipse(
      x + Math.cos(a) * size * 0.55,
      y + Math.sin(a) * size * 0.35,
      size * 0.55,
      size * 0.38,
      0,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.fillStyle = css(HEIGHTS.gold);
  c.beginPath();
  c.arc(x, y, size * 0.26, 0, Math.PI * 2);
  c.fill();
}
