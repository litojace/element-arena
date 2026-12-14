import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import { INK, P, ellipse, path, rim } from "./goldmend-piece-kit";

/**
 * The small Goldmend emblems each champion's own angel concept adds at
 * Awakening III (docs/goldmend/PROPOSAL.md, "Each champion's angel"): drawn
 * where goldmend-restyle.ts places them, in the coordinates of the part they
 * sit on. `squash` narrows a round emblem seen from the side.
 */

/** A four-pointed gold star (Mystowl's constellation). */
export function goldStar(x: number, y: number, r: number) {
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4 - Math.PI / 2,
      q = i % 2 ? r * 0.32 : r;
    return P(x + Math.cos(a) * q, y + Math.sin(a) * q);
  });
  return path(`M${pts.join("L")}Z`, GLAZE.gilt, INK, 0.8);
}

/**
 * Terradon's rose window: a porcelain disc set in its shell's middle, eight
 * petals of the element's glass in gold tracery round a gold boss.
 */
export function roseWindow(
  cx: number,
  cy: number,
  r: number,
  squash: number,
  light: string,
) {
  const at = (a: number, d: number) =>
    P(cx + Math.cos(a) * d * squash, cy + Math.sin(a) * d);
  let petals = "";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2,
      w = 0.32;
    petals += path(
      `M${at(a, r * 0.28)}Q${at(a - w, r * 0.66)} ${at(a, r * 0.86)}Q${at(a + w, r * 0.66)} ${at(a, r * 0.28)}Z`,
      i % 2 ? GLAZE.white : light,
      GLAZE.giltDark,
      1.1,
    );
  }
  const disc = ellipse(cx, cy, r * squash, r);
  return (
    path(disc, GLAZE.white, INK, 1.2) +
    petals +
    rim(disc, false) +
    `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(r * 0.22 * squash)}" ry="${r1(r * 0.22)}" fill="${GLAZE.gilt}" stroke="${INK}" stroke-width="1"/>`
  );
}

/**
 * Wombolder's sun stone: a gold sun inlaid in its boulder, twelve short rays
 * round a porcelain centre with the element's light.
 */
export function sunStone(
  cx: number,
  cy: number,
  r: number,
  squash: number,
  light: string,
) {
  const at = (a: number, d: number) =>
    P(cx + Math.cos(a) * d * squash, cy + Math.sin(a) * d);
  let rays = "";
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      w = 0.13;
    rays += `M${at(a - w, r * 0.92)}L${at(a, r * 1.42)}L${at(a + w, r * 0.92)}Z`;
  }
  return (
    path(rays, GLAZE.gilt, INK, 1) +
    path(ellipse(cx, cy, r * squash, r), GLAZE.gilt, INK, 1.3) +
    path(
      ellipse(cx, cy, r * 0.62 * squash, r * 0.62),
      GLAZE.white,
      GLAZE.giltDark,
      1,
    ) +
    path(ellipse(cx, cy, r * 0.3 * squash, r * 0.3), light, "none", 0)
  );
}

/**
 * Pangrove's olive sprig: a gold stem with three porcelain leaves and two
 * olives hanging from it, pointing along angle `a` (radians) from (x, y).
 */
