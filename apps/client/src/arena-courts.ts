import { WORLD_ART } from "../../../packages/shared/src/world-art";
import { ARENAS, RULES, type CourtLayout, type Rect } from "@arena/shared";
import { COURT_ART } from "./courts";
import { modeledPictures } from "./courts/modeled-pictures";
import {
  BLOCK_PAD,
  SURROUND_RECT,
  SURROUND_DENSITY,
  COURT_APRON,
  COURT_BEYOND,
  COURT_SURROUND,
  STANDS,
  surroundPieces,
  SHARP_SIDED,
} from "./court-frame";
export {
  BLOCK_PAD,
  SURROUND_RECT,
  SURROUND_DENSITY,
  COURT_APRON,
  COURT_BEYOND,
  COURT_SURROUND,
  STANDS,
};

/**
 * The duel courts' plumbing (the pictures themselves are in courts/), and the
 * painting kit of the raid arenas still painted by code and the Spire's summit
 * grades (paintKit). Everything is painted once into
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

/** Paint a court's floor as laid out: everything but its blocks (see paintCourtBlock). */
export function paintCourtFloor(c: Ctx, id: CourtId, layout: CourtLayout) {
  COURT_ART[id].floor(c, layout);
}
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

/**
 * What lies beyond each court's back edge, painted into a W×STANDS picture
 * whose bottom row meets the court's top row (world y = 0). Nobody can walk
 * here, so it's free to be crowds, sea or walls.
 */
export function paintCourtStands(c: Ctx, id: CourtId) {
  COURT_ART[id].stands(c);
}

/** The parts of its picture the battle shows, and where. */
export const courtSurroundPieces = (id: CourtId) =>
  surroundPieces(SURROUND_RECT, SHARP_SIDED.has(id));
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
  mix,
  fillPoly,
  grain,
  shadows,
  lights,
  grade,
  pebbles,
  /** Restart the shared random sequence (paintings are repeatable). */
  reseed(n: number) {
    seed = n;
  },
  rand: R,
};
export type Light = [number, number, number, number, string];

/**
 * Whether what a court is painted from is here: its pictures
 * (courts/modeled-court.ts), asked for if not. `owner` keeps them until it drops them (art/picture-shelf.ts).
 */
export const courtPicturesReady = (id: CourtId, owner: string) =>
  modeledPictures.ready(COURT_ART[id].pictures, `${owner} "${id}"`);
/** The same, for a painter that can wait. */
export const whenCourtPicturesReady = (id: CourtId, owner: string) =>
  modeledPictures.whenReady(COURT_ART[id].pictures, `${owner} "${id}"`);
/** `owner` has painted the court: it needs the pictures no more. */
export const dropCourtPictures = (id: CourtId, owner: string) =>
  modeledPictures.drop(COURT_ART[id].pictures, `${owner} "${id}"`);

/** Both, for the battle's ground (GroundTextures.ready). */
export const paintedFrom = (id: CourtId | undefined, owner: string) =>
  id && {
    here: () => courtPicturesReady(id, owner),
    drop: () => dropCourtPictures(id, owner),
  };

export function paintCourtApron(c: Ctx, id: CourtId) {
  COURT_ART[id].apron(c);
}
