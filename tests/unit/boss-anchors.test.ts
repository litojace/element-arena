import { describe, expect, it } from "vitest";
import {
  bossAnchors,
  noteBossAnchors,
} from "../../apps/client/src/boss-anchors/boss-anchors";

const scene = (frame = 1) => ({ game: { loop: { frame } } }) as any;
const at = (x: number) => ({ head: { x, y: 0 }, core: { x, y: 9 }, facing: 0 });

describe("where a boss's parts are", () => {
  it("is what its rig noted, each body on its own", () => {
    const s = scene();
    noteBossAnchors(s, "gloomshade", at(1), "real");
    noteBossAnchors(s, "gloomshade", at(2), "copy1");
    noteBossAnchors(s, "storm-twins", at(3), 1);
    expect(bossAnchors(s, "gloomshade", "real")).toEqual(at(1));
    expect(bossAnchors(s, "gloomshade", "copy1")).toEqual(at(2));
    expect(bossAnchors(s, "storm-twins", 1)).toEqual(at(3));
    expect(bossAnchors(s, "storm-twins", 0)).toBeUndefined();
    expect(bossAnchors(scene(), "gloomshade", "real")).toBeUndefined();
  });

  it("holds for the next frame's effects, then is gone with the boss", () => {
    const s = scene(10);
    noteBossAnchors(s, "tidewyrm", at(1));
    s.game.loop.frame = 11;
    expect(bossAnchors(s, "tidewyrm")).toEqual(at(1));
    s.game.loop.frame = 12;
    expect(bossAnchors(s, "tidewyrm")).toBeUndefined();
  });
});
