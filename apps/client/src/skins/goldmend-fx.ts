import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { BLADE_LENGTH, crescentBlade } from "./crescent-blade";
import { fxGroundY, groundFlat, groundRing, quietRing } from "./fx-ground";
import {
  GLAZE,
  GOLDMEND_LOOK,
  STRIKE_OF,
  type StrikeKind,
} from "./goldmend-look";
import { ringSize, type RingSink } from "./ring-bake";
import { sealAcross, SEAL_BELOW_HEAD_TOP } from "./seal-place";
import type { FxContext } from "./skin-fx";
import { mix, span } from "./fx-timing";
import { goldScene, goldTone } from "./mythic-moments";
import type { GoldTone } from "./mythic-moments/porcelain";
import { playScene } from "./mythic-moments/scene";
import { wearerKey } from "./fx-wearer";

/**
 * The Goldmend Mythicals' effects (proposal, draft 4), drawn like the Void
 * Knights' (skin-fx.ts): on the rig's two Graphics layers (`g` in front,
 * `under` behind the fighter), never over the face, particles only within
 * the ambient budget (`ctx.ambient`: one or two fighters, only you on Low). The
 * core of every moment draws on every level, the particles only where the
 * budget allows (the skills' `fx.essential` / `fx.lavish` split, in the
 * rig's terms). One bold idea a moment (the lead's review, 12 Dec): thick,
 * bright shapes, a strong mark on the floor and a clear peak frame.
 *
 *  - The halo behind the back (Stage III, the owner's "vầng hào quang xoay
 *    sau lưng như bộ kia nhưng kiểu sang chảnh hơn"): where the Void
 *    Knights' rune seal turns (rune-seal.ts: the same place and
 *    plane), a gilded halo of three rings turning at their own speeds, a
 *    filigree of gold lobes, porcelain beads and the element's light in its
 *    spokes. It lies in the plane of the back, so it turns with the
 *    fighter: whole and behind them from the front, an edge-on ellipse in
 *    profile (near half in front, far half behind), and whole, every band
 *    and loop, in front of the fighter when they face away (`backHalo`).
 *  - At rest: motes of the element's light rise off the cracks (Stage I
 *    and up), a gold ring turns on the floor (Stage II and up).
 *  - Entrance (every stage): the pieces of a moon jar close round the
 *    fighter, gold mends them and it breaks open (mythic-moments/
 *    moon-jar.ts); the halo blooms behind the back (staying there at Stage
 *    III).
 *  - Victory (every stage): a great plate comes together behind the fighter
 *    and gold mends it (mythic-moments/mended-plate.ts); the halo flares in
 *    front of it, spinning up. The fighter stays solid.
 *  - Ultimate (Stage III): a flash of the element on the floor and its
 *    strike: Electric six thick bolts in two waves, Earth porcelain
 *    monoliths rising in a ring, Shadow a crescent blade sweeping round
 *    under an eclipse.
 */
const ULTIMATE_MS = 1000;
const MOMENTS = new WeakMap<
  object,
  { entrance?: number; victory?: number; ultimate?: number }
>();

const hex = (c: string) => Number.parseInt(c.slice(1), 16);
const GILT = hex(GLAZE.gilt),
  GILT_DARK = hex(GLAZE.giltDark),
  WHITE = hex(GLAZE.white),
  INK = hex(GLAZE.ink),
  SHADE = hex(GLAZE.shade);
const ease = (k: number) => 1 - (1 - k) * (1 - k);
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
 * The halo behind the back at 78% of its first size, where the Void
 * Knights' rune seal sits (owner, 15 Dec: "chuyển xuống chỗ vòng Void cỡ
 * 0,78 y như void luôn"): its fleurons' tips (54 halo units) land on the
 * seal's glow (42) and its band (40) inside the seal's ring (36). Before:
 * 80%, then 88% centred on the head's middle (docs/goldmend/halo-options/).
 */
export const HALO_SCALE = 0.78;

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
 * Segments in each of the back halo's rings, rebuilt every frame: 96, twice
 * the 48 that showed facets on the ellipse's ends and no more (lead, 15 Dec:
 * the ring's cost is what lags), smooth at 3x zoom.
 */
export const RING_SEGMENTS = 96;

/** How far the fleurons' tips reach past the halo's band, in halo units. */
const TIP_REACH = 16;

/** How far the halo reaches from its centre to its tips, at scale `sc`. */
const haloReach = (sc: number, scale = 1) =>
  (40 * scale + TIP_REACH) * HALO_SCALE * sc;

