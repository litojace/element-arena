/**
 * A rig's picture drawn bent: the one picture it is, its rows pushed aside by
 * tail-bend.ts, so its outline runs on unbroken. No more objects, layers or
 * textures in a battle than the straight one: only its corners are more.
 *
 * Its rows are pushed, not turned. Turned ones are wider on one side, the two
 * triangles of each disagree by part of a pixel, and the outline ripples.
 */
import type Phaser from "phaser";
import { bentCopy, STRIPS } from "./bent-sheet";
import { pushedAside, type TailBend } from "./tail-bend";

type Matrix = Phaser.GameObjects.Components.TransformMatrix;
type Camera = Phaser.Cameras.Scene2D.Camera;
type WebGL = Phaser.Renderer.WebGL.WebGLRenderer;
type Canvas = Phaser.Renderer.Canvas.CanvasRenderer;
type Render<R> = (
  renderer: R,
  src: Picture,
  camera: Camera,
  parent?: Matrix,
) => void;
/** An image with what Phaser's types leave out. */
type Picture = Phaser.GameObjects.Image & {
  renderWebGL: Render<WebGL>;
  renderCanvas: Render<Canvas>;
};

/** How a picture is bent now, and how far its top leans over (radians). */
interface Bent {
  bend: TailBend;
  lean: number;
}
/** Every picture that ever bent. */
const bents = new WeakMap<Phaser.GameObjects.Image, Bent>();

/** Bend `image` as `bend` has it, its top leaning `lean` over to our right
 *  (radians): 0 holds it straight. */
export function bendPicture(
  image: Phaser.GameObjects.Image,
  bend: TailBend,
  lean: number,
) {
  const bent = bents.get(image);
  if (bent) Object.assign(bent, { bend, lean });
  else if (lean) {
    bents.set(image, { bend, lean });
    drawBent(image as Picture);
  }
}
/** Bend `twin`, which is drawn over `image` and the same size, as that is. */
export function bendLike(
  twin: Phaser.GameObjects.Image,
  image: Phaser.GameObjects.Image,
) {
  const bent = bents.get(image);
  if (bent) bendPicture(twin, bent.bend, bent.lean);
}

/** How far aside the bend has a point of `image` so far `under` its joint, both
 *  in the picture's own units. (`size`: for a test's image, which has none.) */
export function bentAside(
  image: Phaser.GameObjects.Image,
  under: number,
  size: { height: number; originY: number } = image,
) {
  const bent = bents.get(image);
  if (!bent?.lean) return 0;
  const { height, originY } = size;
  return bent.lean * height * pushedAside(bent.bend, originY + under / height);
}

/** From here on `image` is drawn as `bends` has it. */
function drawBent(image: Picture) {
  const { renderWebGL, renderCanvas } = image;
  // (Made once it is drawn so, by the renderer that does.)
  let placed: ReturnType<typeof placer> | undefined;
  const place: ReturnType<typeof placer> = (...seen) =>
    (placed ??= placer(image))(...seen);
  image.renderWebGL = (renderer, src, camera, parent) => {
    const bent = bents.get(src);
    if (!bent?.lean)
      return renderWebGL.call(src, renderer, src, camera, parent);
    camera.addToRenderList(src);
    batchStrips(renderer, src, place(src, camera, parent), camera.alpha, bent);
  };
  image.renderCanvas = (renderer, src, camera, parent) => {
    const bent = bents.get(src),
      copy = bent?.lean ? copyOf(src, bent) : undefined;
    if (!copy) return renderCanvas.call(src, renderer, src, camera, parent);
    camera.addToRenderList(src);
    const g = renderer.currentContext,
      { resolution } = src.frame.source,
      left = -src.width * jointX(src) - copy.room / resolution;
    g.save();
    place(src, camera, parent).setToContext(g);
    g.globalCompositeOperation = renderer.blendModes[
      src.blendMode as number
    ] as GlobalCompositeOperation;
    g.globalAlpha = camera.alpha * src.alpha;
    g.drawImage(
      copy.sheet,
      0,
      0,
      copy.wide,
      copy.h,
      left,
      -src.height * src.originY,
      copy.wide / resolution,
      copy.h / resolution,
    );
    g.restore();
  };
}

