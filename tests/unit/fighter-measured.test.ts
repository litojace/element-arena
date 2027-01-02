import { describe, expect, it } from "vitest";
import { FIGHTER_BOXES } from "../../apps/client/src/animation/fighter-boxes.data";
import { CHAMPIONS, fighterRows } from "../../scripts/effect-spread/fighter";

// The Shop's camera keeps a fighter whole through its entrance and victory by
// what this table says it takes (animation/fighter-box.ts), so the table must
// match the drawings and the moves.
describe("the room each fighter takes in its moves", () => {
  // Behind? node scripts/effect-spread/write-fighters.mjs
  it.each(CHAMPIONS)(
    "%s takes the room its table says, in every look",
    (champion) => {
      const table = Object.fromEntries(
        Object.entries(FIGHTER_BOXES).filter(
          ([look]) => look.split("~")[0] === champion,
        ),
      );
      expect(fighterRows(champion)).toEqual(table);
    },
    60_000,
  );

  // The body's leap alone was counted: the flame, which stands far over the
  // head and flares, was cut on the stage's top edge (1 Jan 2027).
  it("counts Cindrake's flame, at rest on its feet and in its leap", () => {
    const [, , entrance] = FIGHTER_BOXES.cindrake!.entrance!,
      [, , victory] = FIGHTER_BOXES.cindrake!.victory!;
    expect(entrance).toBeGreaterThan(100);
    expect(victory).toBeGreaterThan(120);
  });
});
