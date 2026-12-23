/** A small pale flower fallen from the Heights' round trees. */
import { css, type Ctx } from "../../../../comic/scenery/paint/brush";
import { HEIGHTS } from "../../../../comic/scenery/paint/heights-light";

/** Smaller than this its petals run together into a speck. */
const LEAST = 4.2;
const PETALS = 5;

export function blossom(
  c: Ctx,
  x: number,
  y: number,
  size: number,
  seed: number,
) {
  const s = Math.max(size, LEAST);
  // It lies on the ground: seen from a low way up, and shading it a little.
  const flower = (dy: number, grow: number) => {
    for (let p = 0; p < PETALS; p++) {
      const a = (p / PETALS) * Math.PI * 2 + seed;
      c.beginPath();
      c.ellipse(
        x + Math.cos(a) * s * 0.62,
        y + dy + Math.sin(a) * s * 0.44,
        s * 0.42 * grow,
        s * 0.32 * grow,
        0,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  };
  c.fillStyle = css(HEIGHTS.plumDeep, 0.4);
  flower(s * 0.16, 1.18);
  c.fillStyle = css(seed % 2 ? HEIGHTS.cream : HEIGHTS.cloth.lilac);
  flower(0, 1);
  c.fillStyle = css(HEIGHTS.gold);
  c.beginPath();
  c.ellipse(x, y, s * 0.3, s * 0.23, 0, 0, Math.PI * 2);
  c.fill();
}
