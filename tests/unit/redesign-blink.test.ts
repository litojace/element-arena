import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";

vi.mock("phaser", () => ({ default: {} }));
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

/** Just enough of a Phaser image for the rig to pose its parts. */
const fakeImage = () => {
  const own: Record<string, unknown> = {
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    texture: { key: "" },
  };
  const image: any = new Proxy(own, {
    get: (_, name: string) => {
      if (name in own) return own[name];
      if (name === "setFrame" || name === "then") return undefined;
      return (...args: any[]) => {
        if (name === "setPosition") [own.x, own.y] = args;
        if (name === "setRotation") own.rotation = args[0];
        if (name === "setTexture") own.texture = { key: args[0] };
        if (name === "setScale")
          [own.scaleX, own.scaleY] = [args[0], args[1] ?? args[0]];
        return image;
      };
    },
  });
  return image;
};
/** The eyes' texture and height through one blink, frame by frame. */
function blink(id: CharacterId) {
  const images: any[] = [];
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: fakeImage,
      graphics: fakeImage,
      image: (x: number, y: number, key: string) => {
        const image = fakeImage().setPosition(x, y).setTexture(key);
        images.push(image);
        return image;
      },
    },
  };
  const rig = new FighterRig(scene as any, id, rigAssets(id));
  vi.spyOn(rig as any, "drawEffects").mockImplementation(() => {});
  (rig as any).blinkAt = 50_100;
  const eyes = images.find((i) => /-eyes(-|$)/.test(i.texture.key))!;
  const pose: AnimationPose = {
    hp: 100,
    speed: 0,
    angle: Math.PI / 2,
    dash: false,
    jump: false,
  };
  return Array.from({ length: 24 }, (_, frame) => {
    rig.render(pose, 200, 174, 50_000 + frame * 16, 1, false);
    return { key: eyes.texture.key as string, tall: eyes.scaleY as number };
  });
}

describe("a redesigned champion's blink", () => {
  it.each(IDS)(
    "%s: shows one closed lid, never its eye squashed flat",
    (id) => {
      const today = blink(id);
      expect(today.some((f) => f.tall < 0.1)).toBe(true);
      useRedesign(id, POLISHED[id]!);
      const frames = blink(id);
      const shut = frames.filter((f) => f.tall !== 0.5);
      expect(shut.length).toBe(today.filter((f) => f.tall !== 0.5).length);
      // The happy eyes' arc, turned over: a picture every rig already has.
      for (const f of shut) {
        expect(f.tall).toBe(-0.5);
        expect(f.key).toMatch(/-eyes-happy$/);
      }
      // Open again after it.
      expect(frames.at(-1)).toEqual(frames[0]);
    },
  );
});
