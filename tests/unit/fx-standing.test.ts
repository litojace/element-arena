import { describe, expect, it, vi } from "vitest";
import { fxGroundY } from "../../apps/client/src/skins/fx-ground";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { haloCentre } from "../../apps/client/src/skins/goldmend-fx";
import { signatureBody } from "../../apps/client/src/skins/epic-signature-fx";
import { HOVERING } from "../../apps/client/src/creature-design";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { fakeChildren } from "./fake-children";

vi.mock("phaser", () => ({ default: {} }));
/** What the rig hands to the skin effects, frame by frame. */
const handed: {
  headY: number;
  standing: number;
  ground: number;
  sc: number;
  halo: number;
  body: number;
}[] = [];
vi.mock("../../apps/client/src/skins/skin-fx", async (actual) => ({
  ...(await actual<object>()),
  drawSkinFx: (ctx: FxContext) =>
    handed.push({
      headY: ctx.headY,
      standing: ctx.standing!,
      ground: fxGroundY(ctx),
      sc: ctx.sc,
      halo: haloCentre(ctx).y,
      body: signatureBody(ctx, fxGroundY(ctx)).body,
    }),
}));

/** Just enough of a Phaser image for the rig to pose its parts. */
class Image {
  x = 0;
  y = 0;
  rotation = 0;
  scaleX = 1;
  scaleY = 1;
  texture = { key: "" };
  // (Never mirrored: what the rig reads to turn a light as its part.)
  flipX = false;
  originX = 0;
  originY = 0;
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
 * How tall the champion stands, as the rig hands it to the skin effects
 * (`standing`), and the frame's own ground and head top (headY), over
 * several idle seconds in a Goldmend III look facing the camera; `lift`
 * raises the fighter off its ground, as a jump in a match does.
 */
/** An Image that answers any other Phaser call by returning itself. */
const part = () => {
  const image: Image = new Proxy(new Image(), {
    get: (t, k) => (k in t ? (t as any)[k] : () => image),
  });
  return image;
};
function standingAndMoving(id: CharacterId, lift = 0, groundY?: number) {
  const graphics: any = new Proxy({}, { get: () => () => graphics });
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => Object.assign(part(), fakeChildren()),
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
    rig.render(pose, 200, 174 - lift, 50_000 + frame * 16, 1, false, groundY);
  return handed.slice();
}

describe("how tall a champion stands, handed to the skin effects", () => {
  // Pieces worn on the back (a Legendary's banner, a Goldmend's halo) hang
  // from the moving head and follow the body (owner, 16 Dec); the height
  // they hang by is taken at rest. It matches the moving head on average:
  // a floating champion at its hover height, not on the ground.
  it.each(Object.keys(CHARACTERS) as CharacterId[])(
    "%s: the height at rest is the moving head's average height",
    (id) => {
      const seen = standingAndMoving(id);
      expect(seen.length, `${id}: no skin effects drawn`).toBeGreaterThan(0);
      const gap =
        seen.reduce((a, s) => a + (s.ground - s.headY - s.standing) / s.sc, 0) /
        seen.length;
      const floats = HOVERING.includes(id) ? "floats" : "stands";
      expect(
        Math.abs(gap),
        `${id} (${floats}) rest vs moving, rig units`,
      ).toBeLessThan(1.5);
      // It holds still as the fighter bobs: a measure, not a place.
      const spread =
        Math.max(...seen.map((s) => s.standing)) -
        Math.min(...seen.map((s) => s.standing));
      expect(spread / seen[0].sc, `${id} height wobbles`).toBeLessThan(0.01);
    },
  );

  it("stays the same height in a jump, while the head rises", () => {
    const ground = standingAndMoving("pyranda"),
      lifted = standingAndMoving("pyranda", 40, ground[0].ground);
    expect(lifted[0].standing).toBeCloseTo(ground[0].standing, 6);
    expect(lifted[0].ground).toBeCloseTo(ground[0].ground, 6);
    expect(ground[0].headY - lifted[0].headY).toBeCloseTo(40, 0);
  });

  it("puts the back pieces on the moving body, as the Void seal rides it", () => {
    // owner, 16 Dec: the Goldmend halo stayed in one spot while the
    // champion acted, where the Void Knights' seal moved with it. Over an
    // idle bob and in a jump, the halo's centre and a Legendary's body line
    // move exactly as the head does.
    const idle = standingAndMoving("voltkit");
    const heads = idle.map((s) => s.headY);
    expect(Math.max(...heads) - Math.min(...heads)).toBeGreaterThan(0.5);
    for (const s of idle) {
      expect(s.halo - s.headY).toBeCloseTo(idle[0].halo - idle[0].headY, 6);
      expect(s.body - s.headY).toBeCloseTo(idle[0].body - idle[0].headY, 6);
    }
    const lifted = standingAndMoving("voltkit", 40, idle[0].ground);
    expect(idle[0].body - lifted[0].body).toBeCloseTo(
      idle[0].headY - lifted[0].headY,
      6,
    );
  });
});
