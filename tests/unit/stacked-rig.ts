import type { CharacterId } from "@arena/shared";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import type { SkinLook } from "../../apps/client/src/creature-design";
import { fakeChildren } from "./fake-children";
import { fakeObject } from "./fake-object";

/** The way a champion faces, by the side of it we see. */
export const VIEWS = {
  front: Math.PI / 2,
  left: Math.PI,
  back: -Math.PI / 2,
  right: 0,
};
const REST: AnimationPose = {
  hp: 100,
  speed: 0,
  angle: VIEWS.front,
  dash: false,
  jump: false,
};

/** A rig without Phaser whose body keeps the real order of what it draws:
 *  `list`, from back to front. (fake-rig.ts keeps how each is posed.) */
export function stackedRig(id: CharacterId, skin: SkinLook | null = null) {
  const children = fakeChildren();
  const { list, moves } = children;
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => fakeObject({ ...children }),
      graphics: () => fakeObject(),
      image: (_x: number, _y: number, key: string) =>
        fakeObject({ texture: { key } }),
    },
  };
  const rig = new FighterRig(scene as any, id, rigAssets(id, skin));
  const body = new Set(list);
  let now = 0;
  return {
    rig,
    list,
    moves,
    isPart: (object: unknown) => body.has(object),
    draw: (pose: Partial<AnimationPose> = {}) =>
      rig.render({ ...REST, skin, ...pose }, 200, 174, (now += 16), 1, false),
  };
}
