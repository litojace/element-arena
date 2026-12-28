import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CAMERA_PUSH,
  PushMotion,
  pushCamera,
} from "../../apps/client/src/battle/camera-push";

/** The owner's Moto in landscape (CSS px), at 60 frames a second. */
const WIDTH = 965,
  FRAME = 1000 / 60;
type Offset = { x: number; y: number };
/** Every frame's offset (CSS px) for `ms`, with pushes given on the way. */
function play(ms: number, act: (m: PushMotion, now: number) => void) {
  const m = new PushMotion(),
    out: Offset[] = [{ x: 0, y: 0 }];
  for (let now = 0; now < ms; now += FRAME) {
    act(m, now);
    m.step(FRAME);
    out.push({ x: m.offset.x * WIDTH, y: m.offset.y * WIDTH });
  }
  return out;
}
const jumps = (o: Offset[]) =>
  o.slice(1).map((p, i) => Math.hypot(p.x - o[i].x, p.y - o[i].y));
const size = (o: Offset[]) => Math.max(...o.map((p) => Math.hypot(p.x, p.y)));

describe("the camera's push", () => {
  it("goes out once and eases back, with no jump from frame to frame", () => {
    for (const intensity of [0.001, 0.0025, 0.004, 0.01]) {
      const o = play(500, (m, now) => now === 0 && m.push(140, intensity));
      expect(Math.max(...jumps(o))).toBeLessThan(2.5);
      expect(o.at(-1)).toEqual({ x: 0, y: 0 });
      // One way and back: it turns once, where a shake turns every frame.
      const d = o.slice(1).map((p, i) => p.y - o[i].y);
      const turns = d.filter((v, i) => i > 0 && v * d[i - 1] < 0).length;
      expect(turns).toBe(1);
    }
  });
  it("still lands: a hit moves the picture about 5 px on a phone", () => {
    const o = play(400, (m, now) => now === 0 && m.push(80, 0.0025));
    expect(size(o)).toBeGreaterThan(4);
    expect(size(o)).toBeLessThanOrEqual(WIDTH * CAMERA_PUSH.live + 0.01);
  });
  it("caps every hit and skill alike, and lets an ultimate go further, no faster", () => {
    const skill = play(600, (m, now) => now === 0 && m.push(360, 0.01));
    expect(size(skill)).toBeLessThanOrEqual(WIDTH * CAMERA_PUSH.live + 0.01);
    const ult = play(
      600,
      (m, now) => now === 0 && m.push(260, 0.006, { strong: true }),
    );
    expect(size(ult)).toBeGreaterThan(8);
    expect(Math.max(...jumps(ult))).toBeLessThan(2.5);
  });
  it("goes the way of the blow", () => {
    const o = play(
      60,
      (m, now) => now === 0 && m.push(80, 0.0025, { x: -3, y: 4 }),
    );
    const p = o.at(-1)!;
    expect(p.x).toBeLessThan(0);
    expect(p.y / p.x).toBeCloseTo(-4 / 3, 5);
  });
  it("goes the way of the blow when its effect asked first, with no jump", () => {
    // The effect's own push (no direction) comes just before the hit's.
    for (const late of [0, 1, 2, 3]) {
      let frame = 0;
      const o = play(500, (m) => {
        if (frame === 0) m.push(200, 0.005);
        if (frame === late) m.push(80, 0.0025, { x: -1, y: 0 });
        frame++;
      });
      expect(Math.min(...o.map((p) => p.x))).toBeLessThan(-4);
      if (late === 0) expect(o.every((p) => p.y === 0)).toBe(true);
      expect(Math.max(...jumps(o))).toBeLessThan(3);
      expect(size(o)).toBeLessThanOrEqual(WIDTH * CAMERA_PUSH.live + 0.01);
      expect(o.at(-1)).toEqual({ x: 0, y: 0 });
    }
  });
  it("is turned once at most: a second blow in it is let go", () => {
    const o = play(400, (m, now) => {
      if (now === 0) m.push(80, 0.0025, { x: 1, y: 0 });
      if (now > 0) m.push(80, 0.0025, { x: -1, y: 0 });
    });
    const first = o.slice(0, 12);
    expect(Math.min(...first.map((p) => p.x))).toBeGreaterThanOrEqual(0);
  });
  it("does not add up or start over under a storm of them", () => {
    // Every frame asks for one, as a zone ticking on several fighters does.
    const o = play(3000, (m) => m.push(140, 0.004));
    expect(size(o)).toBeLessThanOrEqual(WIDTH * CAMERA_PUSH.live + 0.01);
    expect(Math.max(...jumps(o))).toBeLessThan(2.5);
  });
  it("lets a bigger one take over from where the picture is", () => {
    for (const at of [20, 60, 120]) {
      let taken = false;
      const o = play(700, (m, now) => {
        if (now === 0) m.push(80, 0.0025, { x: 1, y: 0 });
        if (!taken && now >= at) {
          taken = true;
          m.push(260, 0.006, { x: -1, y: 0, strong: true });
        }
      });
      expect(Math.max(...jumps(o))).toBeLessThan(3.5);
      expect(size(o)).toBeLessThanOrEqual(WIDTH * CAMERA_PUSH.strong + 0.01);
    }
  });
});

describe("on Phaser's camera", () => {
  /** As much of a camera as the push uses, `density` canvas px per CSS px. */
  function camera(density: number) {
    const moved: Offset[] = [];
    const cam = {
      width: WIDTH * density,
      zoom: density, // the battle's zoom grows with the canvas
      shakeEffect: undefined as any,
      matrix: {
        // As TransformMatrix.translate: scaled by the zoom, to canvas px.
        translate: (x: number, y: number) =>
          moved.push({ x: x * cam.zoom, y: y * cam.zoom }),
      },
    };
    return { cam, moved };
  }
  it("moves the same share of the screen at every graphics level", () => {
    const far = [1.25, 2].map((density) => {
      const { cam, moved } = camera(density);
      pushCamera(cam as never, 80, 0.0025);
      for (let i = 0; i < 12; i++) {
        cam.shakeEffect.update(0, FRAME);
        cam.shakeEffect.preRender();
      }
      return size(moved) / density;
    });
    expect(far[0]).toBeGreaterThan(4);
    expect(far[1]).toBeCloseTo(far[0], 5);
  });
  it("takes the shake effect's place once, and is still when it is over", () => {
    const { cam, moved } = camera(2);
    pushCamera(cam as never, 80, 0.0025);
    const effect = cam.shakeEffect;
    pushCamera(cam as never, 80, 0.0025);
    expect(cam.shakeEffect).toBe(effect);
    for (let i = 0; i < 30; i++) effect.update(0, FRAME);
    expect(effect.isRunning).toBe(false);
    moved.length = 0;
    effect.preRender();
    expect(moved).toEqual([]);
  });
});

it("nothing shakes a camera at random any more", () => {
  const root = new URL("../../apps/client/src", import.meta.url).pathname;
  const files = (readdirSync(root, { recursive: true }) as string[]).filter(
    (f) => f.endsWith(".ts"),
  );
  const found = files.filter((f) =>
    /\b(main|camera|cam)\.shake\(/.test(readFileSync(join(root, f), "utf8")),
  );
  expect(found, "use pushCamera (battle/camera-push.ts) or fx.shake").toEqual(
    [],
  );
});
