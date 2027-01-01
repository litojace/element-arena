import type { CharacterId } from "@arena/shared";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type {
  AnimationPose,
  AnimationState,
} from "../../apps/client/src/animation/controller";

import type { SkinLook } from "../../apps/client/src/creature-design";

/**
 * A call a rig made on a graphics object: its name, what it passed and the
 * depth of the layer it drew on.
 */
export type Drawn = readonly [name: string, args: number[], depth: number];

/** A light at its hand, as shown after a frame (animation/cast-light-images.ts). */
export interface ShownLight {
  kind: string;
  color: number;
  x: number;
  y: number;
  scale: number;
  alpha: number;
  depth: number;
}
const LIGHT = /^cast-light-(\w+)-([0-9a-f]+)$/;

/** What a Phaser object answers through its class: a copy of it lacks these. */
const ACCESSORS = new Set<PropertyKey>([
  "rotation",
  "scaleX",
  "scaleY",
  "alpha",
  "depth",
  "visible",
]);
/** Just enough of a Phaser object for a rig to pose it or draw with it. */
function fakeObject(calls?: Drawn[]) {
  const own: Record<string, unknown> = {
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    alpha: 1,
    visible: true,
    depth: 0,
    texture: { key: "" },
    list: [],
    frame: { source: { resolution: 1 } },
  };
  const object: any = new Proxy(own, {
    ownKeys: () => Reflect.ownKeys(own).filter((key) => !ACCESSORS.has(key)),
    set: (_, name: string, value) => {
      own[name] = value;
      return true;
    },
    get: (_, name: string) => {
      if (name in own) return own[name];
      if (name === "setFrame" || name === "then") return undefined;
      return (...args: any[]) => {
        calls?.push([name, args, own.depth as number]);
        if (name === "setPosition") [own.x, own.y] = args;
        if (name === "setRotation") own.rotation = args[0];
        if (name === "setAngle") own.rotation = (args[0] * Math.PI) / 180;
        if (name === "setAlpha") own.alpha = args[0];
        if (name === "setDepth") own.depth = args[0];
        if (name === "setVisible") own.visible = args[0];
        if (name === "setTexture") own.texture = { key: args[0] };
        if (name === "setFlipX") own.flipX = args[0];
        if (name === "setOrigin") [own.originX, own.originY] = args;
        if (name === "setScale")
          [own.scaleX, own.scaleY] = [args[0], args[1] ?? args[0]];
        return object;
      };
    },
  });
  return object;
}

/** A Phaser scene that only remembers what a rig asks of it. */
export function fakeScene(loaded: (key: string) => boolean = () => true) {
  const images: any[] = [],
    drawn: Drawn[] = [],
    body = fakeObject();
  const scene: any = {
    time: { now: 0 },
    textures: { exists: loaded },
    add: {
      container: () => body,
      graphics: () => fakeObject(drawn),
      image: (x: number, y: number, key: string) => {
        const image = fakeObject().setPosition(x, y).setTexture(key);
        images.push(image);
        return image;
      },
    },
  };
  return { scene, images, drawn, body };
}

const REST: AnimationPose = {
  hp: 100,
  speed: 0,
  angle: Math.PI / 2,
  dash: false,
  jump: false,
};
/**
 * A champion's rig without Phaser, standing at (200, 174), with the textures
 * of `skin` loaded too for a pose that wears it.
 */
export function fakeRig(id: CharacterId, skin?: SkinLook) {
  // Made anew: a test changes how a champion is drawn between two rigs.
  const assets = rigAssets(id, null, ["up", "down", "left", "right"]),
    worn = skin ? rigAssets(id, skin) : [],
    loaded = new Set([...assets, ...worn].map(({ key }) => key));
  const { scene, images, drawn, body } = fakeScene(
    // A light's pictures are painted with the rig: there is no canvas here.
    (key) => loaded.has(key) || LIGHT.test(key),
  );
  const rig = new FighterRig(scene, id, assets);
  return {
    rig,
    /** The depth its body is drawn at: effects under it are behind it. */
    depth: () => body.depth as number,
    /** The lights at its hand in the last frame. */
    lights: (): ShownLight[] =>
      images.flatMap((i) => {
        const [, kind, color] = LIGHT.exec(i.texture.key) ?? [];
        if (!kind || !i.visible || !i.alpha) return [];
        const { x, y, scaleX: scale, alpha, depth } = i;
        return [
          { kind, color: parseInt(color, 16), x, y, scale, alpha, depth },
        ];
      }),
    /** The part whose texture's name holds this. */
    part: (name: RegExp) => images.find((i) => name.test(i.texture.key))!,
    /** What it drew, live, in the frame rendered at `now` (ms), at a
     *  strength (1: whole). */
    frame(
      now: number,
      pose: Partial<AnimationPose> = {},
      strength = 1,
    ): Drawn[] {
      drawn.length = 0;
      rig.render({ ...REST, ...pose }, 200, 174, now, strength, false);
      return [...drawn];
    },
    start: (move: AnimationState, now: number) =>
      rig.controller.trigger(move, now),
  };
}
