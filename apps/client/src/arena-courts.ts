import { WORLD_ART } from "../../../packages/shared/src/world-art";
import { ARENAS, RULES, type CourtLayout } from "@arena/shared";
import { COURT_ART } from "./courts";
import type { Prepare } from "./courts/types";

/**
 * The duel courts' plumbing (Bamboo Dojo, Lily Marsh, Sweet Kitchen, Toy Box:
 * the pictures themselves are in courts/), and the painting kit the raid
 * arenas and the Spire share (paintKit). Everything is painted once into
 * canvases (no per-frame cost).
 *
 * One camera and one sun for everything:
 *  - K: the camera's squash of the ground (a ground circle of radius r is
 *    drawn r wide and r·K tall).
 *  - A point at height z is drawn z px above its ground spot.
 *  - SUNV: a point at height z casts its shadow z·SUNV from its foot
 *    (light from the upper left).
 */
type Ctx = CanvasRenderingContext2D;
type Rect = { x: number; y: number; w: number; h: number };
const W = RULES.width,
  H = RULES.height;
/** How tall the stone blocks stand (px). */
export const BLOCK_H = 58;
/**
 * Where a block stands, given its solid footprint (OBSTACLES): the base is the
 * footprint's front part, and the raised top face fills the rest, so the
 * whole stone you see is exactly the area that stops fighters and attacks.
 */
export function stoneBase(o: Rect): Rect {
  return { x: o.x, y: o.y + BLOCK_H, w: o.w, h: o.h - BLOCK_H };
}
const K = WORLD_ART.groundY;
const SUNV = WORLD_ART.sun;
const SHADOW = WORLD_ART.shadow;

let seed = 1;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ell = (c: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
};
const gEll = (c: Ctx, x: number, y: number, r: number) =>
  ell(c, x, y, r, r * K);
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) =>
    h.startsWith("rgb")
      ? h.match(/\d+/g)!.slice(0, 3).map(Number)
      : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a),
    B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};
