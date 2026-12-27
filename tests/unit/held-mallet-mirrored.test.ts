import { describe, expect, it, vi } from "vitest";
import { artOrigins, putAwayKey } from "../../apps/client/src/animation/assets";
import { HeldMallet } from "../../apps/client/src/animation/held-mallet";
import { TwinOrder } from "../../apps/client/src/animation/twin-order";
import { fakeChildren } from "./fake-children";
import { fakeObject } from "./fake-object";

/**
 * A tailored costume facing right shows the picture of its left side,
 * mirrored, about a pivot of its own. After a blow the arm turned about the
 * left side's pivot: the paw lay behind the back, the mallet's head on the
 * belly (26 Dec 2026).
 */
vi.mock("phaser", () => ({ default: {} }));

const KEY = "arm-of-the-left-side",
  LEFT_PIVOT = [0.2, 0.3] as const,
  MIRRORED_PIVOT = [0.8, 0.3] as const;

/** A rig image: a new texture brings its own pivot (rig-textures.ts). */
function image(key: string) {
  const own: Record<string, any> = { texture: { key }, flipX: false };
  const object = fakeObject(own);
  own.setTexture = (next: string) => {
    own.texture = { key: next };
    [own.originX, own.originY] = artOrigins.get(next)!;
    return object;
  };
  own.setOrigin = (x: number, y: number) => {
    [own.originX, own.originY] = [x, y];
    return object;
  };
  own.setFlipX = (flipX: boolean) => {
    own.flipX = flipX;
    return object;
  };
  return object;
}
const seat = (it: any) => [it.originX, it.originY, it.flipX];

function mirroredArm() {
  for (const key of [KEY, putAwayKey(KEY)])
    artOrigins.set(key, [...LEFT_PIVOT]);
  const arm = image(KEY)
      .setOrigin(...MIRRORED_PIVOT)
      .setFlipX(true),
    made: any[] = [],
    body: any = fakeObject({ ...fakeChildren() });
  body.add(arm);
  const scene: any = {
    textures: { exists: () => true },
    add: {
      image: (_x: number, _y: number, key: string) =>
        made[made.push(image(key)) - 1],
    },
  };
  const mallet = new HeldMallet(scene, arm, new TwinOrder(body));
  return {
    arm,
    made,
    frames: (swinging: boolean, count: number) => {
      for (let i = 0; i < count; i++) mallet.show(KEY, swinging, 16);
    },
  };
}

describe("a mirrored arm whose mallet is put away", () => {
  it("keeps its pivot and its side through the blow and after it", () => {
    const { arm, frames } = mirroredArm();
    frames(true, 10);
    expect(arm.texture.key).toBe(putAwayKey(KEY));
    expect(seat(arm)).toEqual([...MIRRORED_PIVOT, true]);
    frames(false, 10);
    expect(arm.texture.key).toBe(KEY);
    expect(seat(arm)).toEqual([...MIRRORED_PIVOT, true]);
  });

  it("fades its mallet out in the same place", () => {
    const { made, frames } = mirroredArm();
    frames(true, 2);
    expect(made).toHaveLength(1);
    expect(seat(made[0])).toEqual([...MIRRORED_PIVOT, true]);
  });

  it("fades it on the other side once the arm has turned round", () => {
    const { arm, made, frames } = mirroredArm();
    frames(true, 2);
    arm.setFlipX(false).setOrigin(...LEFT_PIVOT);
    frames(true, 1);
    expect(seat(made[0])).toEqual([...LEFT_PIVOT, false]);
  });
});
