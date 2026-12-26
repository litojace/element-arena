/**
 * A lighter WebGL renderer for Phaser Graphics: the same shapes, drawn with
 * a fraction of the work and almost no garbage.
 *
 * The battle redraws most of its effects, rings, shadows and auras as
 * Graphics paths every frame. Phaser 3.90's renderer turns every circle or
 * arc into 100 segments whatever its size (a 3-pixel spark too), allocates a
 * new object for every point of every path on every frame, and fills every
 * path with earcut, a general polygon triangulator that allocates a linked
 * list per call. Measured in a duel (Chromium, phone viewport, 4× CPU
 * throttle): that was a quarter of the battle's JavaScript time and most of
 * its 28 MB a second of garbage, which the garbage collector then pays for
 * in pauses mid-fight.
 *
 * Here:
 * - an arc gets as many segments as its size on screen needs to stay within
 *   ARC_TOLERANCE of the true curve (8 for a spark, ~45 for a 100-pixel
 *   ring, never more than Phaser's 100);
 * - path points go into one array, written over every frame
 *   (graphics-list/path-points.ts);
 * - a convex path (every circle, ellipse, rectangle-ish blob) is cut from its
 *   middle out (graphics-list/round-cut.ts), which covers the same shape as
 *   earcut's triangles; anything else is still cut by Phaser's own earcut;
 * - fills and strokes write Phaser's own vertices, but straight into its
 *   buffer (graphics-list/vertices.ts);
 * - an ellipse reads its points' cos and sin off a table, and a small one
 *   gets fewer of them than Phaser's 32, by the same tolerance; it is one
 *   command and no path, and a stroked one is a ring of single quads
 *   (graphics-list/ring.ts);
 * - what stands still is cut into triangles once (graphics-list/stills.ts);
 * - fillPoints and strokePoints write one command with all their points
 *   (graphics-list/paths.ts);
 * - a layer's list holds numbers only (arcCall), and one that is cleared
 *   keeps its room (graphics-list/command-list.ts).
 *
 * Everything else (commands, styles, transforms, gradients, the order of
 * drawing) is Phaser's own code, copied from 3.90.0. `installGraphicsRenderer`
 * only replaces it on that exact version: an upgrade must be checked against
 * Phaser's renderer first (tests/unit/graphics-render.test.ts fails on
 * another version, on purpose).
 */
import type Phaser from "phaser";
import {
  CommandList,
  numbersOf,
  type LayerList,
} from "./graphics-list/command-list";
import { COMMAND } from "./graphics-list/commands";
import {
  commandDrawer,
  type DrawCommands,
} from "./graphics-list/draw-commands";
import { ellipsePoints, pointsPath } from "./graphics-list/paths";
import { setStillCutter } from "./graphics-list/stills";
import type { ShapePipeline } from "./graphics-list/vertices";
import { drawnByWebgl } from "./graphics-list/webgl-layer";

/** The loaded Phaser library (it loads on demand: phaser-runtime.ts). */
let P: typeof Phaser;
/** Draws a list of commands; set with P. */
let drawCommands: DrawCommands;

/** The Phaser version this renderer was copied from. */
export const GRAPHICS_RENDER_PHASER = "3.90.0";
type Matrix = Phaser.GameObjects.Components.TransformMatrix;

/** Phaser's GraphicsWebGLRenderer (3.90.0) with the changes described above. */
export function renderGraphics(
  renderer: Phaser.Renderer.WebGL.WebGLRenderer,
  src: Phaser.GameObjects.Graphics,
  camera: Phaser.Cameras.Scene2D.Camera,
  parentMatrix?: Matrix,
) {
  const list = listOf(src);
  if (list.length === 0) return;
  camera.addToRenderList(src);
  const pipeline = renderer.pipelines.set(
    (src as unknown as { pipeline: Phaser.Renderer.WebGL.WebGLPipeline })
      .pipeline,
    src,
  ) as ShapePipeline;
  renderer.pipelines.preBatch(src);
  const calcMatrix = P.GameObjects.GetCalcMatrix(
    src,
    camera,
    parentMatrix as Matrix,
  ).calc;
  drawCommands(numbersOf(list), pipeline, calcMatrix, camera.alpha * src.alpha);
  renderer.pipelines.postBatch(src);
}

/** A method of Graphics, by what both Phaser's and ours have in common. */
type Method = (this: Layer, ...args: unknown[]) => unknown;
/** Phaser's own methods, and what stands in for them once installed. */
let originals: Record<string, Method> | undefined;
let installed: Record<string, Method> | undefined;
type PointsPath =
  Parameters<typeof pointsPath> extends [unknown, unknown, ...infer Rest]
    ? Rest
    : never;
