import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import { INK, P, PALE, feather, path, type Place } from "./goldmend-piece-kit";

/**
 * Goldmend pieces in place of wing-like limbs and rings (goldmend-pieces.ts):
 * Halcyra's wing-arms, Glacelle's flaps, Auralynx's shard ring.
 */

/** Which way a part points from the body on screen: +1 right, -1 left. */
const outward = (b: Place["box"], k: Place["k"]) =>
  (b.x0 + b.x1) / 2 >= k.C ? 1 : -1;

/** Halcyra's arm remade as a feathered angel wing-arm: long primaries off the arm, coverts over it. */
export function wingArm({ box: b, grown }: Place) {
  const [sx, sy] = b.start;
  const side = (b.x0 + b.x1) / 2 < 100 ? -1 : 1;
  const len = (b.y1 - b.y0) * (grown ? 1.35 : 1.15);
  let out = "";
  const n = grown ? 7 : 6;
  for (let i = n - 1; i >= 0; i--) {
    const a = Math.PI / 2 - side * (0.15 + (i / (n - 1)) * 0.75);
    out += feather(
      sx + side * i * 1.2,
      sy + i * 2,
      a,
      len * (0.7 + 0.3 * (i / (n - 1))),
      9,
      i % 2 ? GLAZE.white : PALE,
    );
  }
  for (let i = 0; i < 3; i++)
    out += feather(
      sx + side * 2,
      sy + i * 6,
      Math.PI / 2 - side * 0.3,
      len * 0.35,
      9,
      GLAZE.white,
    );
  return out;
}

/**
 * Glacelle's frost flap remade as a feathered flap: a fan of white feathers
 * from its root at the body, reaching as far as the flap did, a gold
 * covert over the root.
 */
export function featherFlap({ box: b, k, grown }: Place) {
  const s = outward(b, k);
  const x = s > 0 ? b.x0 + 3 : b.x1 - 3,
    y = (b.y0 + b.y1) / 2 - 2,
    reach = (b.x1 - b.x0) * (grown ? 1.1 : 0.98);
  const n = grown ? 6 : 5;
  let out = "";
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    // Outward, from a little up to well down, the lowest the longest.
    const a = s > 0 ? -0.45 + t * 1.15 : Math.PI + 0.45 - t * 1.15;
    out += feather(
      x,
      y,
      a,
      reach * (0.78 + 0.22 * t),
      9,
      i % 2 ? GLAZE.white : PALE,
    );
  }
  return (
    out +
    `<ellipse cx="${r1(x + s * 3)}" cy="${r1(y)}" rx="6" ry="5" fill="${GLAZE.gilt}" stroke="${INK}" stroke-width="1"/>`
  );
}

/**
 * Auralynx's shard ring remade as a ring of gold-edged feathers round it,
 * each lying along the ring as it turns, three porcelain gems set in it.
 */
export function featherRing({ box: b, grown }: Place) {
  const cx = (b.x0 + b.x1) / 2,
    cy = (b.y0 + b.y1) / 2,
    rx = (b.x1 - b.x0) / 2,
    ry = (b.y1 - b.y0) / 2;
  const ring = `M${P(cx - rx, cy)}A${r1(rx)} ${r1(ry)} 0 1 0 ${P(cx + rx, cy)}A${r1(rx)} ${r1(ry)} 0 1 0 ${P(cx - rx, cy)}`;
  const n = grown ? 18 : 14;
  let feathers = "";
  for (let i = 0; i < n; i++) {
    const th = (i / n) * Math.PI * 2;
    const x = cx + Math.cos(th) * rx,
      y = cy + Math.sin(th) * ry;
    // Along the ring, turned a little outward.
    const a = Math.atan2(Math.cos(th) * ry, -Math.sin(th) * rx) - 0.35;
    feathers += feather(
      x,
      y,
      a,
      grown ? 14 : 12,
      7,
      i % 2 ? GLAZE.white : GLAZE.gilt,
    );
  }
  const gem = (th: number) => {
    const x = cx + Math.cos(th) * rx,
      y = cy + Math.sin(th) * ry;
    return path(
      `M${P(x, y - 6)}L${P(x + 4, y)}L${P(x, y + 6)}L${P(x - 4, y)}Z`,
      GLAZE.white,
      GLAZE.giltDark,
      1.2,
    );
  };
  return (
    path(ring, "none", INK, 2.6) +
    path(ring, "none", GLAZE.gilt, 1.4) +
    feathers +
    [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6].map(gem).join("")
  );
}