function hull(pts: [number, number][]) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [],
    up: [number, number][] = [];
  for (const q of p) {
    while (
      lo.length >= 2 &&
      cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0
    )
      lo.pop();
    lo.push(q);
  }
  for (const q of [...p].reverse()) {
    while (
      up.length >= 2 &&
      cross(up[up.length - 2], up[up.length - 1], q) <= 0
    )
      up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
function fillPoly(s: Ctx, pts: [number, number][]) {
  s.beginPath();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  s.fill();
}
/** Soft value noise: blotches at several scales, for natural variation. */
function noiseCanvas(
  w: number,
  h: number,
  scales: [number, number][],
  s0: number,
) {
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const o = out.getContext("2d")!;
  seed = s0;
  for (const [cell, alpha] of scales) {
    const gw = Math.ceil(w / cell) + 2,
      gh = Math.ceil(h / cell) + 2;
    const small = document.createElement("canvas");
    small.width = gw;
    small.height = gh;
    const sc = small.getContext("2d")!;
    const img = sc.createImageData(gw, gh);
    for (let i = 0; i < gw * gh; i++) {
      const v = R() * 255;
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    sc.putImageData(img, 0, 0);
    o.globalAlpha = alpha;
    o.imageSmoothingEnabled = true;
    o.imageSmoothingQuality = "high";
    o.drawImage(small, 0, 0, gw * cell, gh * cell);
  }
  return out;
}
function grain(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  strength: number,
  s0: number,
  scales: [number, number][],
) {
  const n = noiseCanvas(Math.ceil(w), Math.ceil(h), scales, s0);
  c.save();
  c.globalCompositeOperation = "overlay";
  c.globalAlpha = strength;
  c.drawImage(n, x, y);
  c.restore();
}
/**
 * Every shadow is drawn solid into one layer, then blurred and laid on the
 * ground once, so overlaps never stack darker. Works at any
 * bake scale: the shadow offset and blur are in device pixels.
 */
function shadows(c: Ctx, draw: (s: Ctx) => void) {
  const cw = c.canvas.width,
    ch = c.canvas.height,
    k = cw / W;
  const layer = document.createElement("canvas");
  layer.width = cw;
  layer.height = ch;
  const s = layer.getContext("2d")!;
  s.scale(k, k);
  s.fillStyle = "#000";
  draw(s);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.shadowColor = `rgba(20,24,12,${SHADOW.alpha})`;
  c.shadowBlur = SHADOW.blur * k;
  c.shadowOffsetX = cw + 100;
  c.drawImage(layer, -(cw + 100), 0);
  c.restore();
}
/** The ground darkens right where something stands on it. */
function contact(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  depth: number,
  a: number,
) {
  const g = c.createLinearGradient(0, y, 0, y + depth);
  g.addColorStop(0, `rgba(25,20,10,${a})`);
  g.addColorStop(1, "rgba(25,20,10,0)");
  c.fillStyle = g;
  c.fillRect(x - 6, y, w + 12, depth);
}

// ─────────────────────────── Courts ───────────────────────────

/** The duel courts painted in this style (raid arenas keep their own floors). */
export const COURT_ARENAS = [
  "classic",
  "tide-pools",
  "ember-forge",
  "shifting-ruins",
  "crystal-hollow",
  "neon-rooftop",
  "frostbite-lake",
  "sandstorm-canyon",
] as const;
export type CourtId = (typeof COURT_ARENAS)[number];
export const isCourt = (id: string): id is CourtId =>
  (COURT_ARENAS as readonly string[]).includes(id);

/** A block on a court: its solid footprint, and whether it sinks and rises. */
export interface CourtPiece {
  o: Rect;
  shifting: boolean;
}
/** Where a court layout's blocks stand (the shifting wall last, flagged). */
export function courtBlocks(layout: CourtLayout): CourtPiece[] {
  const list = layout.obstacles.map((o) => ({ o, shifting: false }));
  if (layout.shifting) list.push({ o: layout.shifting.rect, shifting: true });
  return list;
}
const layoutText = (l: CourtLayout) =>
  JSON.stringify([l.obstacles, l.shifting?.rect ?? null, l.hazards]);
const layoutKeys = new WeakMap<CourtLayout, string>();
/**
 * A name for a court as laid out: its id for this build's own layout, else
 * the id and a hash of the layout (a room with an older build plays the
 * courts as they were: same look, its own blocks and hazards), so each
 * layout bakes its own floor and blocks.
 */
export function courtLayoutKey(id: CourtId, layout: CourtLayout): string {
  let key = layoutKeys.get(layout);
  if (key === undefined) {
    const text = layoutText(layout);
    if (text === layoutText(ARENAS[id])) key = id;
    else {
      let h = 5381;
      for (let i = 0; i < text.length; i++)
        h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
      key = `${id}~${h.toString(36)}`;
    }
    layoutKeys.set(layout, key);
  }
  return key;
}

function pebbles(c: Ctx, n: number, light: string, dark: string, s0: number) {
  seed = s0;
  for (let i = 0; i < n; i++) {
    const x = R() * W,
      y = 40 + R() * (H - 60),
      r = 1.2 + R() * 2.6;
    c.fillStyle = "rgba(40,30,18,0.35)";
    ell(c, x + SUNV.x * r * 1.6, y + SUNV.y * r * 1.6, r, r * K);
    c.fill();
    c.fillStyle = mix(light, dark, R());
    ell(c, x, y, r, r * 0.7);
    c.fill();
    c.fillStyle = "rgba(255,255,240,0.45)";
    ell(c, x - r * 0.3, y - r * 0.3, r * 0.35, r * 0.25);
    c.fill();
  }
}
/**
 * Flagstones: big, roughly square slabs laid in staggered rows. Seen at the
 * camera's angle a square slab is drawn K times as tall as it is wide. Each
 * slab is lit from the upper left, with a hairline of grout between.
 * Returns the joints between slabs (for glowing seams).
 */
function flagstones(
  c: Ctx,
  tones: [string, string],
  grout: string,
  s0: number,
  missing = 0,
) {
  c.fillStyle = grout;
  c.fillRect(0, 0, W, H);
  seed = s0;
  const joints: [number, number, number, number][] = [];
  for (let y = -20; y < H + 20;) {
    const side = 96 + R() * 34,
      rh = side * K;
    for (let x = -side * R(); x < W + 20;) {
      const w = side * (0.75 + R() * 0.6);
      // Slabs aren't cut perfectly: corners wander a few pixels.
      const j = () => (R() - 0.5) * 4;
      const pts: [number, number][] = [
        [x + 2 + j(), y + 2 + j()],
        [x + w - 2 + j(), y + 2 + j()],
        [x + w - 2 + j(), y + rh - 2 + j()],
        [x + 2 + j(), y + rh - 2 + j()],
      ];
      if (missing && R() < missing) {
        c.fillStyle = "#6b5a40";
        fillPoly(c, pts);
        c.fillStyle = "rgba(70,110,40,0.7)";
        ell(c, x + w / 2, y + rh / 2, 12, 6);
        c.fill();
      } else {
        const base = mix(tones[0], tones[1], R());
        const g = c.createLinearGradient(x, y, x + w, y + rh);
        g.addColorStop(0, mix(base, "#fffaf0", 0.1));
        g.addColorStop(1, mix(base, "#000000", 0.1));
        c.fillStyle = g;
        fillPoly(c, pts);
        // Lit near edge, shaded far edge: slabs sit very slightly proud.
        c.strokeStyle = "rgba(255,250,236,0.2)";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(pts[3][0], pts[3][1]);
        c.lineTo(pts[0][0], pts[0][1]);
        c.lineTo(pts[1][0], pts[1][1]);
        c.stroke();
        c.strokeStyle = "rgba(20,14,8,0.3)";
        c.beginPath();
        c.moveTo(pts[1][0], pts[1][1]);
        c.lineTo(pts[2][0], pts[2][1]);
        c.lineTo(pts[3][0], pts[3][1]);
        c.stroke();
        // Wear: a few pits and a hairline crack now and then.
        for (let k = 0; k < 3; k++) {
          c.fillStyle = "rgba(20,14,8,0.18)";
          ell(
            c,
            x + 8 + R() * (w - 16),
            y + 6 + R() * (rh - 12),
            1.5 + R() * 2,
            1 + R(),
          );
          c.fill();
        }
        if (R() < 0.18) {
          c.strokeStyle = "rgba(20,14,8,0.3)";
          c.lineWidth = 1;
          c.beginPath();
          const cx = x + w * (0.2 + R() * 0.6);
          c.moveTo(cx, y + 4);
          c.lineTo(cx + (R() - 0.5) * 20, y + rh * 0.5);
          c.lineTo(cx + (R() - 0.5) * 24, y + rh - 4);
          c.stroke();
        }
      }
      joints.push([x + w, y, x + w, y + rh]);
      x += w;
    }
    joints.push([0, y + rh, W, y + rh]);
    y += rh;
  }
  grain(c, 0, 0, W, H, 0.35, s0 + 1, [
    [140, 1],
    [30, 0.5],
    [3, 0.35],
  ]);
  return joints;
}
function lights(c: Ctx, list: Light[]) {
  for (const [x, y, r, a, col] of list) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    for (const [t, f] of [
      [0, 1],
      [0.25, 0.42],
      [0.5, 0.16],
      [0.75, 0.05],
      [1, 0],
    ] as const)
      g.addColorStop(t, `rgba(${col},${a * f})`);
    c.save();
    c.globalCompositeOperation = "screen";
    c.fillStyle = g;
    gEll(c, x, y, r);
    c.fill();
    c.restore();
  }
}
/** Warm light from the upper left and a soft vignette. */
function grade(c: Ctx, warm: number, vignette: number) {
  const l = c.createLinearGradient(0, 0, W, H);
  l.addColorStop(0, `rgba(255,230,180,${warm})`);
  l.addColorStop(0.6, "rgba(255,230,180,0)");
  l.addColorStop(1, "rgba(30,40,70,0.12)");
  c.save();
  c.globalCompositeOperation = "soft-light";
  c.fillStyle = l;
  c.fillRect(0, 0, W, H);
  c.restore();
  const v = c.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.45,
    W / 2,
    H / 2,
    H * 1.05,
  );
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, `rgba(10,8,4,${vignette})`);
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
}

