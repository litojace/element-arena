/**
 * In the harness page: keeps, as a rig is put away, how low each of its parts
 * comes (ground-lines.ts asks for it).
 */
import { FighterRig } from "../../apps/client/src/animation/rig";
import { pivotOf } from "../../apps/client/src/animation/rig-textures";

/** One picture of a rig: how low it comes, and where (rig units from the
 *  rig's own point, down and right). `level` is its place in the drawing
 *  order, the nearest last. */
export interface Low {
  part: string;
  low: number;
  x: number;
  level: number;
}
export const kept: Low[][] = [];

/** Enough to tell half a rig unit. */
const SAMPLES = 160;
const SOLID = 128;

/** The lowest solid row of a picture, seen in the world. */
function lowest(image: any) {
  const { frame, width, height, flipX } = image,
    [pivotX, pivotY] = pivotOf(image),
    w = SAMPLES,
    h = Math.max(1, Math.round((SAMPLES * height) / width)),
    canvas = Object.assign(document.createElement("canvas"), {
      width: w,
      height: h,
    }),
    g = canvas.getContext("2d")!;
  g.drawImage(frame.source.image, 0, 0, w, h);
  const { data } = g.getImageData(0, 0, w, h),
    world = image.getWorldTransformMatrix();
  let low = { x: 0, y: -Infinity };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3]! < SOLID) continue;
      const u = (x + 0.5) / w,
        at = world.transformPoint(
          ((flipX ? 1 - u : u) - pivotX) * width,
          ((y + 1) / h - pivotY) * height,
        );
      if (at.y > low.y) low = { x: at.x, y: at.y };
    }
  return low;
}

export function keepGrounds() {
  const { destroy, render } = FighterRig.prototype,
    asked = new WeakMap<object, { x: number; y: number; zoom: number }>();
  FighterRig.prototype.render = function (this: any, ...how: any) {
    const [, x, y] = how;
    asked.set(this, { x, y, zoom: Math.abs(this.root.scaleY) });
    return render.apply(this, how);
  };
  FighterRig.prototype.destroy = function (this: any) {
    const own = asked.get(this);
    if (own) {
      const named = (pictures: Iterable<[string, unknown]> = [], how = "") =>
          [...pictures].map(([part, image]) => [image, part + how] as const),
        names = new Map<unknown, string>([
          ...named(this.images),
          ...named(this.seatedLegs?.pictures, " (seated)"),
          ...named(this.huggingArms?.pictures, " (hugging)"),
        ]);
      kept.push(
        this.root.list.flatMap((image: any, level: number) => {
          if (!image.visible || image.alpha < 0.5 || !image.frame?.source)
            return [];
          const { x, y } = lowest(image);
          if (!Number.isFinite(y)) return [];
          return [
            {
              part: names.get(image) ?? image.texture.key,
              low: (y - own.y) / own.zoom,
              x: (x - own.x) / own.zoom,
              level,
            },
          ];
        }),
      );
    }
    return destroy.call(this);
  };
}
