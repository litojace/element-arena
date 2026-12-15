import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { fxGroundY, groundFlat, groundRing } from "./fx-ground";
import {
  ELEMENT_LIGHT,
  GLAZE,
  GOLDMEND_LOOK,
  STRIKE_OF,
  type StrikeKind,
} from "./goldmend-look";
import type { FxContext } from "./skin-fx";

/**
 * The Goldmend Mythicals' effects (proposal, draft 4), drawn like the Void
 * Knights' (skin-fx.ts): on the rig's two Graphics layers (`g` in front,
 * `under` behind the fighter), never over the face, particles only within
 * the ambient budget (`ctx.ambient`: one or two fighters, none on Low). The
 * core of every moment draws on every level, the particles only where the
 * budget allows (the skills' `fx.essential` / `fx.lavish` split, in the
 * rig's terms). One bold idea a moment (the lead's review, 12 Dec): thick,
 * bright shapes, a strong mark on the floor and a clear peak frame.
 *
 *  - The halo behind the back (Stage III, the owner's "vầng hào quang xoay
 *    sau lưng như bộ kia nhưng kiểu sang chảnh hơn"): where the Void
 *    Knights' rune seal turns (skin-fx.ts `runeSeal`: the same place and
 *    plane), a gilded halo of three rings turning at their own speeds, a
 *    filigree of gold lobes, porcelain beads and the element's light in its
 *    spokes. It lies in the plane of the back, so it turns with the
 *    fighter: whole and behind them from the front, an edge-on ellipse in
 *    profile (near half in front, far half behind), and whole, every band
 *    and loop, in front of the fighter when they face away (`backHalo`).
 *  - At rest: motes of the element's light rise off the cracks (Stage I
 *    and up), a gold ring turns on the floor (Stage II and up).
 *  - Entrance (every stage): porcelain shards fly in and fit onto the body,
 *    the seams flash with a shock ring on the floor, and the halo blooms
 *    behind the back (staying there at Stage III).
 *  - Victory (every stage): the halo flares behind the back, spinning up
 *    with rays and a column of light; gold flakes fall behind the fighter.
 *    The fighter stays solid.
 *  - Ultimate (Stage III): a flash of the element on the floor and its
 *    strike: Electric six thick bolts in two waves, Earth porcelain
 *    monoliths rising in a ring, Shadow a crescent blade sweeping round
 *    under an eclipse.
 */
const ENTRANCE_MS = 1200,
  VICTORY_MS = 1500,
  ULTIMATE_MS = 1000;
const MOMENTS = new WeakMap<
  object,
  { entrance?: number; victory?: number; ultimate?: number }
>();

const hex = (c: string) => Number.parseInt(c.slice(1), 16);
const GILT = hex(GLAZE.gilt),
  GILT_DARK = hex(GLAZE.giltDark),
  WHITE = hex(GLAZE.white),
  INK = hex(GLAZE.ink),
  SHADE = hex(GLAZE.shade),
  AMBER = hex(GLAZE.amber);
/** Mix two 0xRRGGBB colours (t = 0 keeps a). */
const mixHex = (a: number, b: number, t: number) =>
  [16, 8, 0].reduce((out, sh) => {
    const x = (a >> sh) & 255,
      y = (b >> sh) & 255;
    return out | (Math.round(x + (y - x) * t) << sh);
  }, 0);
/** A colour's lightness, 0 to 1 (Rec. 709 weights). */
const lightness = (c: number) =>
  (0.2126 * ((c >> 16) & 255) +
    0.7152 * ((c >> 8) & 255) +
    0.0722 * (c & 255)) /
  255;
const ease = (k: number) => 1 - (1 - k) * (1 - k);
const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
/** 0 → 1 over [a, b] of a moment's progress. */
const span = (k: number, a: number, b: number) => clamp01((k - a) / (b - a));
/** 0 → 1 → 0 over [a, b]. */
const bump = (k: number, a: number, b: number) =>
  Math.sin(span(k, a, b) * Math.PI);

/** A ground ring, skipped once it has faded out (no draw calls for nothing). */
const fadingRing = (
  ctx: FxContext,
  width: number,
  color: number,
  alpha: number,
  lineWidth: number,
) => {
  if (alpha > 0.01) groundRing(ctx, width, color, alpha, lineWidth);
};
/** A ground ellipse's point at angle a, r wide (screen pixels). */
const onGround = (ctx: FxContext, a: number, r: number) => ({
  x: ctx.x + Math.cos(a) * r,
  y: fxGroundY(ctx) + Math.sin(a) * r * groundFlat(ctx),
  front: Math.sin(a) > 0,
});

/**
 * Porcelain shards, each a white piece with a gold edge and a lit crack,
 * all drawn together so each style is set once (fewer calls on a phone).
 * Each shard: [x, y, angle].
 */
