// One champion's real rig, stepped through every move at 60 frames a second,
// with a way to ask which drawn part covers a point. It asks the parts' own
// textures, so fades, particles and glows change nothing. What the checks of
// a champion in motion share (neck-gaps.ts, tail-flame.ts).
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { FighterRig } from "../../../apps/client/src/animation/rig";
import {
  rigAssets,
  rigKey,
  rigPoint,
  skinSuffix,
} from "../../../apps/client/src/animation/assets";
import { emptyArt } from "../../../apps/client/src/animation/empty-art";
import { mirroredArt } from "../../../apps/client/src/animation/mirrored-art";
import type { AnimationState } from "../../../apps/client/src/animation/controller";
import type { Part, SkinLook } from "../../../apps/client/src/creature-design";
import { ANGLE } from "./champion-moves";

export type View = keyof typeof ANGLE;
export const VIEWS = Object.keys(ANGLE) as View[];
export type Point = readonly [x: number, y: number];
type Image = Phaser.GameObjects.Image;

/** A pose held for a time, or a move triggered in it, with its length (ms). */
interface Act {
  move: string;
  ms: number;
  trigger?: AnimationState;
  pose?: Partial<Record<"dash" | "jump" | "greet" | "victory", boolean>> & {
    speed?: number;
    hp?: number;
  };
}
const CASTS = [
  ["basic", 220],
  ["skill0", 360],
  ["skill1", 360],
  ["skill2", 360],
  ["skill3", 650],
] as const;
const RUN = 260;
const ACTS: readonly Act[] = [
  { move: "idle", ms: 1500 },
  { move: "walk", ms: 700, pose: { speed: 60 } },
  { move: "run", ms: 700, pose: { speed: RUN } },
  ...CASTS.flatMap(([trigger, ms]) => [
    { move: trigger, ms, trigger },
    { move: `${trigger}, running`, ms, trigger, pose: { speed: RUN } },
  ]),
  { move: "dash", ms: 350, pose: { dash: true, speed: RUN } },
  { move: "jump", ms: 700, pose: { jump: true } },
  { move: "land", ms: 250, trigger: "land" },
  { move: "hurt", ms: 300, trigger: "hurt" },
  { move: "defeat", ms: 1500, pose: { hp: 0 } },
  { move: "wave", ms: 2400, pose: { greet: true } },
  { move: "victory", ms: 2800, pose: { victory: true } },
];
/** After a move, the way back to rest. */
const SETTLE = 250;
/** A pixel covers from this alpha on. */
const SOLID = 128;

interface Alpha {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
const alphaOf = (image: Image): Alpha => {
  const { width, height } = image.frame;
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image.frame.source.image as CanvasImageSource, 0, 0);
  return {
    width,
    height,
    data: context.getImageData(0, 0, width, height).data,
  };
};
/** Where an offset from a part's joint (texture pixels) lies in the rig. */
const placed = (image: Image, [dx, dy]: Point): Point => {
  const cos = Math.cos(image.rotation),
    sin = Math.sin(image.rotation),
    x = dx * image.scaleX,
    y = dy * image.scaleY;
  return [image.x + x * cos - y * sin, image.y + x * sin + y * cos];
};
const covers = (image: Image, { width, height, data }: Alpha, at: Point) => {
  const cos = Math.cos(image.rotation),
    sin = Math.sin(image.rotation),
    x = at[0] - image.x,
    y = at[1] - image.y;
  const px = (x * cos + y * sin) / image.scaleX + image.originX * width,
    py = Math.floor(
      (y * cos - x * sin) / image.scaleY + image.originY * height,
    ),
    column = Math.floor(image.flipX ? width - px : px);
  return (
    column >= 0 &&
    column < width &&
    py >= 0 &&
    py < height &&
    data[(py * width + column) * 4 + 3] >= SOLID
  );
};

/** One moment of a move, for a check to look at. */
export interface Moment {
  view: View;
  move: string;
  /** Since the move began (ms). */
  at: number;
  /** Where a point of a part's art (200×190) lies in the rig now. */
  where(part: Part, art: Point): Point;
  /** Whether a drawn part covers a point of the rig; `over`: one above it. */
  covered(at: Point, over?: Part): boolean;
}

/** Shows `visit` every moment of every move, in the views asked for. */
export async function everyMoment(
  id: CharacterId,
  look: SkinLook | null,
  views: readonly View[],
  visit: (moment: Moment) => void,
) {
  const assets = rigAssets(id, look),
    suffix = skinSuffix(id, look);
  const scene = await new Promise<Phaser.Scene>((ready) => {
    new Phaser.Game({
      type: Phaser.CANVAS,
      width: 8,
      height: 8,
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
  scene.game.loop.sleep();
  const alphas = new Map<string, Alpha>();
  const drawn = (image: Image) => {
    const { key } = image.texture;
    let alpha = alphas.get(key);
    if (!alpha) alphas.set(key, (alpha = alphaOf(image)));
    return alpha;
  };
  for (const view of views)
    for (const { move, ms, trigger, pose = {} } of ACTS) {
      const rig = new FighterRig(scene, id, assets);
      const images = (rig as unknown as { images: Map<Part, Image> }).images;
      const where = (part: Part, [artX, artY]: Point) => {
        const key = rigKey(id, view, part, suffix);
        const joint =
          assets.find((a) => a.key === key) ??
          mirroredArt.get(key) ??
          emptyArt.get(key)!;
        // Facing right is the left drawing mirrored; so is a tail from behind.
        const mirrored = view === "right" || (view === "up" && part === "tail");
        const { x, y } = rigPoint(part, mirrored ? 200 - artX : artX, artY);
        // The rig draws at half the art's size.
        return placed(images.get(part)!, [
          (x - joint.x) / 0.5,
          (y - joint.y) / 0.5,
        ]);
      };
      const covered = (at: Point, over?: Part) => {
        const above = over ? rig.root.getIndex(images.get(over)!) : -1;
        return [...images.values()].some(
          (image) =>
            image.visible &&
            rig.root.getIndex(image) > above &&
            covers(image, drawn(image), at),
        );
      };
      const start = 5000;
      if (trigger) rig.trigger(trigger, start, ms);
      for (let now = start; now <= start + ms + SETTLE; now += 1000 / 60) {
        // Fallen, a champion stays down: nothing after it to settle into.
        const posed = now <= start + ms || pose.hp === 0;
        rig.render(
          {
            hp: CHARACTERS[id].health,
            speed: 0,
            angle: ANGLE[view],
            dash: false,
            jump: false,
            skin: look,
            greet: false,
            victory: false,
            ...(posed ? pose : {}),
          },
          0,
          0,
          now,
          1,
          false,
        );
        visit({ view, move, at: Math.round(now - start), where, covered });
      }
      rig.destroy();
    }
  scene.game.destroy(true);
}