/**
 * The halo's centre: the Void Knights' seal's (rune-seal.ts), 26
 * behind the head across the screen in profile and 18 below the head top,
 * the head as drawn this frame, so the halo moves with the body as it bobs,
 * leans, attacks and jumps, as the seal does (owner, 16 Dec: the halo stayed
 * in one spot while the champion acted). It never sinks so low
 * that its lowest tip passes the champion's drawn ground (fx-ground.ts,
 * where its shadow lies); at 78% no champion's halo comes down that far.
 */
export function haloCentre(ctx: FxContext, scale = 1) {
  const reach = haloReach(ctx.sc, scale);
  return {
    x: ctx.headX - Math.cos(ctx.angle) * sealAcross(ctx) * ctx.sc,
    y: Math.min(
      ctx.headY + SEAL_BELOW_HEAD_TOP * ctx.sc,
      fxGroundY(ctx) - reach,
    ),
  };
}

/** One frame of the back halo: where it is, how it is turned, its layers. */
interface HaloFrame {
  /** Behind the fighter and over it. */
  under: Phaser.GameObjects.Graphics;
  g: Phaser.GameObjects.Graphics;
  cx: number;
  cy: number;
  /** Its width as it turns with the fighter (1 facing the camera). */
  kx: number;
  view: HaloView;
  /** The halo's own scale (HALO_SCALE times the fighter's), and radius. */
  sc: number;
  r: number;
  /** Seconds of turning, and its alpha. */
  t: number;
  a: number;
}

/** The halo is never narrower than this, edge-on (kept readable). */
const HALO_KX_FLOOR = 0.3;
/** Its width as the fighter turns, and which of it is near the camera. */
function haloTurn(angle: number) {
  // Facing: x across the screen, y toward the camera (as runeSeal).
  const fx = Math.cos(angle),
    fy = Math.sin(angle);
  const kx = Math.max(HALO_KX_FLOOR, Math.abs(fy));
  const view: HaloView =
    fy > 0.2 ? "front" : fy < -0.2 ? "back" : fx >= 0 ? "right" : "left";
  return { kx, view };
}

/** A point at radius `rad`, `off` across it, on a ray at angle `ang`. */
function haloAt(f: HaloFrame, ang: number, rad: number, off = 0): Pt {
  const c = Math.cos(ang),
    s = Math.sin(ang);
  return { x: f.cx + (c * rad - s * off) * f.kx, y: f.cy + s * rad + c * off };
}
/** The layer the part at angle `ang` round the ring goes on. */
const haloLayer = (f: HaloFrame, ang: number) =>
  haloNear(f.view, ang) ? f.g : f.under;

/** How far the halo's soft light reaches, in its band's radius. */
const HALO_LIGHT = 1.15;
/** A soft light behind it, in the element's colour, behind the fighter. */
function haloLight(f: HaloFrame, color: number) {
  f.under
    .fillStyle(color, 0.16 * f.a)
    .fillEllipse(f.cx, f.cy, f.r * 2 * HALO_LIGHT * f.kx, f.r * 2 * HALO_LIGHT);
}

/**
 * The halo's still parts: its seven bands, which never turn (the outer
 * gilded band, the clean inner band, the inner ring of the element's
 * light). Nothing that turns crosses another group's band, so they draw
 * first, together: painted once (ring-bake.ts) or live.
 *
 * Each ring is drawn smooth and unbroken (owner, 15 Dec: ellipse ends
 * looked broken and spliced): RING_SEGMENTS segments; one closed loop when
 * it is all on one layer; and, where it passes from one layer to the other,
 * a near-opaque stroke runs one segment on, so the two runs meet with no
 * notch. Rings of one radius share their points and layers (seven rings,
 * four radii).
 */