function shards(
  g: Phaser.GameObjects.Graphics,
  list: [number, number, number][],
  s: number,
  color: number,
  alpha: number,
) {
  const pieces = list.map(([x, y, a]) => {
    const p = (r: number, t: number) => ({
      x: x + Math.cos(a + t) * r * s,
      y: y + Math.sin(a + t) * r * s,
    });
    return { x, y, pts: [p(1.6, 0), p(1.1, 1.9), p(1.3, 3.3), p(0.9, 4.6)] };
  });
  g.fillStyle(color, 0.3 * alpha);
  for (const q of pieces) g.fillCircle(q.x, q.y, 2.2 * s);
  g.fillStyle(WHITE, alpha);
  for (const q of pieces) g.fillPoints(q.pts, true);
  g.lineStyle(0.7 * s, GILT, alpha);
  for (const q of pieces) g.strokePoints(q.pts, true);
  g.lineStyle(0.6 * s, color, alpha);
  for (const q of pieces) g.lineBetween(q.pts[0].x, q.pts[0].y, q.x, q.y);
}

type Pt = { x: number; y: number };
/** Which way the fighter faces, for what of the halo is nearer the camera. */
export type HaloView = "front" | "back" | "left" | "right";
/**
 * Whether the part of the halo at angle `ang` round it (0 across to the
 * right on screen, π/2 down) is nearer the camera than the fighter: none of
 * it from the front, all of it from behind, and in profile the half on the
 * side of the back turned toward the camera.
 */
export function haloNear(view: HaloView, ang: number): boolean {
  if (view === "front") return false;
  if (view === "back") return true;
  // In profile the ring is edge-on: its across axis points toward the
  // camera on one side of the back and away on the other.
  const across = Math.cos(ang);
  return view === "right" ? across < 0 : across > 0;
}

/**
 * The halo behind the back at 80% of its first size (owner, 15 Dec: "t
 * chọn 80%", from the options in docs/goldmend/halo-options/
 * lobby-options-6.webp): it frames the head, its fleurons clear of it.
 */
export const HALO_SCALE = 0.8;

/**
 * How the halo's outer band is drawn. PROPOSAL (owner, 15 Dec: "nếu vòng
 * hào quang bên ngoài cùng làm kiểu sáng neon thì sao (ko có viền vàng
 * đậm)"): "gold" is the gilded band as approved; "neon" a tube of the
 * element's light, no dark-gold edge, its fleurons gold; "neon-soft" the
 * same with the fleurons and inner band edged in soft gold. Review only:
 * the views script sets `__haloStyle`; once the owner picks, the choice
 * becomes the drawing and this switch goes. "neon-all" (owner: "làm sáng
 * hết luôn các thành phần của hào quang"): every part a neon tube, the
 * fleurons and diamonds drawn as glowing outlines, no gold edge anywhere.
 */
export type HaloStyle =
  | "gold"
  | "neon"
  | "neon-soft"
  | "neon-all"
  | "neon-alt-a"
  | "neon-alt-b"
  | "neon-alt-c"
  | "neon-alt-d1"
  | "neon-alt-d2"
  | "gold-metal";
/** A halo part, for choosing its neon's colour (gold or the element's). */
type HaloPart = "outer" | "fleuron" | "inner" | "diamond" | "core";
/**
 * Where neon-all's tubes go gold instead of the element's colour (owner,
 * 15 Dec: "neon toàn bộ, xem kẽ vàng và màu hệ tướng thì sẽ ra sao"): by
 * ring (A: the inner band and its diamonds gold), by piece round the ring
 * (B: every other fleuron and diamond gold), or a mix (C: the outer band
 * gold, every other fleuron gold). D (owner: "vòng ngoài to và vòng ở bên
 * trong cùng màu vàng, vòng ở giữa màu hệ tướng"): the outer band and the
 * innermost ring (`core`, the spokes' hub) gold, the middle band the
 * element's; D1 its fleurons and diamonds the element's, D2 gold. `i` is the
 * piece's place round the ring. "gold-metal" (E; owner: "giữ kiểu cũ
 * nhưng vẽ thêm chi tiết cho 2 viền ở ngoài ... cho giống kim loại hơn"):
 * the gold halo, its outer and middle bands forged: a bevel lit above and
 * shaded below, panels with raised bars and engraved scrolls, a twisted
 * rope, a milgrain row and a glint; no gems.
 */
const GOLD_NEON: Partial<
  Record<HaloStyle, (part: HaloPart, i: number) => boolean>
> = {
  "neon-alt-a": (part) => part === "inner" || part === "diamond",
  "neon-alt-b": (part, i) =>
    (part === "fleuron" || part === "diamond") && i % 2 === 1,
  "neon-alt-d1": (part) => part === "outer" || part === "core",
  "neon-alt-d2": (part) => part !== "inner",
  "neon-alt-c": (part, i) =>
    part === "outer" || (part === "fleuron" && i % 2 === 1),
};
const haloStyle = (): HaloStyle =>
  (globalThis as { __haloStyle?: HaloStyle }).__haloStyle ?? "gold";

/**
 * The halo behind the back (Stage III; the owner's "vầng hào quang xoay sau
 * lưng"): a gilded band with six filigree fleurons and their element gems
 * turning round the outside, a clean inner band with small gold diamonds
 * turning the other way, and the element's light in its inner ring and
 * spokes. `scale` and `spin` let the entrance bloom it and the victory spin
 * it up.
 *
 * It lies in the plane of the back, so every part of it is drawn where it
 * really is (owner, 14 Dec: from behind, loops of the ring were missing):
 * from the front the whole ring behind the fighter (`under`); from behind
 * the whole ring, every band and loop, in front of the fighter (`g`), the
 * nearest thing to the camera, over the body, the head, the wings and the
 * back; in profile an edge-on ellipse, its near half in front and its far
 * half behind (`haloNear`). Only the soft light behind it stays behind the
 * fighter in every view, so it never tints a face.
 */
