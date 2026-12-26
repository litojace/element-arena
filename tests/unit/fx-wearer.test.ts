import { describe, expect, it } from "vitest";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { recorder } from "./fx-recorder";

/** One frame of `skin`'s effects, drawn on `layer` for `wearer`. */
function frame(
  skin: string,
  now: number,
  layer: ReturnType<typeof recorder>,
  moment: { wearer?: object; celebrating?: boolean; greeting?: boolean },
) {
  const g = layer.g as never,
    ctx: FxContext = {
      g,
      under: g,
      emit: () => {},
      chance: () => false,
      x: 0,
      y: 0,
      headX: 0,
      headY: -43,
      sc: 1,
      now,
      dt: 0.016,
      angle: Math.PI / 2,
      moving: false,
      dashing: false,
      hurt: false,
      defeated: false,
      greeting: false,
      celebrating: false,
      knockedOut: false,
      ultimate: false,
      ambient: true,
      ...moment,
    };
  drawSkinFx(ctx, SKIN_ART[skin], 3);
}
/** How wide the skin's effects are 1 s after `moment`, on a layer of its own. */
function widthLater(
  skin: string,
  moment: { celebrating?: boolean; greeting?: boolean },
) {
  const wearer = {},
    later = recorder();
  frame(skin, 1000, recorder(), { wearer, ...moment });
  frame(skin, 2000, later, { wearer });
  const { minX, maxX } = later.bounds();
  return maxX - minX;
}

// A stage's ring picture moves the frame on to another layer
// (animation/rig-rings.ts), as the Wardrobe's do when it zooms out for a
// Victory: the Void Knight's greatsword was gone after its first moment.
describe("a skin's moment goes on when its frame moves to another layer", () => {
  it.each([
    ["voltkit-stormcrown", "celebrating"],
    ["voltkit-stormcrown", "greeting"],
    ["voltkit-goldmend", "celebrating"],
    ["voltkit-goldmend", "greeting"],
    ["voltkit-sky-pirates", "celebrating"],
    ["voltkit-hua-yun", "celebrating"],
  ] as const)("%s, %s", (skin, moment) => {
    expect(widthLater(skin, { [moment]: true })).toBeGreaterThan(
      widthLater(skin, {}) + 15,
    );
  });
});
