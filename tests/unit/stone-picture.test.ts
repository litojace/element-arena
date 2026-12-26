import { describe, expect, it } from "vitest";
import { ARENAS, OBSTACLES, blocked, useObstacles } from "@arena/shared";
import { LEGACY_ARENAS } from "../../packages/shared/src/legacy-courts";
import {
  BLOCK_H,
  BLOCK_PAD,
  courtBlockFrame,
  courtBlocks,
  courtLayoutKey,
  stoneBase,
} from "../../apps/client/src/arena-courts";

describe("stone blocks: what you see is what's solid", () => {
  it("draws each block's picture over exactly its footprint", () => {
    for (const o of OBSTACLES) {
      const f = courtBlockFrame(o);
      // The picture (without its padding) is the footprint: top face at the
      // back edge, front face ending at the front edge.
      expect(f.x + BLOCK_PAD).toBe(o.x);
      expect(f.y + BLOCK_PAD).toBe(o.y);
      expect(f.w - BLOCK_PAD * 2).toBe(o.w);
      expect(f.h - BLOCK_PAD * 2).toBe(o.h);
      // The base it stands on is the footprint's front part.
      const b = stoneBase(o);
      expect(b.y - BLOCK_H).toBe(o.y);
      expect(b.y + b.h).toBe(o.y + o.h);
      expect(b.h).toBeGreaterThan(0);
    }
  });

  it("keeps movement exactly as before (the footprint is the solid area)", () => {
    useObstacles(OBSTACLES);
    const o = OBSTACLES[0];
    // Just behind and just in front of the block's footprint are open.
    expect(blocked(o.x + o.w / 2, o.y - 25)).toBe(false);
    expect(blocked(o.x + o.w / 2, o.y + o.h + 25)).toBe(false);
    // Anywhere on the drawn stone is solid, including its raised top.
    expect(blocked(o.x + o.w / 2, o.y + 5)).toBe(true);
    expect(blocked(o.x + o.w / 2, o.y + o.h - 5)).toBe(true);
  });
});

describe("court blocks come from the court as laid out", () => {
  const ids = [
    "classic",
    "tide-pools",
    "ember-forge",
    "shifting-ruins",
  ] as const;

  it("frames every block of every court, old layouts included, over its footprint", () => {
    for (const id of ids)
      for (const layout of [ARENAS[id], LEGACY_ARENAS[id]])
        for (const { o } of courtBlocks(layout)) {
          const f = courtBlockFrame(o);
          expect([
            f.x + BLOCK_PAD,
            f.y + BLOCK_PAD,
            f.w - 2 * BLOCK_PAD,
            f.h - 2 * BLOCK_PAD,
          ]).toEqual([o.x, o.y, o.w, o.h]);
        }
  });

  it("lists the shifting wall last, flagged, and only where the court has one", () => {
    for (const id of ids)
      for (const layout of [ARENAS[id], LEGACY_ARENAS[id]]) {
        const list = courtBlocks(layout);
        expect(list.filter((b) => b.shifting).map((b) => b.o)).toEqual(
          layout.shifting ? [layout.shifting.rect] : [],
        );
        if (layout.shifting) expect(list.at(-1)!.shifting).toBe(true);
        expect(list.filter((b) => !b.shifting).map((b) => b.o)).toEqual(
          layout.obstacles,
        );
      }
  });

  it("names this build's layout by the court's id and an older room's layout apart", () => {
    const names = new Set<string>();
    for (const id of ids) {
      expect(courtLayoutKey(id, ARENAS[id])).toBe(id);
      expect(courtLayoutKey(id, structuredClone(ARENAS[id]))).toBe(id);
      const old = courtLayoutKey(id, LEGACY_ARENAS[id]);
      expect(old.startsWith(`${id}~`)).toBe(true);
      // A copy from the wire names the same bake.
      expect(courtLayoutKey(id, structuredClone(LEGACY_ARENAS[id]))).toBe(old);
      names.add(id).add(old);
    }
    expect(names.size).toBe(ids.length * 2);
  });
});