/**
 * The halo's centre: behind the head at rest (headRestY, not the frame's
 * moving head: owner, 15 Dec, it sat a head lower on their screen), and
 * never so low that its lowest point (the fleurons' tips, 16 out) reaches
 * the floor (it seemed to pass through the ground).
 */
function haloCentre(ctx: FxContext, scale = 1) {
  const sc = ctx.sc * HALO_SCALE;
  const r = 40 * sc * scale;
  return {
    x: ctx.headX - Math.cos(ctx.angle) * 26 * ctx.sc,
    y: Math.min(
      (ctx.headRestY ?? ctx.headY) + 18 * ctx.sc,
      ctx.y - (r + 16 * sc) - 2 * ctx.sc,
    ),
  };
}

function backHalo(
  ctx: FxContext,
  color: number,
  hot: number,
  alpha: number,
  scale = 1,
  spin = 1,
) {
  const { now } = ctx;
  if (alpha <= 0.01) return;
  // Every size in it follows HALO_SCALE: one scale for the whole.
  const sc = ctx.sc * HALO_SCALE;
  // Facing: x across the screen, y toward the camera (as runeSeal).
  const fx = Math.cos(ctx.angle),
    fy = Math.sin(ctx.angle);
  const kx = Math.max(0.3, Math.abs(fy));
  const view: HaloView =
    fy > 0.2 ? "front" : fy < -0.2 ? "back" : fx >= 0 ? "right" : "left";
  const r = 40 * sc * scale;
  const { x: cx, y: cy } = haloCentre(ctx, scale);
  const t = (now / 1000) * spin;
  const a = alpha;
  /** A point at radius `rad`, `off` across it, on a ray at angle `ang`. */
  const at = (ang: number, rad: number, off = 0): Pt => {
    const c = Math.cos(ang),
      s = Math.sin(ang);
    return { x: cx + (c * rad - s * off) * kx, y: cy + s * rad + c * off };
  };
  /** The layer the part at angle `ang` round the ring goes on. */
  const layerAt = (ang: number) => (haloNear(view, ang) ? ctx.g : ctx.under);
  /** A ring of radius `rad` stroked in runs, each on its layer. */
  const strokeRing = (rad: number, width: number, c: number, al: number) => {
    const steps = 48;
    let layer = layerAt(0),
      pts: Pt[] = [at(0, rad)];
    const flush = () => layer.lineStyle(width, c, al).strokePoints(pts, false);
    for (let i = 1; i <= steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const p = at(ang, rad);
      const next = layerAt(ang);
      if (next !== layer) {
        flush();
        layer = next;
        pts = [pts[pts.length - 1]];
      }
      pts.push(p);
    }
    flush();
  };
  /** A filigree petal: a kite pointing outward from the band, `k` its size. */
  const lobe = (ang: number, k = 1) => [
    at(ang, r - 3 * sc * k),
    at(ang, r + 4.5 * sc * k, 5.2 * sc * k),
    at(ang, r + 14 * sc * k),
    at(ang, r + 4.5 * sc * k, -5.2 * sc * k),
  ];
  /** A fleuron: the tall petal and a small one leaning out on each side. */
  const fleuron = (ang: number) => [
    lobe(ang - 0.2, 0.55),
    lobe(ang + 0.2, 0.55),
    lobe(ang),
  ];
  const gem = (ang: number, rad: number, size: number) => [
    at(ang, rad - size),
    at(ang, rad, size * 0.7),
    at(ang, rad + size),
    at(ang, rad, -size * 0.7),
  ];
  const angles = Array.from(
    { length: 6 },
    (_, i) => t * 0.25 + (i / 6) * Math.PI * 2,
  );
  // A soft light behind it, in the element's colour.
  ctx.under
    .fillStyle(color, 0.16 * a)
    .fillEllipse(cx, cy, r * 2.3 * kx, r * 2.3);
  const style = haloStyle();
  // The fleurons' and inner band's edge: dark gold, or soft gold (neon-soft).
  const edge = style === "neon-soft" ? GILT : GILT_DARK;
  const all = style === "neon-all" || style in GOLD_NEON;
  const metal = style === "gold-metal";
  const PALE_GOLD = mixHex(GILT, WHITE, 0.55);
  /** Part of a ring, from angle a0 to a1, on the layer its middle is on. */
  const strokeArc = (
    rad: number,
    a0: number,
    a1: number,
    width: number,
    c: number,
    al: number,
  ) => {
    const pts = Array.from({ length: 9 }, (_, i) =>
      at(a0 + ((a1 - a0) * i) / 8, rad),
    );
    layerAt((a0 + a1) / 2)
      .lineStyle(width, c, al)
      .strokePoints(pts, false);
  };
  /** A line from (ang0, rad0) to (ang1, rad1) on the ring, on its layer. */
  const tick = (
    ang0: number,
    rad0: number,
    ang1: number,
    rad1: number,
    width: number,
    c: number,
    al: number,
  ) => {
    const p0 = at(ang0, rad0),
      p1 = at(ang1, rad1);
    layerAt((ang0 + ang1) / 2)
      .lineStyle(width, c, al)
      .lineBetween(p0.x, p0.y, p1.x, p1.y);
  };
  /**
   * Forged detail on a gold band of width `w` turning with `rot` (E; owner,
   * 15 Dec: "vẽ chi tiết thêm ... hiện tại nhìn quá đơn giản", no gems):
   * a bevel lit above and shaded below; the band cut into `panels` by
   * raised bars, an engraved wave scroll in each; a twisted rope along its
   * inner edge; a milgrain row of fine beads along its outer edge; a glint
   * with a spark at the upper left.
   */
  const forge = (rad: number, w: number, panels: number, rot: number) => {
    strokeArc(
      rad - w * 0.15,
      Math.PI,
      Math.PI * 2,
      w * 0.45,
      PALE_GOLD,
      0.45 * a,
    );
    strokeArc(rad + w * 0.1, 0, Math.PI, w * 0.5, GILT_DARK, 0.4 * a);
    const step = (Math.PI * 2) / panels;
    for (let i = 0; i < panels; i++) {
      const bar = rot + i * step;
      // A raised bar: its shadow, then its lit edge.
      tick(
        bar,
        rad - w * 0.5,
        bar,
        rad + w * 0.5,
        0.8 * sc,
        GILT_DARK,
        0.9 * a,
      );
      tick(
        bar + 0.012,
        rad - w * 0.45,
        bar + 0.012,
        rad + w * 0.45,
        0.4 * sc,
        PALE_GOLD,
        a,
      );
      // The engraved scroll: a wave across the panel, its cut and its light.
      const mid = bar + step / 2,
        span = step * 0.36;
      const wave = (dr: number) =>
        Array.from({ length: 13 }, (_, j) => {
          const u = j / 6 - 1;
          return at(mid + u * span, rad + dr + Math.sin(u * Math.PI) * w * 0.2);
        });
      const layer = layerAt(mid);
      layer
        .lineStyle(0.45 * sc, GILT_DARK, 0.8 * a)
        .strokePoints(wave(0), false);
      layer
        .lineStyle(0.3 * sc, PALE_GOLD, 0.7 * a)
        .strokePoints(wave(-0.35 * sc), false);
      // Curls at the wave's two ends.
      for (const end of [-1, 1]) {
        const c = at(mid + end * span, rad - end * w * 0.02);
        layer
          .lineStyle(0.4 * sc, GILT_DARK, 0.8 * a)
          .strokeCircle(c.x, c.y, w * 0.13);
      }
    }
    // The rope: short slanted cuts along the inner edge.
    const cuts = Math.round((Math.PI * 2 * rad) / (1.6 * sc));
    for (let i = 0; i < cuts; i++) {
      const ang = rot + (i / cuts) * Math.PI * 2,
        d = (0.9 * sc) / rad;
      tick(
        ang,
        rad - w * 0.48,
        ang + d,
        rad - w * 0.26,
        0.4 * sc,
        GILT_DARK,
        0.75 * a,
      );
    }
    // Milgrain along the outer edge.
    const bead = 0.4 * sc,
      n = Math.round((Math.PI * 2 * rad) / (bead * 5));
    for (let i = 0; i < n; i++) {
      const ang = rot + (i / n) * Math.PI * 2;
      const p = at(ang, rad + w * 0.38);
      layerAt(ang).fillStyle(PALE_GOLD, a).fillCircle(p.x, p.y, bead);
    }
    // The glint and its spark, fixed to the light (upper left).
    const g0 = Math.PI * 1.12,
      g1 = Math.PI * 1.3;
    strokeArc(rad - w * 0.1, g0, g1, w * 0.3, WHITE, 0.9 * a);
    const spark = at((g0 + g1) / 2, rad - w * 0.1),
      k = w * 0.9;
    layerAt((g0 + g1) / 2)
      .lineStyle(0.5 * sc, WHITE, a)
      .lineBetween(spark.x - k, spark.y, spark.x + k, spark.y)
      .lineBetween(spark.x, spark.y - k, spark.x, spark.y + k);
  };

  // A neon tube's outer glow: the element's light, deepened a step where it
  // is pale (light, electric, aura), so it never washes out on a light wall.
  const glow =
    all && lightness(color) > 0.75 ? mixHex(color, INK, 0.35) : color;
  /** A neon's colours: its glow, its light and its hot core. */
  type Neon = { glow: number; body: number; core: number };
  const elementNeon: Neon = { glow, body: color, core: hot };
  // Gold neon: the gilt, a deeper amber glow so it reads as gold on a cream
  // wall, a pale gold core.
  const goldNeon: Neon = {
    glow: AMBER,
    body: GILT,
    core: mixHex(GILT, WHITE, 0.6),
  };
  const neonOf = (part: HaloPart, i = 0) =>
    GOLD_NEON[style]?.(part, i) ? goldNeon : elementNeon;
  /** Strokes of a neon tube `w` wide: faint widening glow, the light, a white-hot core. */
  const tube = (
    stroke: (width: number, c: number, al: number) => void,
    w: number,
    al = 1,
    n: Neon = elementNeon,
  ) => {
    stroke(w * 4, n.glow, 0.08 * a * al);
    stroke(w * 2.7, n.glow, 0.14 * a * al);
    stroke(w * 1.7, n.glow, 0.32 * a * al);
    stroke(w, n.body, 0.95 * a * al);
    stroke(w * 0.45, n.core, a * al);
    stroke(w * 0.2, WHITE, 0.9 * a * al);
  };
  const neonRing = (rad: number, w: number, al = 1, n?: Neon) =>
    tube((width, c, k) => strokeRing(rad, width, c, k), w, al, n);
  const neonShape = (
    layer: Phaser.GameObjects.Graphics,
    pts: Pt[],
    w: number,
    n?: Neon,
  ) =>
    tube(
      (width, c, k) => layer.lineStyle(width, c, k).strokePoints(pts, true),
      w,
      1,
      n,
    );
  if (all) neonRing(r, 3 * sc, 1, neonOf("outer"));
  else if (style === "gold" || metal) {
    // The outer gilded band: a dark bevel, the gold, a bright edge.
    strokeRing(r, 5.6 * sc, GILT_DARK, a);
    strokeRing(r, 3.6 * sc, GILT, a);
    strokeRing(r - 1.2 * sc, 1.1 * sc, WHITE, 0.9 * a);
    if (metal) forge(r, 3.6 * sc, 12, t * 0.25);
  } else {
    // A neon tube: soft light fading out in widening strokes (no filter, no
    // extra pass: the rig's Graphics), the element's light, a white-hot core.
    neonRing(r, 3 * sc);
  }
  // Goldwork: six large fleurons round the outside, turning slowly, each a
  // tall petal between two small ones, with a bright spine and an element
  // gem cut as a diamond at its root (lead's review, 12 Dec: round beads
  // read as bubbles).
  for (const [i, ang] of angles.entries()) {
    const layer = layerAt(ang);
    if (all) {
      // Neon fleurons: each petal a glowing outline, the gem lit.
      for (const k of fleuron(ang))
        neonShape(layer, k, 1.1 * sc, neonOf("fleuron", i));
      layer.fillStyle(color, a).fillPoints(gem(ang, r, 3 * sc), true);
      layer.fillStyle(hot, a).fillPoints(gem(ang, r, 1.4 * sc), true);
      continue;
    }
    layer.fillStyle(GILT, a);
    for (const k of fleuron(ang)) layer.fillPoints(k, true);
    layer.lineStyle(1.3 * sc, edge, a).strokePoints(lobe(ang), true);
    const p0 = at(ang, r + 1.5 * sc),
      p1 = at(ang, r + 11 * sc);
    layer
      .lineStyle(0.9 * sc, WHITE, 0.85 * a)
      .lineBetween(p0.x, p0.y, p1.x, p1.y);
    layer.fillStyle(color, 0.95 * a).fillPoints(gem(ang, r, 3 * sc), true);
  }
  // A clean inner band, six small gold diamonds on it turning the other way.
  const rm = r * 0.76;
  if (all) neonRing(rm, 1.8 * sc, 0.9, neonOf("inner"));
  else {
    strokeRing(rm, 2.6 * sc, edge, 0.9 * a);
    strokeRing(rm, 1.4 * sc, GILT, 0.95 * a);
    if (metal) forge(rm, 1.8 * sc, 6, -t * 0.4);
  }
  for (let i = 0; i < 6; i++) {
    const ang = -t * 0.4 + ((i + 0.5) / 6) * Math.PI * 2;
    const layer = layerAt(ang);
    const n = neonOf("diamond", i);
    layer
      .fillStyle(all ? n.body : GILT, a)
      .fillPoints(gem(ang, rm, 2.4 * sc), true);
    if (all)
      layer.fillStyle(n.core, a).fillPoints(gem(ang, rm, 1.1 * sc), true);
  }
  // The inner ring of the element's light, and its spokes, turning faster.
  const ri = r * 0.5;
  if (GOLD_NEON[style]?.("core", 0)) neonRing(ri, 1.8 * sc, 1, goldNeon);
  else {
    if (all) strokeRing(ri, 7 * sc, glow, 0.12 * a);
    strokeRing(ri, 3 * sc, color, 0.55 * a);
    strokeRing(ri, 1.1 * sc, hot, 0.95 * a);
  }
  for (let i = 0; i < 8; i++) {
    const ang = t * 0.7 + (i / 8) * Math.PI * 2;
    const p0 = at(ang, ri),
      p1 = at(ang, rm - 3 * sc);
    const layer = layerAt(ang);
    if (all)
      layer
        .lineStyle(5.5 * sc, glow, 0.12 * a)
        .lineBetween(p0.x, p0.y, p1.x, p1.y);
    layer
      .lineStyle(2.4 * sc, color, 0.5 * a)
      .lineBetween(p0.x, p0.y, p1.x, p1.y);
    layer.lineStyle(0.9 * sc, hot, 0.9 * a).lineBetween(p0.x, p0.y, p1.x, p1.y);
  }
}

