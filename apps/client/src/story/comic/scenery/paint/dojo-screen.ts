/**
 * The Dojo's paper screen (dojo.ts): two leaves of a folding screen, wooden
 * bars over paper, with the Glare behind them and bamboo's shade on them.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  tone,
  trace,
  type Ctx,
} from "./brush";
import { PROM } from "./promenade-palette";

type Pt = readonly [number, number];
/** A leaf's corners: top west, top east, foot east, foot west. */
type Leaf = readonly [Pt, Pt, Pt, Pt];

/** The point `u` across and `v` down a leaf. */
const on = ([a, b, d, e]: Leaf, u: number, v: number): Pt => {
  const top: Pt = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const foot: Pt = [e[0] + (d[0] - e[0]) * u, e[1] + (d[1] - e[1]) * u];
  return [top[0] + (foot[0] - top[0]) * v, top[1] + (foot[1] - top[1]) * v];
};

/** A bar from u0..u1 across and v0..v1 down, lit at `light`. */
function bar(
  c: Ctx,
  leaf: Leaf,
  [u0, u1, v0, v1]: readonly number[],
  light: number,
) {
  const pts = [
    on(leaf, u0, v0),
    on(leaf, u1, v0),
    on(leaf, u1, v1),
    on(leaf, u0, v1),
  ];
  const xs = pts.map(([x]) => x),
    ys = pts.map(([, y]) => y);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  const upright = v1 - v0 > u1 - u0;
  trace(c, pts);
  grain(
    c,
    { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y },
    1.25,
    (px, py) => {
      const along = upright
        ? fbm(px / 4, py / 70, 7, 3)
        : fbm(px / 70, py / 4, 9, 3);
      return tone(
        mix(PROM.wood, PROM.woodDeep, 0.42),
        (along - 0.5) * 0.5 + light,
      );
    },
  );
  trace(c, pts);
  ink(c, 1.5, 0.75);
}

/** Bamboo between the light and the paper: soft gray leaves, one stem. */
function leafShade(c: Ctx, leaf: Leaf, seed: number) {
  c.save();
  trace(c, leaf);
  c.clip();
  c.filter = "blur(4px)";
  c.fillStyle = css(PROM.hedgeDeep, 0.2);
  const [x0] = on(leaf, 0.3 + hash01(1, seed) * 0.35, 0);
  const high = leaf[3][1] - leaf[0][1];
  c.fillRect(x0, leaf[0][1] - 20, 13, high + 40);
  for (let i = 0; i < 26; i++) {
    const [x, y] = on(leaf, hash01(i, seed), 0.04 + hash01(i, seed + 1) * 0.5);
    c.save();
    c.translate(x, y);
    c.rotate(1.1 + hash01(i, seed + 2) * 0.9);
    c.beginPath();
    c.ellipse(0, 0, 32, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.restore();
}

function leafOf(c: Ctx, leaf: Leaf, light: number, seed: number) {
  const x = leaf[0][0],
    w = leaf[1][0] - x;
  const y = Math.min(leaf[0][1], leaf[1][1]),
    h = Math.max(leaf[2][1], leaf[3][1]) - y;
  trace(c, leaf);
  grain(c, { x, y, w, h }, 1.25, (px, py) => {
    const u = (px - x) / w,
      v = (py - y) / h;
    // Paper: long fibers, and brighter toward the light behind it.
    const fiber = fbm(px / 40, py / 9, seed, 3) - 0.5;
    const col = mix(
      PROM.marble,
      PROM.white,
      clamp01(0.45 + u * 0.35 - v * 0.2 + light),
    );
    return tone(col, fiber * 0.16 - (1 - u) * 0.05);
  });
  leafShade(c, leaf, seed);
  const across = 4,
    down = 6,
    skirt = 0.8;
  for (let i = 1; i < across; i++)
    bar(c, leaf, [i / across - 0.011, i / across + 0.011, 0.03, skirt], light);
  for (let j = 1; j < down; j++) {
    const v = (j / down) * skirt;
    bar(c, leaf, [0.03, 0.97, v - 0.007, v + 0.007], light);
  }
  // A board along its foot, and the frame round it all.
  bar(c, leaf, [0.03, 0.97, skirt, 0.98], light + 0.08);
  bar(c, leaf, [0, 1, 0, 0.032], light + 0.06);
  bar(c, leaf, [0, 1, 0.965, 1], light - 0.08);
  bar(c, leaf, [0, 0.05, 0, 1], light - 0.06);
  bar(c, leaf, [0.95, 1, 0, 1], light + 0.1);
}

/** Standing on the deck from `x`, its foot at `foot`, `w` by `h`. */
export function foldingScreen(
  c: Ctx,
  { x, foot, w, h }: { x: number; foot: number; w: number; h: number },
) {
  const half = w / 2,
    fold = 20;
  // The fold comes toward us, so its middle stands lower and taller.
  leafOf(
    c,
    [
      [x, foot - h],
      [x + half, foot - h - 6],
      [x + half, foot + fold],
      [x, foot],
    ],
    -0.06,
    11,
  );
  leafOf(
    c,
    [
      [x + half, foot - h - 6],
      [x + w, foot - h],
      [x + w, foot],
      [x + half, foot + fold],
    ],
    0.08,
    17,
  );
}