type SliceArc =
  Parameters<typeof arcCall> extends [unknown, unknown, ...infer Rest]
    ? Rest
    : never;
type Layer = Phaser.GameObjects.Graphics;
const listOf = (g: Layer) =>
  (g as unknown as { commandBuffer: LayerList }).commandBuffer;
/** Phaser's ellipse calls: each `command` of ours is the ellipse, no path. */
const ellipseCall = (command: number) =>
  function (
    this: Layer,
    x: number,
    y: number,
    width: number,
    height: number,
    smoothness = ellipsePoints(width, height),
  ) {
    listOf(this).push(command, x, y, width / 2, height / 2, smoothness);
    return this;
  };
/** Phaser's points calls: each `command` of ours is the whole path. */
const pointsCall = (command: Parameters<typeof pointsPath>[1]) =>
  function (
    this: Layer,
    points: PointsPath[0],
    closeShape?: boolean,
    closePath?: boolean,
    endIndex?: number,
  ) {
    pointsPath(listOf(this), command, points, closeShape, closePath, endIndex);
    return this;
  };
/**
 * Phaser's arc, with 1 or 0 for the way round and not true or false: a list
 * with anything but numbers in it keeps an object for every number after,
 * for as long as its layer lives (four times the memory, near twice the time).
 */
function arcCall(
  this: Layer,
  x: number,
  y: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  anticlockwise = false,
  overshoot = 0,
) {
  listOf(this).push(
    COMMAND.ARC,
    x,
    y,
    radius,
    startAngle,
    endAngle,
    anticlockwise ? 1 : 0,
    overshoot,
  );
  return this;
}
/** Phaser's slice, whose arc is the one above. */
function sliceCall(this: Layer, x: number, y: number, ...arc: SliceArc) {
  listOf(this).push(COMMAND.BEGIN_PATH, COMMAND.MOVE_TO, x, y);
  arcCall.call(this, x, y, ...arc);
  listOf(this).push(COMMAND.CLOSE_PATH);
  return this;
}
/**
 * Phaser's clear. A layer that is cleared is drawn again, most of them every
 * frame: from its first clear on, its list keeps its room.
 */
function clearCall(this: Layer) {
  const layer = this as unknown as { commandBuffer: LayerList };
  if (!(layer.commandBuffer instanceof CommandList))
    layer.commandBuffer = new CommandList();
  return originals!.clear.call(this);
}
const replacements: Record<string, Function> = {
  clear: clearCall,
  renderWebGL: renderGraphics,
  arc: arcCall,
  slice: sliceCall,
  fillEllipse: ellipseCall(COMMAND.FILL_ELLIPSE),
  strokeEllipse: ellipseCall(COMMAND.STROKE_ELLIPSE),
  fillPoints: pointsCall(COMMAND.FILL_POINTS),
  strokePoints: pointsCall(COMMAND.STROKE_POINTS),
};

/**
 * `ours` on the layers our renderer draws, `phasers` on every other: the
 * prototype is shared by every game on the page, and Phaser's Canvas renderer
 * (the Lobby's, the Fighters' and the wardrobe's stages) can't read our
 * commands. Eight named arguments, as many as any of these methods takes, and
 * no rest parameter: a fight makes thousands of these calls a frame, and none
 * may allocate.
 */
const whereWebglDraws = (ours: Method, phasers: Method): Method =>
  function (a, b, c, d, e, f, g, h) {
    return drawnByWebgl(this)
      ? ours.call(this, a, b, c, d, e, f, g, h)
      : phasers.call(this, a, b, c, d, e, f, g, h);
  };

/**
 * Use this renderer for every Phaser Graphics drawn by WebGL (on Phaser
 * 3.90.0 only); a game drawn by Phaser's Canvas renderer keeps Phaser's own.
 * `on = false` puts Phaser's own back (for measuring one against the other).
 */
export function installGraphicsRenderer(lib: typeof Phaser, on = true) {
  if (lib.VERSION !== GRAPHICS_RENDER_PHASER) return false;
  P = lib;
  drawCommands = commandDrawer(lib);
  setStillCutter(lib, on ? drawCommands : undefined);
  const proto = P.GameObjects.Graphics.prototype as unknown as Record<
    string,
    Method
  >;
  const phasers = (originals ??= Object.fromEntries(
    Object.keys(replacements).map((k) => [k, proto[k]]),
  ));
  installed ??= Object.fromEntries(
    Object.entries(replacements).map(([k, ours]) => [
      k,
      whereWebglDraws(ours as Method, phasers[k]),
    ]),
  );
  Object.assign(proto, on ? installed : phasers);
  return on;
}
