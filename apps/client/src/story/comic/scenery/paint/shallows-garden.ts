/**
 * The paper lanterns along Inkwell Gardens' shore, seen from across the water
 * at night (chapter 2, panel 16; the shore is modeled,
 * scripts/comic-blender/shallows_night): a panel lays this light over each and
 * puts them out one by one.
 */
import { LANTERN_HEART, LANTERN_SIZE } from "../shallows-lanterns";
import { bloom, css, hash01, type Ctx } from "./brush";
import { SHALLOWS } from "./shallows-palette";

/** One lantern lit: paper, its warmth, and its light on the water below. */
export function lanternGlow(c: Ctx) {
  const x = LANTERN_SIZE.w / 2;
  bloom(c, x, LANTERN_HEART, 62, 62, SHALLOWS.lampLight, 0.5);
  bloom(c, x, LANTERN_HEART, 26, 28, SHALLOWS.lampLight, 0.85);
  c.beginPath();
  c.ellipse(x, LANTERN_HEART, 8, 10, 0, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.duskSun);
  c.fill();
  // Broken up on the black water, longer and fainter as it nears.
  for (let i = 0; i < 9; i++) {
    const y = 112 + i * 8;
    c.beginPath();
    c.ellipse(
      x + (hash01(i, 541) - 0.5) * 7,
      y,
      4 + hash01(i, 542) * 7,
      1.6,
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(SHALLOWS.lampLight, 0.7 * (1 - i / 10));
    c.fill();
  }
}
