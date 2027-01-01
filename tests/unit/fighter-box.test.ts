import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { fighterBox } from "../../apps/client/src/animation/fighter-box";
import { victoryLift } from "../../apps/client/src/skins/collection-fx";

const CAST = Object.keys(CHARACTERS) as CharacterId[];

describe("the room a fighter takes in its entrance or victory", () => {
  it("holds the body from its feet to over its head", () => {
    for (const id of CAST)
      for (const action of ["entrance", "victory"] as const) {
        const box = fighterBox(id, null, action);
        // Its feet stand 21 units under its middle (WORLD_ART).
        expect(box.down, `${id} ${action}`).toBeGreaterThan(18);
        expect(box.up, `${id} ${action}`).toBeGreaterThan(50);
        expect(Math.min(box.left, box.right)).toBeGreaterThan(20);
      }
  });

  it("goes as high as a victory lifts its winner", () => {
    const highest = Math.max(
        ...Array.from({ length: 105 }, (_, i) =>
          victoryLift("rockslide-flex", i / 30),
        ),
      ),
      standing = fighterBox("terradon", null, "victory", "trophy-victory"),
      lifted = fighterBox("terradon", null, "victory", "rockslide-flex");
    expect(highest).toBeGreaterThan(5);
    expect(lifted.up).toBeGreaterThan(standing.up);
  });
});
