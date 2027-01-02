import { describe, expect, it, vi } from "vitest";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { RigImage as Image } from "./rig-stage";

vi.mock("phaser", () => ({ default: {} }));

// The Shop's stage replays a piece when it is pressed again (shop-preview
// replay()). Until 4 Dec 2026 it reset only the rig's controller: the rig
// still remembered the greeting it was in, so a replayed entrance came
// without its burst (Skyfall's column, borealis-entrance; Rainbow's
// sparkles).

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
  frame = { source: { resolution: 1 } };
  setFlipX() {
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
  moveTo() {
    return this;
  }
}

function stage(entrance: string, flags: Partial<AnimationPose> = {}) {
  const graphics: any = new Proxy({}, { get: () => () => graphics });
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => new Image(),
      graphics: () => graphics,
      image: (x: number, y: number, key: string) =>
        new Image().setPosition(x, y).setTexture(key),
    },
  };
  const rig = new FighterRig(scene as any, "voltkit", rigAssets("voltkit"));
  const pose = (greet: boolean): AnimationPose => ({
    hp: 100,
    speed: 0,
    angle: Math.PI / 2,
    dash: false,
    jump: false,
    look: { entrance },
    ambient: false,
    greet,
    ...flags,
  });
  let now = 0;
  /** Plays `ms` of the stage, a frame every 16 ms. */
  const play = (ms: number, greet = true) => {
    for (const end = now + ms; now < end; now += 16)
      rig.render(pose(greet), 200, 200, now, 1);
  };
  /** The burst's particles on the rig now. */
  const burst = () =>
    ((rig as any).particles as { held?: boolean }[]).filter((p) => p.held)
      .length;
  /** Time that passes with the rig not drawn. */
  const wait = (ms: number) => void (now += ms);
  /** Whether its eyes are shut in the frame drawn last. */
  const blinking = () => (rig as any).images.get("eyes").scaleY < 0.1;
  return { rig, play, burst, wait, blinking, rewind: () => (now = 0) };
}

/** The one entrance that still bursts into particles: the others are drawn. */
const BURSTS = "rainbow-entrance";

describe("a replayed entrance bursts again", () => {
  it("throws its stars anew", () => {
    const s = stage(BURSTS);
    s.play(32);
    const first = s.burst();
    expect(first).toBeGreaterThan(0);
    // Pressed again a second and a half in, mid-greeting.
    s.play(1500);
    s.rewind();
    s.rig.restart();
    s.play(32);
    expect(s.burst()).toBe(first);
  });

  it("restarts the greeting itself, not just its clock", () => {
    const s = stage(BURSTS);
    s.play(1500);
    s.rewind();
    // What the stage did before: the controller alone. No new burst.
    s.rig.controller.reset();
    s.play(32);
    const without = s.burst();
    s.play(1500);
    s.rewind();
    s.rig.restart();
    s.play(32);
    expect(s.burst()).toBeGreaterThan(without);
  });

  it("clears the last play's particles", () => {
    const s = stage(BURSTS);
    s.play(200);
    s.rig.restart();
    expect((s.rig as any).particles).toHaveLength(0);
  });
});

// Two flags once shared the name `plain`: Low graphics (fewer extras) and a
// story comic's silhouette (none of the skin's effects). Merged, git saw no
// conflict, and every fighter at Low lost its entrance (22 Dec 2026).
describe("an entrance at Low", () => {
  it("still bursts; a silhouette's doesn't", () => {
    const low = stage(BURSTS, { plain: true });
    low.play(32);
    expect(low.burst()).toBeGreaterThan(0);
    const silhouette = stage(BURSTS, { noEffects: true });
    silhouette.play(32);
    expect(silhouette.burst()).toBe(0);
  });
});

describe("a rig made ahead of being shown", () => {
  it("opens with its eyes open, however long it waited, and still blinks", () => {
    const s = stage("");
    s.wait(20_000);
    s.play(16, false);
    expect(s.blinking()).toBe(false);
    let blinked = false;
    for (let ms = 0; ms < 8000; ms += 16) {
      s.play(16, false);
      blinked ||= s.blinking();
    }
    expect(blinked).toBe(true);
  });
});
