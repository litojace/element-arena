import { expect, it } from "vitest";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import {
  STILL_PIECE_S,
  stillPiece,
  stillPieceAlpha,
  type PieceSlot,
} from "../../apps/client/src/skins/still-piece";
import { recorder } from "./fx-recorder";

/**
 * skins/still-piece.ts: with Reduce motion every Entrance and Victory shows
 * as a still moment of its own drawing, which fades in and out.
 */
type G = Parameters<ReturnType<typeof stillPiece>["draw"]>[0];
const drawn = (slot: PieceSlot, id: string) => {
  const under = recorder(),
    front = recorder();
  stillPiece(slot, id).draw(
    under.g as unknown as G,
    front.g as unknown as G,
    {},
  );
  return { calls: [...under.calls, ...front.calls], under, front };
};
const pieces = [
  ...LOOK_ITEMS,
  ...REWARD_ITEMS,
  ...Object.entries(RAID_COSMETICS).map(([id, v]) => ({ id, slot: v.slot })),
].flatMap(({ id, slot }) =>
  slot === "entrance" || slot === "victory"
    ? [{ id, slot: slot as PieceSlot }]
    : [],
);

it("covers every entrance and victory in the catalogue", () => {
  expect(pieces.length).toBeGreaterThan(40);
});

it.each(pieces.map((p) => [p.slot, p.id] as const))(
  "%s %s has a still version, the same picture each time",
  (slot, id) => {
    const first = drawn(slot, id);
    // (Pixels are drawn as squares, whose strength the recorder can't see.)
    if (!first.calls.includes("fillRect"))
      expect(
        Math.max(first.under.strongest(), first.front.strongest()),
        `${id} draws nothing anyone can see`,
      ).toBeGreaterThan(0.25);
    expect(drawn(slot, id).calls).toEqual(first.calls);
  },
);

it("fades in and out, and never jumps", () => {
  for (const slot of ["entrance", "victory"] as const) {
    let before = stillPieceAlpha(slot, 0);
    expect(before).toBe(0);
    let full = 0;
    for (let t = 1 / 60; t <= STILL_PIECE_S[slot] + 0.1; t += 1 / 60) {
      const now = stillPieceAlpha(slot, t);
      expect(Math.abs(now - before)).toBeLessThan(0.09);
      if (now === 1) full += 1 / 60;
      before = now;
    }
    expect(before).toBe(0);
    expect(full).toBeGreaterThan(1);
  }
});