function idle(ctx: FxContext, color: number, hot: number, stage: number) {
  const { x, y, sc, now } = ctx;
  // Motes of light rise off the cracks (budgeted).
  if (ctx.ambient && ctx.chance(stage >= 3 ? 6 : 4, ctx.dt))
    ctx.emit({
      x: x + (Math.random() - 0.5) * 30 * sc,
      y: y - (4 + Math.random() * 26) * sc,
      vx: (Math.random() - 0.5) * 8,
      vy: -18 - Math.random() * 12,
      life: 1.1,
      size: (1.2 + Math.random() * 0.8) * sc,
      color: Math.random() < 0.7 ? color : hot,
      shape: "dot",
      glow: true,
      fadeIn: 0.25,
      grow: 0.4,
    });
  if (stage >= 2) {
    // A ring of gold on the floor, the element's light in its studs.
    const w = 56 * sc;
    const k = 0.5 + Math.sin(now / 700) * 0.5;
    groundRing(ctx, w, GILT, 0.6 + k * 0.2, 2 * sc);
    groundRing(ctx, w * 0.82, color, 0.3 + k * 0.2, 1.2 * sc);
    for (let i = 0; i < 8; i++) {
      const p = onGround(ctx, now / 3200 + (i / 8) * Math.PI * 2, w * 0.455);
      (p.front ? ctx.g : ctx.under)
        .fillStyle(i % 2 ? color : hot, 0.7 + k * 0.3)
        .fillCircle(p.x, p.y, 1.7 * sc);
    }
  }
}

