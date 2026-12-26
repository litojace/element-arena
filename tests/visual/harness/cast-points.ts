// Where a champion's limbs end while it casts, measured on the real rig: the
// far end of an arm (with what the paw holds) and of the tail, from the
// pixels of the part drawn at that moment. A weapon drawn from the back has
// its tip read off the rig, as moves read it. For the skill art's authors
// (scripts/champion-redesign/cast-points.ts).
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { FighterRig } from "../../../apps/client/src/animation/rig";
import {
  rigAssets,
  rigKey,
  rigPoint,
} from "../../../apps/client/src/animation/assets";
import type { AnimationState } from "../../../apps/client/src/animation/controller";
import { redesignOf } from "../../../apps/client/src/champion-redesign/registry";
import { LANDMARKS } from "../../../apps/client/src/fx-bits/landmarks";
import { ANGLE } from "./champion-moves";

export type Point = [x: number, y: number];
export type View = keyof typeof ANGLE;
export const LIMBS = ["armL", "armR", "tail"] as const;
export interface CastOrder {
  move: AnimationState;
  /** How long the move lasts, and the moment of it to measure (ms). */
  ms: number;
  at: number;
}
/** Limb ends from the fighter's middle, in court units, y down. */
export type LimbEnds = Partial<Record<(typeof LIMBS)[number] | "blade", Point>>;

/** Ends named by hand (front art, 200×190) where the far end is another. */
export type NamedEnds = Partial<
  Record<View, Partial<Record<(typeof LIMBS)[number], Point>>>
>;

/** A drawn pixel counts from this alpha: a see-through blade does, a glow not. */
const SOLID = 120;
/** The end is the middle of what lies within this many texture pixels of it. */
const END = 5;

/** A part's far end from its joint, in its texture's pixels. */
function farEnd(image: Phaser.GameObjects.Image): Point | undefined {
  const { width, height } = image.frame;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image.frame.source.image as CanvasImageSource, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  const [jx, jy] = [image.originX * width, image.originY * height];
  const solid: Point[] = [];
  let far: Point | undefined,
    most = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < SOLID) continue;
      const point: Point = [image.flipX ? width - x : x, y];
      solid.push(point);
      const from = Math.hypot(point[0] - jx, point[1] - jy);
      if (from > most) [most, far] = [from, point];
    }
  if (!far) return undefined;
  const near = solid.filter(
    ([x, y]) => Math.hypot(x - far![0], y - far![1]) <= END,
  );
  const middle = (axis: 0 | 1) =>
    near.reduce((sum, p) => sum + p[axis], 0) / near.length;
  return [middle(0), middle(1)];
}

export async function castPoints(
  id: CharacterId,
  views: readonly View[],
  orders: readonly CastOrder[],
  scale: number,
  named: NamedEnds = {},
): Promise<Record<View, LimbEnds[]>> {
  const assets = rigAssets(id, null);
  const scene = await new Promise<Phaser.Scene>((ready) => {
    new Phaser.Game({
      type: Phaser.CANVAS,
      width: 64,
      height: 64,
      banner: false,
      audio: { noAudio: true },
      scene: {
        preload(this: Phaser.Scene) {
          for (const { key, url, width, height } of assets)
            this.load.svg(key, url, { width, height });
        },
        create(this: Phaser.Scene) {
          ready(this);
        },
      },
    });
  });
  const ends = (view: View, { move, ms, at }: CastOrder): LimbEnds => {
    const rig = new FighterRig(scene, id, assets);
    rig.root.setScale(scale);
    const start = 5000;
    rig.trigger(move, start, ms);
    for (let now = start; ; now = Math.min(start + at, now + 1000 / 60)) {
      rig.render(
        {
          hp: CHARACTERS[id].health,
          speed: 0,
          angle: ANGLE[view],
          dash: false,
          jump: false,
          skin: null,
          greet: false,
          victory: false,
        },
        0,
        0,
        now,
        1,
        false,
      );
      if (now >= start + at) break;
    }
    const found: LimbEnds = {};
    const images = (
      rig as unknown as { images: Map<string, Phaser.GameObjects.Image> }
    ).images;
    for (const limb of LIMBS) {
      const image = images.get(limb);
      const end = image?.visible && farEnd(image);
      if (!image || !end) continue;
      let dx = (end[0] - image.originX * image.width) * image.scaleX,
        dy = (end[1] - image.originY * image.height) * image.scaleY;
      const point = named[view]?.[limb];
      if (point) {
        const joint = assets.find((a) => a.key === rigKey(id, view, limb))!;
        const { x, y } = rigPoint(limb, ...point);
        [dx, dy] = [
          ((x - joint.x) * image.scaleX) / 0.5,
          ((y - joint.y) * image.scaleY) / 0.5,
        ];
      }
      const cos = Math.cos(image.rotation),
        sin = Math.sin(image.rotation);
      const { root } = rig;
      found[limb] = [
        root.x + (image.x + dx * cos - dy * sin) * root.scaleX,
        root.y + (image.y + dx * sin + dy * cos) * root.scaleY,
      ];
    }
    const blade =
      redesignOf(id)?.backWeapon && rig.partPoint(...LANDMARKS.tidefin.blade);
    if (blade) found.blade = [blade.x, blade.y];
    rig.destroy();
    return found;
  };
  const measured = {} as Record<View, LimbEnds[]>;
  for (const view of views)
    measured[view] = orders.map((order) => ends(view, order));
  scene.game.destroy(true);
  return measured;
}
