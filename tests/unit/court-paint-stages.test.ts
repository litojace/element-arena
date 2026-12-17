import type Phaser from "phaser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/*
 * A big ground picture is painted in stages, one a frame, on its own canvas
 * (StagedPaint, courts/types.ts; docs/match-preload.md, "The court is
 * painted across frames"): Sandstorm Canyon's floor took 1.7 s in one task
 * at a 6x CPU throttle. The stages are the painter's own calls in its own
 * order, so the picture is the one painted in one go
 * (court-paint-pixels.spec.ts checks every court's to the bit).
 */

/** What the fake painter did, in order. */
const log: string[] = [];
/** The fake clock (ms): each stage of the fake floor takes 300. */
let clock = 0;
/** The canvases made, in order. */
const canvases: { width: number; height: number }[] = [];

vi.mock("../../apps/client/src/court-paint/jobs", async (importOriginal) => {
  const real =
    await importOriginal<
      typeof import("../../apps/client/src/court-paint/jobs")
    >();
  return {
    ...real,
    paintJobSize: () => ({ width: 4, height: 4 }),
    *paintJobStages(_ctx: unknown, job: { kind: string }) {
      if (job.kind !== "floor") {
        log.push(`paint ${job.kind}`);
        clock += 5;
        return;
      }
      for (const stage of [1, 2, 3]) {
        if (stage > 1) yield;
        log.push(`floor stage ${stage}`);
        clock += 300;
      }
    },
  };
});

const { GroundTextures } =
  await import("../../apps/client/src/court-paint/ground-textures");
const { textureStages } = await import("../../apps/client/src/courts/kit");

/** A page's canvas, as far as the ground's painting uses one. */
class FakeCanvas {}
const fakeCanvas = () => {
  const canvas = Object.assign(new FakeCanvas(), {
    width: 0,
    height: 0,
    dataset: {} as Record<string, string>,
    getContext: () => ({
      createImageData: (w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4),
      }),
      putImageData: (img: { data: Uint8ClampedArray }) =>
        log.push(`put ${Array.from(img.data).join(",")}`),
      // The runner's flush between stages: one pixel of the picture copied.
      drawImage: (from: unknown) =>
        log.push(`flush ${canvases.indexOf(from as never)}`),
      getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    }),
  });
  canvases.push(canvas);
  return canvas;
};

beforeEach(() => {
  log.length = 0;
  canvases.length = 0;
  clock = 0;
  vi.stubGlobal("document", { createElement: fakeCanvas });
  vi.stubGlobal("HTMLCanvasElement", FakeCanvas);
});
afterEach(() => vi.unstubAllGlobals());

describe("a staged ground picture", () => {
  const floor = {
    kind: "floor",
    id: "court-sandstorm-canyon",
    bake: 2,
  } as const;
  const block = {
    kind: "block",
    court: "classic",
    layoutKey: "classic",
    index: 0,
    foot: { x: 0, y: 0, w: 10, h: 10 },
    shifting: false,
    bake: 2,
  } as const;
  const setUp = () => {
    const added: string[] = [];
    const textures = {
      exists: (key: string) => added.includes(key),
      addImage: (key: string) => {
        added.push(key);
        log.push(`add ${key}`);
      },
    } as unknown as Phaser.Textures.TextureManager;
    const pending = new Set<string>();
    const ground = new GroundTextures(
      textures,
      new Map(),
      pending,
      () => clock,
    );
    /** One frame of a phone at a sixth of the CPU (frames of ~120 ms: a 60 ms budget). */
    const frame = () => ground.step(120, () => clock);
    return { ground, pending, added, frame };
  };

  it("paints one stage a frame and adds the picture only once it is whole", () => {
    const { ground, pending, added, frame } = setUp();
    expect(ground.ready([floor, block])).toBe(false);
    frame();
    // Each stage draws in its own frame (flushed), the last at its add.
    expect(log).toEqual(["floor stage 1", "flush 0"]);
    frame();
    frame();
    expect(log).toEqual([
      "floor stage 1",
      "flush 0",
      "floor stage 2",
      "flush 0",
      "floor stage 3",
    ]);
    // Not added in the frame its last stage spent: its upload gets a frame.
    expect(added).toEqual([]);
    expect(pending.has("arena-floor-court-sandstorm-canyon")).toBe(true);
    frame();
    // Added, then the block (one stage, cheap) painted and added in the same frame.
    expect(log.slice(5)).toEqual([
      "add arena-floor-court-sandstorm-canyon",
      "paint block",
      "add court-block-classic-0",
    ]);
    expect(pending.size).toBe(0);
    expect(ground.ready([floor, block])).toBe(true);
  });

  it("is asked for once while it is being painted", () => {
    const { ground, frame } = setUp();
    ground.ask(floor);
    frame();
    ground.ask(floor);
    ground.ready([floor]);
    for (let i = 0; i < 6; i++) frame();
    expect(log.filter((l) => l === "floor stage 1")).toHaveLength(1);
    expect(log.filter((l) => l.startsWith("add"))).toEqual([
      "add arena-floor-court-sandstorm-canyon",
    ]);
  });

  it("gives a half-painted picture's memory back when the scene goes", () => {
    const { ground, frame } = setUp();
    ground.ask(floor);
    frame();
    expect(canvases[0].width).toBe(4);
    ground.destroy();
    expect(canvases[0].width).toBe(0);
    frame();
    // Nothing more is painted or added after the scene went.
    expect(log).toEqual(["floor stage 1", "flush 0"]);
  });
});

describe("a texture worked out over stages", () => {
  it("works out the same texels, in the same order, however many stages", () => {
    const draw = (parts: number) => {
      log.length = 0;
      const calls: string[] = [];
      const ctx = {
        save: () => {},
        restore: () => {},
        drawImage: (_: unknown, ...at: number[]) =>
          calls.push(`draw ${at.join(",")}`),
      } as unknown as CanvasRenderingContext2D;
      const stages = textureStages(ctx, 10, 20, 14, 9, 2, parts, (x, y) => {
        calls.push(`${x},${y}`);
        return [x, y, (x * y) % 256];
      });
      let steps = 0;
      while (!stages.next().done) steps++;
      return { steps, calls, put: log.slice() };
    };
    const whole = draw(1),
      staged = draw(3);
    expect(whole.steps).toBe(0);
    expect(staged.steps).toBe(2);
    expect(staged.calls).toEqual(whole.calls);
    expect(staged.put).toEqual(whole.put);
    // 7 × 5 texels, laid on the canvas once.
    expect(whole.calls.filter((c) => !c.startsWith("draw"))).toHaveLength(35);
    expect(whole.calls.filter((c) => c.startsWith("draw"))).toEqual([
      "draw 10,20,14,10",
    ]);
  });
});
