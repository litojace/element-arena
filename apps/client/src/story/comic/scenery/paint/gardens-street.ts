/**
 * Teahouse Row at eye level: its cobbled street running across the picture
 * and the house fronts along it (gardens-row.ts lays them out).
 */
import {
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { paperScreen, rod, tileRoof, timber } from "./gardens-build";
import { paperLantern } from "./gardens-lanterns";
import { GARDEN } from "./gardens-palette";
import type { Lamp } from "./night";
export const KERB = 668;

/** What fills a bay of a house's front. */
export type Bay = "screen" | "door" | "lattice";

export interface House {
  x0: number;
  x1: number;
  /** Its ground floor's height, foot to eaves. */
  tall: number;
  bays: readonly Bay[];
  /** Its roof's height. */
  roof: number;
  /** An upper floor: the share of its width it spans, and its height. */
  upper?: { from: number; to: number; tall: number };
  /** The cloth over its door. */
  cloth: RGB;
  seed: number;
}

/** Lime plaster in the current path, stained under the eaves and at its foot. */
function plaster(
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  seed: number,
) {
  grain(c, box, 1.5, (x, y) => {
    const v = (y - box.y) / box.h;
    let col = tone(GARDEN.plasterShade, 0.1 - v * 0.16);
    col = tone(col, (fbm(x / 60, y / 40, seed, 3) - 0.5) * 0.34);
    if (v > 0.8 && fbm(x / 26, y / 12, seed + 3, 2) > 0.5)
      col = mix(col, GARDEN.moss, (v - 0.8) * 1.8);
    return [...col, 255];
  });
}

/** Short cloths over a door, swaying a little out of step. */
export function cloths(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  drop: number,
  col: RGB,
  seed: number,
) {
  const n = 3;
  for (let i = 0; i < n; i++) {
    const left = x + (w * i) / n,
      right = x + (w * (i + 1)) / n - 2;
    const sway = (hash01(i, seed) - 0.5) * 8;
    trace(c, [
      [left, y],
      [right, y],
      [right + sway, y + drop + hash01(i + 5, seed) * 5],
      [left + sway, y + drop],
    ]);
    c.fillStyle = css(tone(col, (i % 2) * -0.14));
    c.fill();
    ink(c, 1.6, 0.75);
  }
}

/** Upright slats close together over dark. */
function lattice(c: Ctx, x: number, y: number, w: number, h: number) {
  c.fillStyle = css(GARDEN.timberDeep);
  c.fillRect(x, y, w, h);
  const n = Math.round(w / 11);
  for (let i = 0; i < n; i++) {
    c.fillStyle = css(tone(GARDEN.timberLit, (hash01(i, 8) - 0.6) * 0.4));
    c.fillRect(x + (w * (i + 0.2)) / n, y, (w / n) * 0.55, h);
  }
  c.beginPath();
  c.rect(x, y, w, h);
  c.moveTo(x, y + h * 0.5);
  c.lineTo(x + w, y + h * 0.5);
  ink(c, 1.8, 0.8);
}

/** Where a house's parts stand: its bays from `head` to `foot`. */
function measure(h: House) {
  const foot = KERB - 10,
    top = foot - h.tall,
    bw = (h.x1 - h.x0) / h.bays.length;
  return {
    foot,
    top,
    bw,
    head: top + h.tall * 0.2,
    sill: foot - h.tall * 0.24,
    bay: (i: number) => ({ x: h.x0 + i * bw + 10, wide: bw - 20 }),
  };
}

/** The dark a roof drops on the wall under it. */
const underEaves = (c: Ctx, h: House) =>
  eaveShade(c, h.x0, measure(h).top, h.x1 - h.x0, h.tall * 0.34);

/** A lit window or doorway's light, spilt on the stones before it. */
const spilt = (lamp: Lamp, w: number): Lamp => ({
  ...lamp,
  pool: { x: lamp.x, y: KERB + 34, rx: w * 1.25, ry: 46 },
});

/**
 * One house front standing on the kerb. Each lamp burns as it is drawn, so
 * the cloth over a door hangs in front of its light.
 */
export function house(c: Ctx, h: House, burn: (lamp: Lamp) => void) {
  const { foot, top, bw, head, sill, bay } = measure(h);
  const w = h.x1 - h.x0;
  // Upper floor first: the lower roof covers its foot.
  if (h.upper) {
    const ux0 = h.x0 + w * h.upper.from,
      ux1 = h.x0 + w * h.upper.to,
      uy = top - h.roof * 0.72,
      ut = uy - h.upper.tall;
    const box = { x: ux0, y: ut, w: ux1 - ux0, h: h.upper.tall + 20 };
    c.beginPath();
    c.rect(box.x, box.y, box.w, box.h);
    plaster(c, box, h.seed + 40);
    c.beginPath();
    c.rect(box.x, box.y, box.w, box.h);
    ink(c, 2, 0.8);
    const n = Math.max(2, Math.round(box.w / 130));
    for (let i = 0; i < n; i++)
      burn(
        paperScreen(
          c,
          box.x + (box.w * (i + 0.14)) / n,
          ut + h.upper.tall * 0.24,
          (box.w / n) * 0.72,
          h.upper.tall * 0.56,
          4,
          2,
          0.45,
        ),
      );
    eaveShade(c, box.x, ut, box.w, 34);
    tileRoof(c, ux0 - 48, ux1 + 48, ut + 6, h.roof * 0.8, h.seed + 9, 0.14);
  }
  const box = { x: h.x0, y: top, w, h: h.tall };
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  plaster(c, box, h.seed);
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  ink(c, 2, 0.8);
  // Its boards at the foot, its bays between the posts.
  h.bays.forEach((kind, i) => {
    const { x, wide } = bay(i);
    if (kind === "door") {
      c.fillStyle = css(GARDEN.timberDeep);
      c.fillRect(x, head, wide, foot - head);
      burn(
        spilt(
          paperScreen(c, x + 4, head, wide - 8, foot - head - 5, 3, 5, 0.6),
          wide,
        ),
      );
      cloths(c, x - 4, head - 4, wide + 8, h.tall * 0.26, h.cloth, h.seed + i);
      return;
    }
    timber(
      c,
      [
        [x - 6, sill],
        [x + wide + 6, sill],
        [x + wide + 6, foot],
        [x - 6, foot],
      ],
      1.6,
      -0.05,
    );
    if (kind === "screen")
      burn(
        spilt(paperScreen(c, x, head, wide, sill - head - 4, 4, 3, 0.4), wide),
      );
    if (kind === "lattice") lattice(c, x, head, wide, sill - head - 4);
  });
  for (let i = 0; i <= h.bays.length; i++) {
    const px = h.x0 + i * bw;
    timber(c, [
      [px - 7, top],
      [px + 7, top],
      [px + 7, foot + 3],
      [px - 7, foot + 3],
    ]);
  }
  underEaves(c, h);
  tileRoof(c, h.x0 - 58, h.x1 + 58, top + 12, h.roof, h.seed + 2, 0.12);
  // A paper lantern either side of the door, from the eaves.
  const door = h.bays.findIndex((b) => b === "door");
  if (door >= 0)
    for (const dx of [-0.12, 1.12])
      burn(
        paperLantern(
          c,
          h.x0 + (door + dx) * bw,
          top + 8,
          19,
          GARDEN.lanterns[(h.seed + 1) % GARDEN.lanterns.length],
        ),
      );
}

/** The dark a roof drops on the wall under it. */
function eaveShade(c: Ctx, x: number, y: number, w: number, deep: number) {
  const g = c.createLinearGradient(0, y, 0, y + deep);
  g.addColorStop(0, css(GARDEN.timberDeep, 0.65));
  g.addColorStop(1, css(GARDEN.timberDeep, 0));
  c.fillStyle = g;
  c.fillRect(x, y, w, deep);
}

/** The hook under a house's eaves a string is tied to, on its near side. */
export function eaveHook(
  c: Ctx,
  h: House,
  side: -1 | 1,
  inward = 0,
): readonly [number, number] {
  const x = side < 0 ? h.x0 + inward : h.x1 - inward,
    y = measure(h).top + 12;
  c.beginPath();
  c.moveTo(x, y - 3);
  c.lineTo(x, y + 4);
  c.arc(x, y + 7, 3, -Math.PI / 2, Math.PI * 0.9);
  c.lineCap = "round";
  rod(c, 2.4, css(GARDEN.iron));
  return [x, y + 9];
}
