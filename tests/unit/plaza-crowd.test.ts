import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  PLAZA_VICTORY_S,
  cheerWearer,
  drawWornBehind,
  drawWornFront,
  greetWearer,
  type Wearer,
} from "../../apps/client/src/plaza/plaza-cosmetics";
import { skinEntrance } from "../../apps/client/src/skins/legend-entrances";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import type { PieceSlot } from "../../apps/client/src/skins/still-piece";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { recorder } from "./fx-recorder";

vi.mock("phaser", () => ({ default: {} }));

/**
 * The Plaza's crowd (plaza-cosmetics.ts): a big scene, picked or a skin's
 * own, plays for the few nearest (`full`), and who they are holds from its
 * start to its end. Twenty skins' own at once drew for up to 28 ms a frame
 * where twenty standing took 4 (25 Dec 2026).
 */
const SLOTS = ["entrance", "victory"] as const;
/** What plays, and who wears it: each skin's own scene, and picked ones. */
const SCENES: [PieceSlot, string, Partial<Wearer>][] = [
  ...SLOTS.flatMap((slot) =>
    CHAMPION_SKINS.filter(
      (s) => s.champion === "voltkit" && ownScene(slot, s.id),
    ).map((s): [PieceSlot, string, Partial<Wearer>] => [
      slot,
      s.id,
      { skin: { skin: s.id, stage: 3 } },
    ]),
  ),
  ["entrance", "garden-entrance", { entrance: "garden-entrance" }],
  ["victory", "borealis-victory", { victory: "borealis-victory" }],
];

/** What each frame paints, `near(t)` saying who is among the nearest then. */
function play(
  slot: PieceSlot | "standing",
  worn: Partial<Wearer>,
  near: (t: number) => boolean,
  { reduced = false, ms = 2600 } = {},
) {
  const b: Wearer = { x: 500, y: 600, z: 0, character: "voltkit", ...worn };
  const frames: string[][] = [],
    shed: number[] = [];
  for (let t = -100; t <= ms; t += 50) {
    const now = 1000 + t,
      o = { now, reduced, low: false, full: near(t) };
    if (t === 0 && slot === "entrance") greetWearer(b);
    if (t === 0 && slot === "victory") cheerWearer(b, now);
    const r = recorder();
    drawWornBehind(r.ctx, b, o);
    drawWornFront(r.ctx, b, o);
    if (t < 0) continue;
    frames.push(r.calls);
    // Motes big enough to see: a match's are single pixels here.
    shed.push(b.sfx?.particles.filter((p) => p.size > 3).length ?? 0);
  }
  return { frames, shed };
}
/** A Legendary's arrival leaves its small landing in the crowd, not a burst. */
const lands = (slot: PieceSlot, { skin }: Partial<Wearer>) =>
  slot === "entrance" && !!skinEntrance(skin?.skin);
const always = () => true,
  never = () => false;

// The same luck in every run, so two that do the same paint the same.
beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.5));
afterEach(() => vi.restoreAllMocks());

describe.each(SCENES)("%s %s on the Plaza", (slot, _id, worn) => {
  it("plays whole near you, and stays out of the crowd", () => {
    // 1.15 s in: its burst has gone out, and every scene is still on.
    const plays = [
        play("standing", worn, never),
        play(slot, worn, never),
        play(slot, worn, always),
      ].map(({ frames }) => frames.map((calls) => calls.length)),
      [standing, crowd, near] = plays.map((calls) => calls[23]);
    if (lands(slot, worn))
      expect(Math.max(...plays[1])).toBeGreaterThan(Math.max(...plays[0]));
    else expect(crowd).toBeLessThanOrEqual(standing * 1.1);
    expect(near).toBeGreaterThan(crowd * 1.2);
  });

  it.each([false, true])(
    "holds as people walk by (Reduce motion %s)",
    (reduced) => {
      const run = (near: (t: number) => boolean) =>
        play(slot, worn, near, { reduced }).frames;
      // Among the nearest as it starts, then not; and the other way round.
      expect(run((t) => t <= 300)).toEqual(run(always));
      expect(run((t) => t > 300)).toEqual(run((t) => t < 0));
    },
  );
});

describe("a skin in the Plaza's crowd", () => {
  it.each(SCENES.filter(([slot, , worn]) => worn.skin && !lands(slot, worn)))(
    "%s %s still bursts",
    (slot, _id, worn) => {
      const rest = Math.max(...play("standing", worn, never).shed),
        { shed } = play(slot, worn, never);
      expect(Math.max(...shed)).toBeGreaterThanOrEqual(rest + 6);
    },
  );

  it("counts who is near again once it is over", () => {
    const worn = { skin: { skin: "voltkit-arirang", stage: 1 } },
      ms = PLAZA_VICTORY_S * 1000 + 200;
    const last = (near: (t: number) => boolean) =>
      play("victory", worn, near, { ms }).frames.at(-1)!.length;
    expect(last((t) => t > 300)).toBe(last(always));
    expect(last(always)).toBeGreaterThan(last(never));
  });
});
