// Prismell in a comic is painted sharper, and only the pieces a comic shows
// (boss-prismell.ts prismellCloseHas). One it leaves out is not drawn at
// all: seen from behind it was two antennae and a heart, no shell or body.
import { describe, expect, it, vi } from "vitest";
vi.mock("phaser", () => ({ default: {} }));
import {
  prismellCloseHas,
  prismellFacing,
  prismellPlacements,
  prismellPose,
  prismellRestCue,
} from "../../apps/client/src/boss-prismell";
import {
  PRISMELL_FACES,
  prismellBody,
  prismellHides,
} from "../../apps/client/src/story/comic/cast/prismell-rig";
import { ANGLE } from "../../apps/client/src/story/comic/comic-actors";

/** The pieces it asks for that its close view was not painted with. */
function missing(
  facing: keyof typeof ANGLE,
  pose: ReturnType<typeof prismellHides>,
) {
  const placed = prismellPlacements(
    { ...prismellPose(prismellRestCue()), ...pose },
    prismellFacing(ANGLE[facing]),
    1,
  );
  return [...placed.images, ...placed.glows]
    .map((p) => p.piece)
    .filter((piece) => !prismellCloseHas(piece));
}

describe("Prismell in a comic", () => {
  const FACINGS = Object.keys(ANGLE) as (keyof typeof ANGLE)[];

  it.each(FACINGS)("is drawn whole facing %s, in every mood", (facing) => {
    for (const [mood, face] of Object.entries(PRISMELL_FACES))
      expect(missing(facing, face), mood).toEqual([]);
  });

  it.each(FACINGS)("is whole facing %s, hiding or at its moves", (facing) => {
    expect(missing(facing, prismellHides(1))).toEqual([]);
    for (const move of ["victory", "skill1", "basic"] as const)
      expect(missing(facing, prismellBody(move, 0.5)), move).toEqual([]);
  });
});