function entrance(
  ctx: FxContext,
  k: number,
  color: number,
  hot: number,
  stage: number,
) {
  const { x, y, sc, under } = ctx;
  // 0–0.55: eight porcelain shards fly in and fit onto the body (behind it).
  const fly = span(k, 0, 0.55);
  if (fly < 1)
    shards(
      under,
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        const r = (1 - ease(fly)) * 70 * sc + 10 * sc;
        return [
          x + Math.cos(a) * r,
          y - 16 * sc + Math.sin(a) * r * 0.8,
          a + fly * 5,
        ];
      }),
      5 * sc,
      color,
      0.5 + 0.5 * fly,
    );
  // 0.5–0.8: the seams flash, and one shock ring runs across the floor.
  const flash = bump(k, 0.5, 0.8);
  if (flash > 0) {
    under
      .fillStyle(color, 0.4 * flash)
      .fillEllipse(x, y - 14 * sc, 76 * sc, 82 * sc);
    under
      .fillStyle(hot, 0.35 * flash)
      .fillEllipse(x, y - 14 * sc, 42 * sc, 48 * sc);
  }
  if (k >= 0.5 && k - (ctx.dt * 1000) / ENTRANCE_MS < 0.5)
    ctx.emit({
      x,
      y: fxGroundY(ctx),
      vx: 0,
      vy: 0,
      life: 0.6,
      size: 14 * sc,
      color,
      shape: "shock",
    });
  // 0.6–1: the halo blooms behind the back (Stage III keeps it after).
  const bloom = span(k, 0.6, 0.9);
  if (bloom > 0)
    backHalo(
      ctx,
      color,
      hot,
      stage >= 3 ? 1 : 1 - span(k, 0.9, 1),
      0.5 + 0.5 * ease(bloom),
      3 - 2 * bloom,
    );
  if (ctx.ambient && k > 0.5 && k < 0.6 && ctx.chance(50, ctx.dt))
    ctx.emit({
      x: x + (Math.random() - 0.5) * 40 * sc,
      y: y - 16 * sc,
      vx: (Math.random() - 0.5) * 120,
      vy: -60 - Math.random() * 80,
      life: 0.7,
      size: 2 * sc,
      color: hot,
      shape: "star",
      drag: 2,
      behind: true,
    });
}

