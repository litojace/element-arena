/**
 * The Gladiators' Camp's things at comic size (camp.ts): striped canvas
 * tents that sag between their ropes, the practice ring's posts and rope,
 * the straw dummy, a rack of wooden swords, a barrel, a crate.
 */
import { css, fbm, grain, ink, tone, trace, type Ctx } from "./brush";
import { VALE } from "./palette";

type P = readonly [number, number];

/** Wood along its length: grain, knots, lit on the west. */
export function timber(c: Ctx, pts: readonly P[], seed: number, along: P) {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  const [ax, ay] = along;
  trace(c, pts);
  c.fillStyle = css(VALE.wood);
  c.fill();
  trace(c, pts);
  grain(c, { x, y, w, h }, 1.2, (tx, ty) => {
    const l = tx * ax + ty * ay,
      q = tx * -ay + ty * ax;
    let col = tone(VALE.wood, (fbm(l / 60, q / 3, seed, 3) - 0.5) * 0.8);
    col = tone(
      col,
      ay > ax ? 0.22 - ((tx - x) / w) * 0.5 : 0.2 - ((ty - y) / h) * 0.5,
    );
    return [...col, 255];
  });
  trace(c, pts);
  ink(c, 2.2, 0.85);
}
