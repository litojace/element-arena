/** In its coat without the hat, Voltkit's goggles are cropped as its own are:
 *  by the hat's crop the far glass was cut straight off. */
import { expect, it } from "vitest";
import { RIG_BOUNDS } from "../../apps/client/src/animation/rig-bounds.data";
import { takeOffVoltkitsHat } from "../../scripts/series/episodes/ep3/cast/voltkit-coat";

it("crops the goggles over the coat as without it, in every view", () => {
  takeOffVoltkitsHat();
  const { voltkit, "voltkit~voltkit-rainy-day": inCoat } = RIG_BOUNDS.looks;
  for (const view of ["down", "left", "right", "up"])
    expect(inCoat[view].flame, view).toEqual(voltkit[view].flame);
});
