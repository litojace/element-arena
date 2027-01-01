import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { fighterBox } from "../../apps/client/src/animation/fighter-box";
import { MOTIF_BOXES } from "../../apps/client/src/skins/effect-boxes";
import { victoryLift } from "../../apps/client/src/skins/collection-fx";

const CAST = Object.keys(CHARACTERS) as CharacterId[];

describe("the room a fighter takes in its entrance or victory", () => {
  it("holds the body from its feet to over its head", () => {
    for (const id of CAST)
      for (const action of ["entrance", "victory"] as const) {
        const box = fighterBox(id, null, action);
        // Feet stand 21 units under the middle (WORLD_ART); Lumoth hovers.
        expect(box.down, `${id} ${action}`).toBeGreaterThan(15);
        expect(box.up, `${id} ${action}`).toBeGreaterThan(50);
        expect(Math.min(box.left, box.right)).toBeGreaterThan(20);
      }
  });

  // A Nova Vanguard Voltkit's chevrons were cut on the Shop's top edge as it
  // leapt: they fly over its head.
  it("holds the motif a skin summons, up through the leap", () => {
    for (const action of ["entrance", "victory"] as const) {
      const skin = (id: string) => ({ skin: `voltkit-${id}`, stage: 1 }),
        summoned = fighterBox("voltkit", skin("nova-vanguard"), action),
        { up } = MOTIF_BOXES["voltkit-nova-vanguard"];
      expect(summoned.up, action).toBeGreaterThan(up + 5);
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
