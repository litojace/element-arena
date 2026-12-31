import { expect, it } from "vitest";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { WAITING } from "../../apps/client/src/skins/tailored/waiting";
import { championOf } from "../../scripts/costumes-2-0/groups";

// A skin gets its new drawing once the owner has seen it, not when it is drawn.
it("leaves the costumes nobody has approved off the game's skins", () => {
  for (const skin of Object.keys(WAITING)) {
    expect(tailoredFor(skin), skin).toBeUndefined();
    for (const dir of ["down", "left", "up"] as const)
      expect(
        creatureSvg(championOf(skin), dir, undefined, undefined, "normal", {
          skin,
          stage: 3,
        }),
        `${skin} ${dir}`,
      ).not.toContain("skin-tailored");
  }
});