function victory(ctx: FxContext, k: number, color: number, hot: number) {
  const { x, y, sc, under } = ctx;
  // The halo behind the back flares: bigger, spinning up, with rays.
  const flare = bump(k, 0.05, 0.85);
  const { x: cx, y: cy } = haloCentre(ctx, 1 + 0.18 * flare);
  if (flare > 0) {
    // A column of light behind the fighter.
    under
      .fillStyle(color, 0.22 * flare)
      .fillRect(x - 16 * sc, cy - 90 * sc, 32 * sc, 90 * sc + (y - cy));
    under
      .fillStyle(hot, 0.2 * flare)
      .fillRect(x - 6 * sc, cy - 90 * sc, 12 * sc, 90 * sc + (y - cy));
    const rays = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 + k * 2;
      // Round the ring, at its size (HALO_SCALE).
      const r0 = 46 * sc * HALO_SCALE,
        r1 = (r0 + (18 + (i % 2) * 14) * sc * HALO_SCALE) * (0.7 + 0.3 * flare);
      return [
        cx + Math.cos(a) * r0,
        cy + Math.sin(a) * r0,
        cx + Math.cos(a) * r1,
        cy + Math.sin(a) * r1,
      ];
    });
    under.lineStyle(3.4 * sc, color, 0.55 * flare);
    for (const [x0, y0, x1, y1] of rays) under.lineBetween(x0, y0, x1, y1);
    under.lineStyle(1.2 * sc, hot, 0.95 * flare);
    for (const [x0, y0, x1, y1] of rays) under.lineBetween(x0, y0, x1, y1);
  }
  backHalo(ctx, color, hot, flare > 0 ? 1 : 0, 1 + 0.18 * flare, 1 + 5 * flare);
  // Gold flakes fall behind the fighter (budgeted).
  if (ctx.ambient && k > 0.25 && k < 0.85 && ctx.chance(26, ctx.dt))
    ctx.emit({
      x: x + (Math.random() - 0.5) * 70 * sc,
      y: y - 76 * sc,
      vx: (Math.random() - 0.5) * 10,
      vy: 30 + Math.random() * 20,
      life: 1.2,
      size: 2.2 * sc,
      color: Math.random() < 0.6 ? GILT : hot,
      shape: "confetti",
      spin: 6,
      sway: 4,
      behind: true,
      fadeIn: 0.15,
    });
}

