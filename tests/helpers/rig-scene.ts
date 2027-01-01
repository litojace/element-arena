import { FighterRig } from "../../apps/client/src/animation/rig";
import type { RigAsset } from "../../apps/client/src/animation/assets";
import type { CharacterId } from "../../packages/shared/src/index";
import { RigImage } from "../unit/rig-stage";

/** A part's copy for the story (seat-cloth.ts): a scene has only those it
 *  was given, a fight none. */
const STORY_COPY = /~(seated|hugging)$/;

/** A real rig on a scene that only keeps its parts, by what they draw. */
export function posedRig(id: CharacterId, assets: RigAsset[]) {
  const graphics: any = new Proxy({}, { get: () => () => graphics });
  const images: RigImage[] = [];
  const scene = {
    time: { now: 0 },
    textures: {
      exists: (key: string) =>
        !STORY_COPY.test(key) || assets.some((a) => a.key === key),
    },
    add: {
      container: () => new RigImage(),
      graphics: () => graphics,
      image: (x: number, y: number, key: string) => {
        const image = new RigImage().setPosition(x, y).setTexture(key);
        images.push(image);
        return image;
      },
    },
  };
  const rig = new FighterRig(scene as any, id, assets);
  (rig as any).drawEffects = () => {};
  const part = (name: string) =>
    images.find((i) => new RegExp(`-${name}(-|$)`).test(i.texture.key))!;
  return { rig, part };
}
