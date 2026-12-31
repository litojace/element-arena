import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureSvg,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { ribbon } from "../../apps/client/src/champion-redesign/kit";
import { CINDRAKE_TAIL } from "../../apps/client/src/champion-redesign/plush/cindrake";
import { FORGE_TAIL } from "../../apps/client/src/skins/tailored/void/cindrake/tail";
import "../../apps/client/src/skins/tailored";

// Cindrake from behind (the owner, 28 Dec): three plates, a tail from the
// middle of its back, and its bracers. What the eye sees of them is measured in
// tests/visual/cindrake-back.spec.ts.
type View = "down" | "left" | "up";
const LOOKS = CHAMPION_SKINS.filter((s) => s.champion === "cindrake").map(
  ({ id }) => id,
);
/** Nothing on the wrists or over the back. */
const BARE = ["birthstone", "ashen", "coral", "lime-flame"].map(
  (look) => `cindrake-${look}`,
);
const drawn = (dir: View, part: CreaturePart, skin: string, stage = 1) =>
  creatureSvg("cindrake", dir, part, undefined, "normal", { skin, stage });

describe("Cindrake from behind", () => {
  it.each(BARE)("has three plates on its back: %s", (skin) => {
    const [, plates] =
      drawn("up", "body", skin).match(/data-back-mark="plates">(.*)/s) ?? [];
    expect(new Set(plates?.match(/plate\d/g)).size).toBe(3);
  });

  it.each(BARE)("wears a bracer on each wrist, as in front: %s", (skin) => {
    for (const dir of ["down", "up"] as const)
      for (const arm of ["armL", "armR"] as const)
        expect(drawn(dir, arm, skin), `${dir} ${arm}`).toMatch(
          /url\(#[^)]*bracer/,
        );
  });

  it("keeps its own tail in front and in profile, at every stage", () => {
    const own = ribbon(CINDRAKE_TAIL),
      forge = ribbon(FORGE_TAIL);
    for (const skin of LOOKS)
      for (const stage of [1, 2, 3])
        for (const dir of ["down", "left"] as const) {
          const tail = drawn(dir, "tail", skin, stage);
          expect(
            tail.includes(own) || tail.includes(forge),
            `${skin} ${stage} ${dir}`,
          ).toBe(true);
          expect(tail).not.toContain("tailRoot");
        }
  });
});
