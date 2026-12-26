// How well a posed rig's limbs stay on its body: for each limb, how much of
// its picture lies on the body or its collar (which Auralynx's head and raised
// arms join), as the rig has turned and moved them. A limb that swings off
// them has none left.
import type Phaser from "phaser";

type Images = Iterable<readonly [string, Phaser.GameObjects.Image]>;
const TORSO = ["body", "scarf"];
const LIMBS = ["head", "armL", "armR", "legL", "legR", "tail"];
/** The drawing board round the feet, in the review's pixels (about 1 a unit). */
const SIDE = 320;

const boards = [0, 1].map(() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIDE;
  return canvas.getContext("2d", { willReadFrequently: true })!;
});

/** The images as the rig poses them, alone on a board with (x, y) in its middle. */
function posed(
  g: CanvasRenderingContext2D,
  images: Phaser.GameObjects.Image[],
  x: number,
  y: number,
) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, SIDE, SIDE);
  for (const image of images) {
    const m = image.getWorldTransformMatrix();
    g.setTransform(m.a, m.b, m.c, m.d, m.e - x + SIDE / 2, m.f - y + SIDE / 2);
    // As Phaser draws a mirrored picture (another view's): turned round in
    // its own frame, the origin staying where it is.
    if (image.flipX) g.scale(-1, 1);
    g.drawImage(
      image.texture.getSourceImage() as CanvasImageSource,
      image.flipX ? image.displayOriginX - image.width : -image.displayOriginX,
      -image.displayOriginY,
    );
  }
  return g.getImageData(0, 0, SIDE, SIDE).data;
}

/** Each drawn limb's overlap with the body and collar, in px² of the review. */
export function limbOverlaps(images: Images, x: number, y: number) {
  const parts = new Map(images);
  const torso = posed(
    boards[0],
    TORSO.flatMap((part) => parts.get(part) ?? []),
    x,
    y,
  );
  const out: Record<string, number> = {};
  for (const limb of LIMBS) {
    const image = parts.get(limb);
    if (!image?.visible) continue;
    const drawn = posed(boards[1], [image], x, y);
    let ink = 0,
      shared = 0;
    for (let i = 3; i < drawn.length; i += 4)
      if (drawn[i] > 128) {
        ink++;
        if (torso[i] > 128) shared++;
      }
    // An empty layer: a limb this view does not show.
    if (ink > 20) out[limb] = shared;
  }
  return out;
}