/** A thick jagged bolt from the sky to (x, y1). */
function bolt(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y0: number,
  y1: number,
  sc: number,
  color: number,
  hot: number,
  alpha: number,
  seed: number,
) {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= 6; i++)
    pts.push({
      x: x + (i && i < 6 ? Math.sin(seed * 13 + i * 2.7) * 8 * sc : 0),
      y: y0 + ((y1 - y0) * i) / 6,
    });
  g.lineStyle(9 * sc, color, 0.35 * alpha).strokePoints(pts);
  g.lineStyle(4 * sc, color, alpha).strokePoints(pts);
  g.lineStyle(1.8 * sc, hot, alpha).strokePoints(pts);
}

/** A porcelain monolith rising out of the floor at (x, y), h tall when risen. */
function monolith(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  sc: number,
  color: number,
) {
  const outline = [
    { x: x - w, y },
    { x: x - w * 0.7, y: y - h },
    { x, y: y - h - w * 0.6 },
    { x: x + w * 0.7, y: y - h },
    { x: x + w, y },
  ];
  g.fillStyle(WHITE, 1).fillPoints(outline, true);
  g.fillStyle(SHADE, 1).fillPoints(
    [
      { x, y },
      { x: x + w, y },
      { x: x + w * 0.7, y: y - h },
      { x, y: y - h - w * 0.6 },
    ],
    true,
  );
  g.lineStyle(1.4 * sc, INK, 1).strokePoints(outline, true);
  g.lineStyle(4 * sc, color, 0.7).lineBetween(
    x - w * 0.2,
    y - h * 0.1,
    x + w * 0.15,
    y - h * 0.8,
  );
  g.lineStyle(1.4 * sc, GILT, 1).lineBetween(
    x - w * 0.2,
    y - h * 0.1,
    x + w * 0.15,
    y - h * 0.8,
  );
}