/** Are a court's painted pictures here, if it has any (CourtArt.pictures)? */
export const courtPicturesReady = (id: CourtId) =>
  COURT_ART[id].pictures?.ready() ?? true;
/** The court is on show: give its painted pictures' memory back. */
export const dropCourtPictures = (id: CourtId) =>
  COURT_ART[id].pictures?.drop();

/** Paint a court's floor as laid out: everything but its blocks (see paintCourtBlock). */
export function paintCourtFloor(c: Ctx, id: CourtId, layout: CourtLayout) {
  COURT_ART[id].floor(c, layout);
}
/**
 * The same floor's pure work over frames, then its drawing (Prepare,
 * courts/types.ts): none ahead for a floor that has no big work.
 */
export function* prepareCourtFloor(id: CourtId, layout: CourtLayout): Prepare {
  const art = COURT_ART[id];
  if (art.prepareFloor) return yield* art.prepareFloor(layout);
  return (c) => art.floor(c, layout);
}

/** How much room a block's picture has around its footprint (for chips and the gem's glow). */
export const BLOCK_PAD = 14;
/** A block's picture size (world px) and where its top-left sits. */
export function courtBlockFrame(foot: Rect) {
  return {
    x: foot.x - BLOCK_PAD,
    y: foot.y - BLOCK_PAD,
    w: foot.w + BLOCK_PAD * 2,
    h: foot.h + BLOCK_PAD * 2,
  };
}
/**
 * One stone block (given its solid footprint), drawn so that the picture's
 * top-left is courtBlockFrame(foot). Its top face is its base (stoneBase)
 * raised by BLOCK_H, which puts it at the footprint's back edge; its front
 * face stands on the footprint's front edge, which is what it sorts by.
 */