export function oliveSprig(x: number, y: number, a: number, len: number) {
  const dx = Math.cos(a),
    dy = Math.sin(a),
    nx = -dy,
    ny = dx;
  const at = (al: number, ac: number) =>
    P(x + dx * al + nx * ac, y + dy * al + ny * ac);
  const leaf = (t: number, s: number) => {
    const bx = t * len,
      tip = bx + len * 0.42;
    return path(
      `M${at(bx, 0)}Q${at(bx + len * 0.12, s * len * 0.3)} ${at(tip, s * len * 0.28)}Q${at(bx + len * 0.24, s * len * 0.04)} ${at(bx, 0)}Z`,
      GLAZE.white,
      INK,
      0.9,
    );
  };
  // The olives hang under the stem, on short stalks, at two heights and
  // two sizes, with a soft sheen down one side (no round highlight: a
  // matched pair with light dots read as a pair of eyes, lead's review).
  const down = ny >= 0 ? 1 : -1;
  const olive = (t: number, drop: number, size: number) => {
    const [sx, sy] = at(t * len, 0)
      .split(" ")
      .map(Number);
    const [ox, oy] = at(t * len, down * len * drop)
      .split(" ")
      .map(Number);
    const rx = len * 0.11 * size,
      ry = len * 0.15 * size;
    const cy = oy + ry * 0.6;
    return (
      path(`M${P(sx, sy)}L${P(ox, oy)}`, "none", GLAZE.giltDark, 1) +
      `<ellipse cx="${r1(ox)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="#6f8a35" stroke="${INK}" stroke-width="1"/>` +
      `<path d="M${P(ox - rx * 0.55, cy - ry * 0.5)}Q${P(ox - rx * 0.8, cy)} ${P(ox - rx * 0.45, cy + ry * 0.55)}" fill="none" stroke="#c9d98a" stroke-width="${r1(rx * 0.3)}" stroke-linecap="round" opacity=".55"/>`
    );
  };
  return (
    path(`M${at(0, 0)}L${at(len, 0)}`, "none", INK, 3.2) +
    path(`M${at(0, 0)}L${at(len, 0)}`, "none", GLAZE.gilt, 1.8) +
    leaf(0.15, 1) +
    leaf(0.45, -1) +
    leaf(0.7, 1) +
    olive(0.32, 0.12, 1.15) +
    olive(0.66, 0.05, 0.85)
  );
}

/**
 * Mossloth's lily, seen face on: six porcelain petals round the element's
 * light, three gold stamens.
 */
export function lily(x: number, y: number, r: number, light: string) {
  let petals = "";
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    const at = (d: number, off: number) =>
      P(x + Math.cos(a + off) * d, y + Math.sin(a + off) * d);
    petals += path(
      `M${at(r * 0.15, 0)}Q${at(r * 0.75, -0.6)} ${at(r * 1.25, 0)}Q${at(r * 0.75, 0.6)} ${at(r * 0.15, 0)}Z`,
      GLAZE.white,
      INK,
      0.9,
    );
  }
  const stamens = [0, 2, 4]
    .map((i) => {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      return `<circle cx="${r1(x + Math.cos(a) * r * 0.42)}" cy="${r1(y + Math.sin(a) * r * 0.42)}" r="${r1(Math.max(0.8, r * 0.14))}" fill="${GLAZE.gilt}" stroke="${GLAZE.giltDark}" stroke-width=".5"/>`;
    })
    .join("");
  return (
    petals +
    `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.3)}" fill="${light}" stroke="none"/>` +
    stamens
  );
}

/** A lily on a tall stem rising from (x, y) to `top`, a leaf halfway. */
export function lilyStem(
  x: number,
  y: number,
  top: number,
  lean: number,
  light: string,
) {
  const tx = x + lean,
    mid = (y + top) / 2;
  const stem = `M${P(x, y)}Q${P(x + lean * 0.2, mid)} ${P(tx, top + 6)}`;
  const leaf = `M${P(x + lean * 0.15, mid + 4)}Q${P(x + lean * 0.15 + Math.sign(lean || 1) * -10, mid - 2)} ${P(x + lean * 0.15 + Math.sign(lean || 1) * -12, mid - 10)}Q${P(x + lean * 0.15 - Math.sign(lean || 1) * 2, mid - 4)} ${P(x + lean * 0.15, mid + 4)}Z`;
  return (
    path(stem, "none", INK, 4.2) +
    path(stem, "none", "#5aa64a", 2.6) +
    path(leaf, "#7fcf6a", INK, 0.9) +
    lily(tx, top, 13, light)
  );
}