/** The element's strike: the three of the first pass, bold. */
function ultimate(
  ctx: FxContext,
  k: number,
  kind: StrikeKind,
  color: number,
  hot: number,
) {
  const { x, sc } = ctx;
  const feet = fxGroundY(ctx);
  const flat = groundFlat(ctx);
  // Every strike: a flash of the element on the floor (its peak about a
  // third in) and a thick ring widening off it.
  const peak = bump(k, 0.1, 0.55);
  if (peak > 0) {
    ctx.under
      .fillStyle(color, 0.35 * peak)
      .fillEllipse(x, feet, 120 * sc, 120 * sc * flat);
    ctx.under
      .fillStyle(hot, 0.3 * peak)
      .fillEllipse(x, feet, 60 * sc, 60 * sc * flat);
  }
  const ring = ease(span(k, 0.05, 0.6));
  fadingRing(
    ctx,
    (30 + ring * 100) * sc,
    color,
    0.95 * (1 - span(k, 0.35, 1)),
    5 * sc,
  );
  const R = 48 * sc;
  switch (kind) {
    case "bolts": {
      // Two waves of three thick bolts round the fighter: the peak frame has
      // the first wave's three standing.
      for (let i = 0; i < 6; i++) {
        const start = i < 3 ? 0.12 : 0.34;
        const t = span(k, start, start + 0.26);
        if (t <= 0 || t >= 1) continue;
        const p = onGround(ctx, (i / 6) * Math.PI * 2 + 0.4, R);
        const layer = p.front ? ctx.g : ctx.under;
        bolt(layer, p.x, p.y - 130 * sc, p.y, sc, color, hot, 1 - t * t, i);
        layer
          .fillStyle(color, 0.5 * (1 - t))
          .fillEllipse(p.x, p.y, 26 * sc, 26 * sc * flat);
        layer
          .fillStyle(hot, 0.7 * (1 - t))
          .fillEllipse(p.x, p.y, 10 * sc, 10 * sc * flat);
        if (ctx.ambient && t < 0.2 && ctx.chance(40, ctx.dt))
          ctx.emit({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 100,
            vy: -90 - Math.random() * 60,
            life: 0.45,
            size: 2 * sc,
            color: hot,
            shape: "spark",
          });
      }
      break;
    }
    case "stones": {
      // Six porcelain monoliths burst up in a ring, cracked with light, and
      // sink; thick gold cracks run out across the floor.
      const rise = ease(span(k, 0.05, 0.3)) * (1 - span(k, 0.75, 1));
      for (let i = 0; i < 6; i++) {
        const p = onGround(ctx, (i / 6) * Math.PI * 2 + 0.5, R * 1.05);
        if (rise > 0.02)
          monolith(
            p.front ? ctx.g : ctx.under,
            p.x,
            p.y,
            9 * sc,
            (30 + (i % 2) * 12) * sc * rise,
            sc,
            color,
          );
      }
      const run = span(k, 0.05, 0.4);
      const fade = 1 - span(k, 0.6, 1);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const a0 = onGround(ctx, a, 10 * sc),
          a1 = onGround(ctx, a, (10 + run * 62) * sc);
        ctx.under
          .lineStyle(5 * sc, color, 0.6 * fade)
          .lineBetween(a0.x, a0.y, a1.x, a1.y);
        ctx.under
          .lineStyle(2 * sc, GILT, 0.95 * fade)
          .lineBetween(a0.x, a0.y, a1.x, a1.y);
      }
      if (ctx.ambient && k < 0.2 && ctx.chance(50, ctx.dt))
        ctx.emit({
          x: x + (Math.random() - 0.5) * 90 * sc,
          y: feet,
          vx: (Math.random() - 0.5) * 80,
          vy: -140 - Math.random() * 60,
          life: 0.6,
          size: 2.6 * sc,
          color: WHITE,
          shape: "pebble",
        });
      break;
    }
    case "crescent": {
      // A crescent blade of light sweeps once round the floor, leaving a
      // ring of night light; an eclipse with a gold corona flares behind.
      const sweep = ease(span(k, 0.05, 0.6));
      const a = -Math.PI / 2 + sweep * Math.PI * 2;
      const fade = 1 - span(k, 0.6, 1);
      for (let j = 0; j < 7; j++) {
        const aj = a - j * 0.16;
        if (aj < -Math.PI / 2) break;
        const p = onGround(ctx, aj, R),
          q = onGround(ctx, aj, R * 0.7);
        const layer = p.front ? ctx.g : ctx.under;
        layer
          .lineStyle((9 - j) * sc, j ? color : hot, (1 - j / 7) * fade)
          .lineBetween(q.x, q.y, p.x, p.y);
      }
      fadingRing(ctx, R * 2, color, 0.8 * bump(k, 0.05, 1), 4 * sc);
      const e = bump(k, 0.1, 0.9);
      if (e > 0) {
        const cy = ctx.y - 38 * sc;
        ctx.under.lineStyle(2.6 * sc, GILT, 0.7 * e);
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2;
          const r1 = (44 + (i % 2) * 8) * sc;
          ctx.under.lineBetween(
            x + Math.cos(ang) * 34 * sc,
            cy + Math.sin(ang) * 34 * sc,
            x + Math.cos(ang) * r1,
            cy + Math.sin(ang) * r1,
          );
        }
        ctx.under.fillStyle(color, 0.55 * e).fillCircle(x, cy, 33 * sc);
        ctx.under
          .fillStyle(0x140c2a, 0.92 * e)
          .fillCircle(x + 7 * sc, cy - 3 * sc, 29 * sc);
        ctx.under.lineStyle(2.4 * sc, hot, e).strokeCircle(x, cy, 33 * sc);
      }
      break;
    }
    default:
      break;
  }
}

/** Draw a Goldmend's effects for one frame. */
export function drawGoldmendFx(ctx: FxContext, id: CharacterId, stage: number) {
  const look = GOLDMEND_LOOK[id];
  if (!look) return;
  const { light, hot: hotHex } = ELEMENT_LIGHT[look.element];
  const color = hex(light),
    hot = hex(hotHex);
  let m = MOMENTS.get(ctx.g);
  if (!m) MOMENTS.set(ctx.g, (m = {}));
  if (ctx.greeting) m.entrance = ctx.now;
  if (ctx.celebrating) m.victory = ctx.now;
  if (ctx.ultimate && stage >= 3) m.ultimate = ctx.now;
  if (ctx.defeated) return;
  const progress = (start: number | undefined, ms: number) =>
    start === undefined ? -1 : (ctx.now - start) / ms;
  const playing = (k: number) => k >= 0 && k <= 1;
  const e = progress(m.entrance, ENTRANCE_MS),
    v = progress(m.victory, VICTORY_MS),
    u = progress(m.ultimate, ULTIMATE_MS);
  if (!playing(e)) m.entrance = undefined;
  if (!playing(v)) m.victory = undefined;
  if (!playing(u)) m.ultimate = undefined;
  idle(ctx, color, hot, stage);
  // The halo behind the back: always at Stage III, unless a moment is
  // drawing it its own way this frame.
  if (stage >= 3 && !playing(e) && !playing(v)) backHalo(ctx, color, hot, 1);
  if (playing(e)) entrance(ctx, e, color, hot, stage);
  if (playing(v)) victory(ctx, v, color, hot);
  if (playing(u)) ultimate(ctx, u, STRIKE_OF[look.element], color, hot);
}
