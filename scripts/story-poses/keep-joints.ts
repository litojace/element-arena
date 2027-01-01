/**
 * In the harness page: keeps where a rig's joints are as the rig is put away
 * (read-joints.ts asks for it).
 */
import { FighterRig } from "../../apps/client/src/animation/rig";
import { pivotOf } from "../../apps/client/src/animation/rig-textures";
import type { Joints } from "./read-joints";

/** Opaque points of a picture, in its own units from its origin. */
const pointsOf = (image: any) => {
  const [pivotX, pivotY] = pivotOf(image),
    source = image.frame.source.image,
    w = 64,
    h = Math.max(1, Math.round((64 * image.height) / image.width)),
    canvas = Object.assign(document.createElement("canvas"), {
      width: w,
      height: h,
    }),
    g = canvas.getContext("2d")!;
  g.drawImage(source, 0, 0, w, h);
  const a = g.getImageData(0, 0, w, h).data,
    points: [number, number][] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (a[(y * w + x) * 4 + 3] > 128) {
        const u = image.flipX ? 1 - (x + 0.5) / w : (x + 0.5) / w;
        points.push([
          (u - pivotX) * image.width,
          ((y + 0.5) / h - pivotY) * image.height,
        ]);
      }
  return points;
};
const middle = (points: [number, number][]) =>
  [0, 1].map(
    (i) => points.reduce((sum, p) => sum + p[i], 0) / points.length,
  ) as [number, number];

/** How far from its shoulder a paw is that holds something longer, in the
 *  arm's own units: Astrabun's mallet is one picture with its arm. */
const PAW_WITHIN: Partial<Record<string, number>> = { astrabun: 34 };

/** The rigs' joints since `keepJoints`, the latest last. */
export const kept: Joints[] = [];

export function keepJoints() {
  const { destroy, render } = FighterRig.prototype;
  // Its root sinks and squashes with a pose: joints are measured from the
  // point and at the size it was asked to be drawn at.
  const asked = new WeakMap<object, { x: number; y: number; zoom: number }>();
  FighterRig.prototype.render = function (this: any, ...how: any) {
    const [, x, y] = how;
    asked.set(this, { x, y, zoom: this.root.scaleY });
    return render.apply(this, how);
  };
  FighterRig.prototype.destroy = function (this: any) {
    const own = asked.get(this);
    if (!own) return destroy.call(this);
    const to = (image: any, [x, y]: [number, number]) => {
        const at = image.getWorldTransformMatrix().transformPoint(x, y);
        return [(at.x - own.x) / own.zoom, (at.y - own.y) / own.zoom] as [
          number,
          number,
        ];
      },
      round = (image: any) => {
        const p = pointsOf(image).map((q) => to(image, q)),
          xs = p.map((q) => q[0]),
          ys = p.map((q) => q[1]),
          [l, r, t, b] = [
            Math.min(...xs),
            Math.max(...xs),
            Math.min(...ys),
            Math.max(...ys),
          ];
        return {
          x: (l + r) / 2,
          y: (t + b) / 2,
          rx: (r - l) / 2,
          ry: (b - t) / 2,
        };
      },
      limb = (part: string, image: any) => {
        // The paw or foot is the quarter farthest from the joint.
        const far = (p: [number, number]) => Math.hypot(...p),
          within = PAW_WITHIN[this.character] ?? Infinity,
          p = pointsOf(image)
            .filter((q) => far(q) < within)
            .sort((a, b) => far(b) - far(a));
        return {
          part,
          joint: to(image, [0, 0]),
          end: to(image, middle(p.slice(0, Math.ceil(p.length / 4)))),
        };
      },
      shown = (own: any, over?: any) => (over?.visible ? over : own),
      of = (part: string) => this.images.get(part);
    kept.push({
      body: round(of("body")),
      head: round(of("head")),
      limbs: [
        ...["armL", "armR"]
          .filter((a) => !this.empty.has(a))
          .map((a) => limb(a, shown(of(a), this.huggingArms?.pictures.get(a)))),
        ...["legL", "legR"].map((l) =>
          limb(l, shown(of(l), this.seatedLegs?.pictures.get(l))),
        ),
      ],
    });
    return destroy.call(this);
  };
}
