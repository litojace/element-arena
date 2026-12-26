import { describe, expect, it } from "vitest";
import { blankInput } from "../../packages/shared/src/index";
import { FACES, heldFaces } from "../../scripts/instagram/reels-2-0/faces";
import { Footwork } from "../../scripts/instagram/reels-2-0/footwork";
import { markOver } from "../../scripts/instagram/reels-2-0/marks";

const short = (blows: number[]) =>
  heldFaces(blows).filter((s) => s < FACES.held).length;

describe("a filmed boss's face", () => {
  it("twitches when blows come one by one", () => {
    expect(short([0.1, 0.4, 0.7, 1.0])).toBeGreaterThan(FACES.twitches);
  });

  it("holds one look through a volley", () => {
    expect(heldFaces([0.1, 0.2, 0.3])).toHaveLength(1);
    expect(short([0.1, 0.2, 0.3])).toBe(0);
  });
});

describe("a warning circle round a filmed fighter", () => {
  const star = { kind: "falling-stars", x: 0, y: 0, radius: 60, startedAt: 1 };
  const arena = (time: number, x = 10) => ({
    time,
    players: [{ id: "me", hp: 100, x, y: 0 }],
    zones: [],
    raid: { warnings: [star] },
  });

  it("is noticed after a moment, and only by one who stands in it", () => {
    expect(markOver(arena(1.2), "me", 0.5)).toBeUndefined();
    expect(markOver(arena(1.6), "me", 0.5)).toMatchObject({ x: 0, y: 0 });
    expect(markOver(arena(1.6, 200), "me", 0.5)).toBeUndefined();
  });

  it("is noticed too when it is ground that keeps burning", () => {
    const zone = (ability: object, thrown: object) => ({
      owner: "p2",
      x: 0,
      y: 0,
      radius: 60,
      ...thrown,
      nextTick: 1.5,
      until: 5,
      ability: { kind: "zone", damage: 6, ...ability },
    });
    const over = (ability: object, thrown: object = { born: 1 }) =>
      markOver(
        {
          ...arena(1.6),
          raid: undefined,
          zones: [zone(ability, thrown)],
          teamOf: ({ id }: { id: string }) => id,
        },
        "me",
        0.5,
      );
    expect(over({})).toMatchObject({ x: 0, y: 0, radius: 60 });
    // Thrown at 1 s, though it does not say so.
    expect(over({ duration: 4 }, {})).toMatchObject({ x: 0, y: 0 });
    expect(over({ duration: 3.6 }, {})).toBeUndefined();
    // One that follows its owner cannot be walked out of.
    expect(over({ follow: true })).toBeUndefined();
  });

  it("is left by one straight way out, and the fighter then stands again", () => {
    const feet = new Footwork([10, 0], () => true, { steps: 999, fire: 0 });
    const at = { x: 10, y: 0 };
    const ways = Array.from({ length: 30 }, (_, tick) => {
      const marked = Math.abs(at.x) < 80 ? { x: 0, y: 0 } : undefined;
      const { dx, dy } = feet.move(blankInput(), at, tick, { marked });
      at.x += dx * 8;
      return [dx, dy];
    });
    expect(at.x).toBeGreaterThan(80);
    expect(ways[0]).toEqual([1, 0]);
    expect(ways[29]).toEqual([0, 0]);
  });
});