function haloBands(f: HaloFrame, color: number, hot: number) {
  const { sc, r, a } = f;
  const n = RING_SEGMENTS;
  const angle = (i: number) => (i / n) * Math.PI * 2;
  const layers = Array.from({ length: n }, (_, i) => haloLayer(f, angle(i)));
  const ringPts = new Map<number, Pt[]>();
  const pointsAt = (rad: number) => {
    let pts = ringPts.get(rad);
    if (!pts) {
      pts = Array.from({ length: n }, (_, i) => haloAt(f, angle(i), rad));
      ringPts.set(rad, pts);
    }
    return pts;
  };
  // Runs of samples on one layer, each ending on the next run's first
  // sample; none when the whole ring is on one layer.
  const runs: number[][] = [];
  const start = layers.findIndex((l, i) => i > 0 && l !== layers[i - 1]);
  if (start >= 0) {
    let run = [start];
    for (let k = 1; k <= n; k++) {
      const i = (start + k) % n;
      run.push(i);
      if (layers[i] !== layers[run[0]] || k === n) {
        runs.push(run);
        run = [i];
      }
    }
  }
  const strokeRing = (rad: number, width: number, c: number, al: number) => {
    const pts = pointsAt(rad);
    if (!runs.length) {
      layers[0].lineStyle(width, c, al).strokePoints(pts, true);
      return;
    }
    // Where two runs meet, the run behind the fighter reaches one segment
    // under the run in front, and the front run's gold and light (never its
    // dark edge, which would cross the gold behind) one segment over it, so
    // the seam closes with no gap and no dark hairline.
    for (const run of runs) {
      const layer = layers[run[0]];
      const reach = al >= 0.85 && (layer === f.under || c !== GILT_DARK);
      const idx = reach
        ? [(run[0] - 1 + n) % n, ...run, (run[run.length - 1] + 1) % n]
        : run;
      layer.lineStyle(width, c, al).strokePoints(
        idx.map((i) => pts[i]),
        false,
      );
    }
  };
  // The outer gilded band: a dark bevel, the gold, a bright edge.
  strokeRing(r, 5.6 * sc, GILT_DARK, a);
  strokeRing(r, 3.6 * sc, GILT, a);
  strokeRing(r - 1.2 * sc, 1.1 * sc, WHITE, 0.9 * a);
  // The clean inner band.
  const rm = r * 0.76;
  strokeRing(rm, 2.6 * sc, GILT_DARK, 0.9 * a);
  strokeRing(rm, 1.4 * sc, GILT, 0.95 * a);
  // The inner ring of the element's light.
  const ri = r * 0.5;
  strokeRing(ri, 3 * sc, color, 0.55 * a);
  strokeRing(ri, 1.1 * sc, hot, 0.95 * a);
}

/**
 * What turns, over the bands: six filigree fleurons with their element
 * gems round the outside, slowly; six small gold diamonds on the inner band
 * the other way; the element's spokes, faster. Always drawn live, so their
 * strokes keep their width on screen at every turn of the fighter.
 */
function haloTurning(f: HaloFrame, color: number, hot: number) {
  const { sc, r, t, a } = f;
  const at = (ang: number, rad: number, off = 0) => haloAt(f, ang, rad, off);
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
  // Goldwork: six large fleurons round the outside, turning slowly, each a
  // tall petal between two small ones, with a bright spine and an element
  // gem cut as a diamond at its root (lead's review, 12 Dec: round beads
  // read as bubbles).
  for (let i = 0; i < 6; i++) {
    const ang = t * 0.25 + (i / 6) * Math.PI * 2;
    const layer = haloLayer(f, ang);
    layer.fillStyle(GILT, a);
    for (const k of fleuron(ang)) layer.fillPoints(k, true);
    layer.lineStyle(1.3 * sc, GILT_DARK, a).strokePoints(lobe(ang), true);
    const p0 = at(ang, r + 1.5 * sc),
      p1 = at(ang, r + 11 * sc);
    layer
      .lineStyle(0.9 * sc, WHITE, 0.85 * a)
      .lineBetween(p0.x, p0.y, p1.x, p1.y);
    layer.fillStyle(color, 0.95 * a).fillPoints(gem(ang, r, 3 * sc), true);
  }
  // Six small gold diamonds on the inner band, turning the other way.
  const rm = r * 0.76;
  for (let i = 0; i < 6; i++) {
    const ang = -t * 0.4 + ((i + 0.5) / 6) * Math.PI * 2;
    haloLayer(f, ang)
      .fillStyle(GILT, a)
      .fillPoints(gem(ang, rm, 2.4 * sc), true);
  }
  // The element's spokes from the inner light ring, turning faster.
  const ri = r * 0.5;
  for (let i = 0; i < 8; i++) {
    const ang = t * 0.7 + (i / 8) * Math.PI * 2;
    const p0 = at(ang, ri),
      p1 = at(ang, rm - 3 * sc);
    const layer = haloLayer(f, ang);
    layer
      .lineStyle(2.4 * sc, color, 0.5 * a)
      .lineBetween(p0.x, p0.y, p1.x, p1.y);
    layer.lineStyle(0.9 * sc, hot, 0.9 * a).lineBetween(p0.x, p0.y, p1.x, p1.y);
  }
}

