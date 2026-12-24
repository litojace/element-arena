// Fawnfare's pieces painted once to pixels: one atlas page per stage, made
// behind the loading screen and added to the scene as a canvas texture
// (no pixel read-back). A frame only places images from it: never an SVG
// drawn into a canvas each frame (CLAUDE.md, "A canvas never gets an SVG
// image in a frame").
//
// How: every piece's drawing is measured once (an SVG's getBBox, in a
// hidden <svg> in the page), packed (pack.ts), written into one SVG with
// each piece in its own cell, decoded once and drawn once into a canvas.
import type Phaser from "phaser";
import { addCanvasTexture } from "../../canvas-texture";
import type { Stage } from "./anatomy";
import { packCells, type Box, type Cell } from "./pack";
import { stageArt } from "./pieces";

const SVG_NS = "http://www.w3.org/2000/svg";

/** A painted stage: its texture and each frame's cell. */
export interface FawnAtlas {
  key: string;
  /** Pixels per art unit. */
  q: number;
  cells: Map<string, Cell>;
}

/** A painted stage before a scene has it. */
export type PaintedStage = FawnAtlas & { canvas: HTMLCanvasElement };

/** The atlas's texture key for a stage at a resolution. */
export const atlasKey = (stage: Stage, q: number) => `fawnfare-${stage}-q${q}`;

const atlases = new WeakMap<Phaser.Scene, Map<string, FawnAtlas>>();
const painting = new WeakMap<Phaser.Scene, Map<string, Promise<FawnAtlas>>>();

/** A stage's atlas if it is painted in this scene. */
export function readyAtlas(scene: Phaser.Scene, stage: Stage, q: number) {
  return atlases.get(scene)?.get(atlasKey(stage, q));
}

/**
 * Paint a stage's pieces for this scene, once (later calls get the same
 * promise). Call it while the scene loads, before its first frame.
 */
export function paintFawnAtlas(
  scene: Phaser.Scene,
  stage: Stage,
  q = 1,
): Promise<FawnAtlas> {
  const key = atlasKey(stage, q);
  let pending = painting.get(scene);
  if (!pending) {
    pending = new Map();
    painting.set(scene, pending);
    scene.events.once("destroy", () => {
      painting.delete(scene);
      atlases.delete(scene);
    });
  }
  const known = pending.get(key);
  if (known) return known;
  const job = paintStage(stage, q).then((painted) => addAtlas(scene, painted));
  pending.set(key, job);
  return job;
}

/** Put a painted stage in a scene, for its rigs to draw from. */
export function addAtlas(
  scene: Phaser.Scene,
  { key, q, cells, canvas }: PaintedStage,
): FawnAtlas {
  const texture = scene.textures.exists(key)
    ? scene.textures.get(key)
    : addCanvasTexture(scene.textures, key, canvas);
  for (const c of cells.values())
    if (!texture?.has(c.frame)) texture?.add(c.frame, 0, c.px, c.py, c.w, c.h);
  const atlas: FawnAtlas = { key, q, cells };
  let mine = atlases.get(scene);
  if (!mine) atlases.set(scene, (mine = new Map()));
  mine.set(key, atlas);
  return atlas;
}

/** Each piece's drawn box, measured once in a hidden <svg>. */
function measure(defs: string, pieces: { frame: string; svg: string }[]) {
  const host = document.createElementNS(SVG_NS, "svg");
  host.setAttribute("width", "200");
  host.setAttribute("height", "200");
  host.style.cssText =
    "position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none";
  host.innerHTML = defs + pieces.map((p) => `<g>${p.svg}</g>`).join("");
  document.body.append(host);
  try {
    const groups = Array.from(host.children).filter(
      (e): e is SVGGElement => e instanceof SVGGElement,
    );
    return pieces.map((p, i) => {
      const b = groups[i]?.getBBox();
      if (!b || !(b.width > 0 || b.height > 0))
        throw Error(`fawnfare atlas: the piece "${p.frame}" measured empty`);
      return { frame: p.frame, box: [b.x, b.y, b.width, b.height] as Box };
    });
  } finally {
    host.remove();
  }
}

/** Measure, pack and paint a stage's pieces into one canvas. */
export async function paintStage(
  stage: Stage,
  q: number,
): Promise<PaintedStage> {
  const art = stageArt(stage);
  const boxes = measure(art.defs, art.pieces);
  const { cells, width, height } = packCells(boxes, q);
  const byFrame = new Map(cells.map((c) => [c.frame, c]));
  const body = art.pieces
    .map((p) => {
      const c = byFrame.get(p.frame)!;
      return `<svg x="${c.px}" y="${c.py}" width="${c.w}" height="${c.h}" viewBox="${c.box.join(" ")}" overflow="hidden">${p.svg}</svg>`;
    })
    .join("");
  const text = `<svg xmlns="${SVG_NS}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${art.defs}${body}</svg>`;
  const url = URL.createObjectURL(
    new Blob([text], { type: "image/svg+xml;charset=utf-8" }),
  );
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx)
      throw Error(`fawnfare atlas: no 2D context for ${width}×${height} px`);
    ctx.drawImage(image, 0, 0);
    return { key: atlasKey(stage, q), q, canvas, cells: byFrame };
  } finally {
    URL.revokeObjectURL(url);
  }
}
