import { describe, expect, it, vi } from "vitest";
import { HOVERING } from "../../apps/client/src/creature-design";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { CHARACTERS, type CharacterId } from "@arena/shared";

vi.mock("phaser", () => ({ default: {} }));
/** What the rig hands to the skin effects, frame by frame. */
const handed: { headY: number; headRestY?: number; sc: number }[] = [];
vi.mock("../../apps/client/src/skins/skin-fx", async (actual) => ({
  ...(await actual<object>()),
  drawSkinFx: (ctx: { headY: number; headRestY?: number; sc: number }) =>
    handed.push({ headY: ctx.headY, headRestY: ctx.headRestY, sc: ctx.sc }),
}));

/** Just enough of a Phaser image for the rig to pose its parts. */
class Image {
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

/**
 * The head top at rest that the rig hands the skin effects (headRestY), and
 * the frame's own head top (headY), over several idle seconds in a
 * Goldmend III look facing the camera.
 */
/** An Image that answers any other Phaser call by returning itself. */
const part = () => {
  const image: Image = new Proxy(new Image(), {
    get: (t, k) => (k in t ? (t as any)[k] : () => image),
  });
  return image;
};
function restAndMoving(id: CharacterId) {
  const graphics: any = new Proxy({}, { get: () => () => graphics });
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => part(),
      graphics: () => graphics,
      image: (x: number, y: number, key: string) =>
        part().setPosition(x, y).setTexture(key),
    },
  };
  const skin = { skin: `${id}-goldmend`, stage: 3 };
  const rig = new FighterRig(scene as any, id, rigAssets(id, skin));
  (rig as any).tiltAt = Infinity;
  const pose: AnimationPose = {
    hp: 100,
    speed: 0,
    angle: Math.PI / 2,
    dash: false,
    jump: false,
    skin,
  };
  handed.length = 0;
  for (let frame = 0; frame < 600; frame++)
    rig.render(pose, 200, 174, 50_000 + frame * 16, 1, false);
  return handed.slice();
}

describe("the head at rest handed to the skin effects", () => {
  // The Goldmend halo stands on the head at rest where the Void Knights'
  // seal rides the moving head (owner, 15 Dec: "y như void luôn"). The two
  // agree on average: a floating champion's rest head is at its hover
  // height, not on the ground (it sat 3 to 8 units low before).
  it.each(Object.keys(CHARACTERS) as CharacterId[])(
    "%s: the head at rest is the moving head's average height",
    (id) => {
      const seen = restAndMoving(id);
      expect(seen.length, `${id}: no skin effects drawn`).toBeGreaterThan(0);
      const gap =
        seen.reduce((a, s) => a + (s.headRestY! - s.headY) / s.sc, 0) /
        seen.length;
      const floats = HOVERING.includes(id) ? "floats" : "stands";
      expect(
        Math.abs(gap),
        `${id} (${floats}) rest vs moving, rig units`,
      ).toBeLessThan(1.5);
    },
  );
});
