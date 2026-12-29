import { beforeEach, describe, expect, it, vi } from "vitest";
import type Phaser from "phaser";

/*
 * The Octave's seven Keepers come in behind the loading screen, one a frame
 * (story/octave/keepers-arrive.ts).
 */
const told = vi.hoisted(() => ({ log: [] as string[], low: false }));
vi.mock("../../apps/client/src/story/octave/keeper-table", () => ({
  KEEPER_ROWS: ["cragmuffRaid", undefined, "tidelotl"].map((picture, i) => ({
    atlas: {
      picture,
      // Its page is decoded first, then it is put in the scene at once.
      ready: async () => (scene: any) => {
        told.log.push(`add ${i}`);
        scene.keys.push(`atlas-${i}`);
      },
    },
  })),
}));
vi.mock("../../apps/client/src/story/keeper-art/keeper-art", () => ({
  holdKeeperArt: async (id: string) => void told.log.push(`hold ${id}`),
}));
vi.mock("../../apps/client/src/graphics-quality", () => ({
  lowGraphics: () => told.low,
}));
vi.mock("../../apps/client/src/story/octave/half-texture", () => ({
  halveTexture: (_: unknown, key: string) => void told.log.push(`halve ${key}`),
}));
const { bringKeepers, keepersToCome } =
  await import("../../apps/client/src/story/octave/keepers-arrive");

function fakeScene() {
  const waiting = new Map<string, (() => void)[]>();
  const keys = ["the court"];
  const scene = {
    keys,
    textures: { getTextureKeys: () => [...keys] },
    events: {
      once: (name: string, run: () => void) =>
        waiting.set(name, [...(waiting.get(name) ?? []), run]),
    },
  } as unknown as Phaser.Scene;
  const emit = async (name: string) => {
    const runs = waiting.get(name) ?? [];
    waiting.delete(name);
    runs.forEach((run) => run());
    await new Promise((done) => setTimeout(done));
  };
  return {
    scene,
    frame: () => emit("postupdate"),
    leave: () => emit("shutdown"),
  };
}

describe("the Octave's Keepers come in", () => {
  beforeEach(() => {
    told.log.length = 0;
    told.low = false;
  });

  it("one a frame, each picture held just before, and counted down", async () => {
    const { scene, frame } = fakeScene();
    bringKeepers(scene);
    bringKeepers(scene); // asked with every snapshot
    expect(keepersToCome(scene)).toBe(3);
    expect(told.log).toEqual([]);
    await frame();
    expect(told.log).toEqual(["hold cragmuffRaid", "add 0"]);
    expect(keepersToCome(scene)).toBe(2);
    await frame();
    expect(told.log.slice(2)).toEqual(["add 1"]);
    await frame();
    expect(told.log.slice(3)).toEqual(["hold tidelotl", "add 2"]);
    expect(keepersToCome(scene)).toBe(0);
  });

  it("at half size on Low, and nothing but their own pictures", async () => {
    told.low = true;
    const { scene, frame } = fakeScene();
    bringKeepers(scene);
    for (let i = 0; i < 3; i++) await frame();
    expect(told.log.filter((s) => s.startsWith("halve"))).toEqual([
      "halve atlas-0",
      "halve atlas-1",
      "halve atlas-2",
    ]);
  });

  it("stop when the scene is left, and a new one waits for them all", async () => {
    const { scene, frame, leave } = fakeScene();
    bringKeepers(scene);
    await frame();
    await leave();
    await frame();
    expect(told.log.filter((s) => s.startsWith("add"))).toEqual(["add 0"]);
    expect(keepersToCome(scene)).toBe(3);
  });
});