/**
 * The halo's still parts as a picture painted once for this look, view and
 * size (ring-bake.ts): its soft light, behind the fighter in every view,
 * and over it its bands on the layers this view puts them on (`haloBands`):
 * all behind the fighter from the front, all over it from behind, an
 * edge-on side's halves one on each. `sc`: world units per unit of the halo.
 */
function haloRing(
  sink: RingSink,
  f: Pick<HaloFrame, "kx" | "view" | "sc" | "a">,
  color: number,
  hot: number,
) {
  // Pixels per unit of the halo's drawing.
  const k = f.sc * sink.res;
  // Out to the light's rim (HALO_LIGHT of the radius), or the outer band's
  // edge (half its 5.6 width), whichever is further, and a unit more.
  const out = (kx: number) => Math.max(40 * HALO_LIGHT * kx, 40 * kx + 2.8) + 1;
  return sink.ring(
    `goldmend-halo|${color}|${hot}|${f.view}|${f.kx}|${f.a}|${ringSize(k)}`,
    out(f.kx) * k,
    out(1) * k,
    (under, front, cx, cy) => {
      const painted: HaloFrame = {
        under,
        g: front,
        cx,
        cy,
        kx: f.kx,
        view: f.view,
        sc: k,
        r: 40 * k,
        t: 0,
        a: f.a,
      };
      haloLight(painted, color);
      haloBands(painted, color, hot);
    },
  );
}

/**
 * Whether the halo's bands can be a picture this frame: facing the camera
 * or away (full width), or edge-on (its narrowest), which is every view of
 * a stage and of the Plaza. Turned part-way, its width is any value between
 * and a picture would be painted for each: it draws live.
 */
const haloStands = (kx: number) => kx === 1 || kx === HALO_KX_FLOOR;

/**
 * The halo's strength at rest: it is light round the costume, so it never
 * outshines the back piece behind the fighter, nor hides it from behind.
 */
const HALO_AT_REST = 0.7,
  HALO_OVER_BACK = 0.45;
const atRest = (ctx: FxContext) =>
  haloTurn(ctx.angle).view === "back" ? HALO_OVER_BACK : HALO_AT_REST;
/** Its strength in a moment: `k` of the way from rest to full light. */
const lit = (ctx: FxContext, k: number) => mix(atRest(ctx), 1, k);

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
 *
 * At rest (Stage III, no moment) its bands are a painted picture where the
 * frame has a ring sink (ring-bake.ts; owner, 15 Dec: the ring lagged), and
 * drawn live otherwise and in the moments, which grow and spin it.
 */
function backHalo(
  ctx: FxContext,
  color: number,
  hot: number,
  alpha: number,
  scale = 1,
  spin = 1,
) {
  if (alpha <= 0.01) return;
  // Every size in it follows HALO_SCALE: one scale for the whole.
  const sc = ctx.sc * HALO_SCALE;
  const { kx, view } = haloTurn(ctx.angle);
  const { x: cx, y: cy } = haloCentre(ctx, scale);
  // Its layers behind the fighter and in front of it (skin-fx.ts), read
  // each time: placing its picture moves the frame on to the layers over it.
  const frame = (): HaloFrame => ({
    under: ctx.haloBehind ?? ctx.under,
    g: ctx.halo ?? ctx.g,
    cx,
    cy,
    kx,
    view,
    sc,
    r: 40 * sc * scale,
    t: (ctx.now / 1000) * spin,
    a: alpha,
  });
  const f = frame();
  const sink = ctx.rings;
  if (
    sink &&
    alpha === atRest(ctx) &&
    scale === 1 &&
    spin === 1 &&
    haloStands(kx)
  ) {
    // Its light and its bands, one picture.
    sink.place(haloRing(sink, f, color, hot), cx, cy, 1, "halo");
    // The sink has moved the frame on to the layers over the bands.
    haloTurning(frame(), color, hot);
    return;
  }
  haloLight(f, color);
  haloBands(f, color, hot);
  haloTurning(f, color, hot);
}