export function paintCourtBlock(
  c: Ctx,
  foot: Rect,
  index: number,
  id: CourtId,
  shifting = false,
) {
  c.save();
  c.translate(-(foot.x - BLOCK_PAD), -(foot.y - BLOCK_PAD));
  COURT_ART[id].block(c, foot, index, shifting);
  c.restore();
}

// ─────────────────────────── Stands ───────────────────────────

/** How much of the world above the court (y < 0) the match view shows on a court. */
export const STANDS = 96;
/**
 * What lies beyond each court's back edge, painted into a W×STANDS picture
 * whose bottom row meets the court's top row (world y = 0). Nobody can walk
 * here, so it's free to be crowds, sea or walls.
 */
export function paintCourtStands(c: Ctx, id: CourtId) {
  COURT_ART[id].stands(c);
}

/**
 * How much more of the world above the stands a phone may show: the PvP
 * badge (and the note under it) covers the top of the arena, so the camera
 * scrolls up past the stands by the badge's height. The worst measured
 * (568×320 with "Ring closing" under the badge) reached 169 units above the
 * stands; the camera never goes past this (follow-camera's coveredLimit).
 */
export const COURT_BEYOND = 192;
/**
 * How far each court's plain painted surround reaches past its left and
 * right walls and below its apron (world px): further than a phone's follow
 * camera can look with the controls' apron and RAID_OVERSCROLL
 * (follow-camera.ts), even with the skill buttons a third of the screen.
 */
/** Non-playable foreground revealed only as the mobile camera reaches the edge. */
export const COURT_APRON = 96;
export const COURT_SURROUND = 800;
/** The surround's picture: world px per canvas px is 1 / SURROUND_DENSITY. */
export const SURROUND_DENSITY = 0.5;
/** The surround's world rect (its picture's top-left and size). */
export const SURROUND_RECT = {
  x: -COURT_SURROUND,
  y: -(STANDS + COURT_BEYOND),
  w: 1600 + 2 * COURT_SURROUND,
  h: STANDS + COURT_BEYOND + 900 + COURT_APRON + COURT_SURROUND,
};
/**
 * The parts of SURROUND_RECT drawn (world px): left and right of the court
 * the whole height, and below its apron. Not under the world beyond the
 * stands, the stands, the floor or the apron, which cover it: there it would
 * fill a phone's whole screen once more every frame
 * (tests/unit/court-surround.test.ts).
 */
export const SURROUND_STRIPS = [
  {
    x: SURROUND_RECT.x,
    y: SURROUND_RECT.y,
    w: COURT_SURROUND,
    h: SURROUND_RECT.h,
  },
  { x: 1600, y: SURROUND_RECT.y, w: COURT_SURROUND, h: SURROUND_RECT.h },
  {
    x: 0,
    y: 900 + COURT_APRON,
    w: 1600,
    h: SURROUND_RECT.y + SURROUND_RECT.h - (900 + COURT_APRON),
  },
] as const;
/**
 * Everything past a court's left and right walls and below its apron, in
 * world px from SURROUND_RECT's corner: the court's own ground, plain and
 * darker away from the court, so a phone camera that looks past the walls
 * (follow-camera.ts) never shows the empty background. The stands, the
 * apron and the world beyond the stands are drawn over it.
 */
export function paintCourtSurround(c: Ctx, id: CourtId) {
  COURT_ART[id].surround(c);
}
/** The same surround's pure work over frames, then its drawing (Prepare). */
export function* prepareCourtSurround(id: CourtId): Prepare {
  const art = COURT_ART[id];
  if (art.prepareSurround) return yield* art.prepareSurround();
  return (c) => art.surround(c);
}
/**
 * The far side of each court above its stands, a W×COURT_BEYOND picture
 * whose bottom row meets the stands' top row (world y = -STANDS). Far away
 * and under the badge, so it's baked once at 1× and kept soft.
 */
export function paintCourtBeyond(c: Ctx, id: CourtId) {
  COURT_ART[id].beyond(c);
}

/**
 * The same camera, sun and painting tools for other floors (the raid arenas
 * in raid-floors.ts), so every arena shares one look.
 */
export const paintKit = {
  K,
  SUNV,
  ell,
  gEll,
  mix,
  hull,
  fillPoly,
  grain,
  shadows,
  contact,
  lights,
  grade,
  flagstones,
  pebbles,
  /** Restart the shared random sequence (paintings are repeatable). */
  reseed(n: number) {
    seed = n;
  },
  rand: R,
};
export type Light = [number, number, number, number, string];

export function paintCourtApron(c: Ctx, id: CourtId) {
  COURT_ART[id].apron(c);
}