/** Its bent copy (pixels of its texture). */
function copyOf({ frame, flipX }: Picture, { bend, lean }: Bent) {
  const { x, y } = frame.canvasData as { x: number; y: number };
  return bentCopy(
    {
      image: frame.source.image as CanvasImageSource,
      x,
      y,
      w: frame.cutWidth,
      h: frame.cutHeight,
    },
    bend,
    lean,
    { mirrored: flipX },
  );
}

/** Where across the picture its joint is, 0 to 1, as it is seen. (showTexture
 *  moves a mirrored one's origin by what Phaser's own mirroring is off.) */
const jointX = ({ flipX, originX, frame }: Picture) =>
  originX - (flipX ? frame.source.resolution - 1 : 0);

/** Puts a picture, turned and sized, where the camera sees it, as Phaser does
 *  for one that is drawn straight. */
function placer(image: Picture) {
  const view = image.getLocalTransformMatrix(),
    own = image.getLocalTransformMatrix(),
    seen = image.getLocalTransformMatrix();
  return (src: Picture, camera: Camera, parent?: Matrix) => {
    own.applyITRS(src.x, src.y, src.rotation, src.scaleX, src.scaleY);
    view.copyFrom((camera as unknown as { matrix: Matrix }).matrix);
    const scrollX = camera.scrollX * src.scrollFactorX,
      scrollY = camera.scrollY * src.scrollFactorY;
    if (parent) view.multiplyWithOffset(parent, -scrollX, -scrollY);
    else {
      own.e -= scrollX;
      own.f -= scrollY;
    }
    view.multiply(own, seen);
    return seen;
  };
}

/** `tint` with its opacity, as the multi pipeline reads it. */
const withAlpha = (tint: number, alpha: number) =>
  (((Math.round(Math.min(1, Math.max(0, alpha)) * 255) & 255) << 24) | tint) >>>
  0;

/** The strips, in the batch the straight picture would be in. */
function batchStrips(
  renderer: WebGL,
  src: Picture,
  at: Matrix,
  alpha: number,
  { bend, lean }: Bent,
) {
  const pipeline = renderer.pipelines.set(
      src.pipeline,
      src,
    ) as Phaser.Renderer.WebGL.Pipelines.MultiPipeline,
    { frame, width, height } = src,
    left = -width * jointX(src),
    [u0, u1] = src.flipX ? [frame.u1, frame.u0] : [frame.u0, frame.u1],
    tint = withAlpha(src.tintTopLeft, alpha * src.alpha);
  renderer.pipelines.preBatch(src);
  let unit = pipeline.setGameObject(src, frame);
  // The upper edge of the strip: its left end, its right end, its row.
  let y = -height * src.originY,
    x = left + lean * height * pushedAside(bend, 0),
    v = frame.v0;
  for (let i = 1; i <= STRIPS; i++) {
    const row = i / STRIPS,
      nextY = height * (row - src.originY),
      nextX = left + lean * height * pushedAside(bend, row),
      nextV = frame.v0 + (frame.v1 - frame.v0) * row;
    const flushed = pipeline.batchQuad(
      src,
      at.getX(x, y),
      at.getY(x, y),
      at.getX(nextX, nextY),
      at.getY(nextX, nextY),
      at.getX(nextX + width, nextY),
      at.getY(nextX + width, nextY),
      at.getX(x + width, y),
      at.getY(x + width, y),
      u0,
      v,
      u1,
      nextV,
      tint,
      tint,
      tint,
      tint,
      src.tintFill,
      frame.glTexture,
      unit,
    );
    if (flushed) unit = pipeline.setGameObject(src, frame);
    [x, y, v] = [nextX, nextY, nextV];
  }
  renderer.pipelines.postBatch(src);
}