/** The halo on its back at rest: Stage III wears it (worn-fx.ts). */
export function wornHalo(ctx: FxContext, id: CharacterId, stage: number) {
  const look = GOLDMEND_LOOK[id];
  if (!look || stage < 3) return;
  const { light, hot } = goldTone(look);
  backHalo(ctx, light, hot, atRest(ctx));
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
      // Behind the fighter: never dots over a face.
      behind: true,
      glow: true,
      fadeIn: 0.25,
      grow: 0.4,
    });
  if (stage < 2) quietRing(ctx, GILT);
  else {
    // A ring of gold on the floor, the element's light in its studs.
    const w = 56 * sc;
    const k = 0.5 + Math.sin(now / 700) * 0.5;
    // (Still rings: pictures on a stage and in the Plaza, ring-bake.ts.)
    groundRing(ctx, w, GILT, 0.6 + k * 0.2, 2 * sc, true);
    groundRing(ctx, w * 0.82, color, 0.3 + k * 0.2, 1.2 * sc, true);
    for (let i = 0; i < 8; i++) {
      const p = onGround(ctx, now / 3200 + (i / 8) * Math.PI * 2, w * 0.455);
      (p.front ? ctx.g : ctx.under)
        .fillStyle(i % 2 ? color : hot, 0.7 + k * 0.3)
        .fillCircle(p.x, p.y, 1.7 * sc);
    }
  }
}

function entrance(ctx: FxContext, k: number, tone: GoldTone, stage: number) {
  playScene(ctx, goldScene("entrance"), k, tone);
  // The halo blooms behind the back as the jar comes together.
  const bloom = span(k, 0.36, 0.62);
  if (bloom > 0)
    backHalo(
      ctx,
      tone.light,
      tone.hot,
      stage >= 3 ? lit(ctx, 1 - span(k, 0.85, 1)) : 1 - span(k, 0.85, 1),
      0.4 + 0.6 * ease(bloom) + 0.16 * bump(k, 0.5, 0.9),
      3 - 2 * bloom,
    );
}

function victory(ctx: FxContext, k: number, tone: GoldTone, stage: number) {
  playScene(ctx, goldScene("victory"), k, tone);
  // The halo flares over it: bigger, spinning up.
  const flare = bump(k, 0.12, 0.85);
  backHalo(
    ctx,
    tone.light,
    tone.hot,
    stage >= 3 ? lit(ctx, Math.min(1, flare * 3)) : Math.min(1, flare * 3),
    1 + 0.18 * flare,
    1 + 5 * flare,
  );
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
      // The ring first: the blade runs along it, over it.
      fadingRing(ctx, R * 2, color, 0.8 * bump(k, 0.05, 1), 4 * sc);
      // It grows out of the point it starts from, then sweeps whole.
      const length = Math.min(BLADE_LENGTH, sweep * Math.PI * 2);
      for (const piece of crescentBlade(a, length, R, (angle, r) =>
        onGround(ctx, angle, r),
      ))
        (piece.front ? ctx.g : ctx.under)
          .fillStyle(piece.core ? hot : color, piece.alpha * fade)
          .fillPoints(piece.points, true);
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
  const tone = goldTone(look),
    { light: color, hot } = tone;
  const wearer = wearerKey(ctx);
  let m = MOMENTS.get(wearer);
  if (!m) MOMENTS.set(wearer, (m = {}));
  if (ctx.greeting && !ctx.sceneOut) m.entrance = ctx.now;
  if (ctx.celebrating && !ctx.sceneOut) m.victory = ctx.now;
  if (ctx.ultimate && stage >= 3) m.ultimate = ctx.now;
  if (ctx.defeated) return;
  const progress = (start: number | undefined, ms: number) =>
    start === undefined ? -1 : (ctx.now - start) / ms;
  const playing = (k: number) => k >= 0 && k <= 1;
  const e = progress(m.entrance, goldScene("entrance").length * 1000),
    v = progress(m.victory, goldScene("victory").length * 1000),
    u = progress(m.ultimate, ULTIMATE_MS);
  if (!playing(e)) m.entrance = undefined;
  if (!playing(v)) m.victory = undefined;
  if (!playing(u)) m.ultimate = undefined;
  // Behind the fighter, from far to near: the ring on the floor, a moment's
  // scene or strike, then the halo on its back, which no scene covers
  // (tests/unit/mythic-back-light.test.ts).
  idle(ctx, color, hot, stage);
  if (playing(u)) ultimate(ctx, u, STRIKE_OF[look.element], color, hot);
  // The halo behind the back: always at Stage III, unless a moment is
  // drawing it its own way this frame.
  if (!playing(e) && !playing(v)) wornHalo(ctx, id, stage);
  if (playing(e)) entrance(ctx, e, tone, stage);
  if (playing(v)) victory(ctx, v, tone, stage);
}
