import { FighterRig } from "../../apps/client/src/animation/rig";
import type { RigAsset } from "../../apps/client/src/animation/assets";
import type { CharacterId } from "../../packages/shared/src/index";

/** Just enough of a Phaser image for the rig to pose its parts. */
export class Image {
  x = 0;
  y = 0;
  rotation = 0;
  scaleX = 1;
  scaleY = 1;
  texture = { key: "" };
  setRotation(value: number) {
    this.rotation = value;
    return this;
  }
  setAngle(value: number) {
    return this.setRotation((value * Math.PI) / 180);
  }
  setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
    return this;
  }
  setScale(x: number, y = x) {
    this.scaleX = x;
    this.scaleY = y;
    return this;
  }
  setTexture(key: string) {
    this.texture.key = key;
    return this;
  }
  setOrigin() {
    return this;
  }
  setDepth() {
    return this;
  }
  setVisible() {
    return this;
  }
  setAlpha() {
    return this;
  }
  setTint() {
    return this;
  }
  add() {
    return this;
  }
}

/** A real rig on a scene that only keeps its parts, by what they draw. */
export function posedRig(id: CharacterId, assets: RigAsset[]) {
  const graphics: any = new Proxy({}, { get: () => () => graphics });
  const images: Image[] = [];
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => new Image(),
      graphics: () => graphics,
      image: (x: number, y: number, key: string) => {
        const image = new Image().setPosition(x, y).setTexture(key);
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
