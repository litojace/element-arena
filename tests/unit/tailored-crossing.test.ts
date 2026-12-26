import type { CharacterId } from "@arena/shared";
import { beforeAll, expect, it } from "vitest";
import type { Facing } from "../../apps/client/src/animation/controller";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { wearTailored } from "../../apps/client/src/skins/tailored/wear";
import type { CreaturePart } from "../../apps/client/src/creature-design";

/**
 * A kimono crosses left over right, from whichever side it is seen: the other
 * way round is how the dead are dressed. A right view that is only the left one
 * mirrored crosses the wrong way, so a costume with a crossed front
 * (crossed-front.ts) says `ownRight`.
 */
/** Approved as it is, its crossing mirrored from the right. */
const LEFT_AS_IT_WAS = ["auralynx-hon-viet"];
const OVER_FRONT = "overband",
  UNDER_FRONT = "underband";

const body = (skin: string, dir: Facing) => {
  const layers = { body: "", head: "" } as Record<CreaturePart, string>;
  wearTailored(layers, tailoredFor(skin)!, {
    id: skin.slice(0, skin.indexOf("-")) as CharacterId,
    dir,
    arms: "rest",
    stage: 1,
    small: false,
    outfit: `${skin}-${dir}`,
  });
  return layers.body;
};
const crossed = () =>
  tailoredSkins().filter((skin) => body(skin, "down").includes(OVER_FRONT));

beforeAll(offerWaiting);

it("finds the costumes that cross", () => {
  expect(crossed()).toEqual(
    expect.arrayContaining(["glacelle-wa-no-kokoro", "halcyra-wa-no-kokoro"]),
  );
});
it("crosses left over right from both sides", () => {
  for (const skin of crossed()) {
    if (LEFT_AS_IT_WAS.includes(skin)) continue;
    // From the wearer's left the under front is hidden; from the right its
    // band shows, and the over front lies on it.
    const left = body(skin, "left"),
      right = body(skin, "right");
    expect(left, skin).not.toContain(UNDER_FRONT);
    expect(right, skin).toContain(UNDER_FRONT);
    expect(
      right.lastIndexOf(OVER_FRONT),
      `${skin}: the over front on top`,
    ).toBeGreaterThan(right.lastIndexOf(UNDER_FRONT));
  }
});
