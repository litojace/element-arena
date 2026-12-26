import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
import { isRedrawn } from "./redrawn-mythicals";

afterEach(() => useRedesign("duskveil", null));

/**
 * Skins that hang a light of their own from Duskveil's crook. One drawn anew
 * as a whole costume brings the crook as well.
 */
const OWN_LIGHT = Object.keys(SKIN_ART).filter(
  (skin) =>
    skin.startsWith("duskveil-") &&
    SKIN_ART[skin].heldOff &&
    !isRedrawn(skin) &&
    !tailoredFor(skin),
);

describe("the redesigned Duskveil's crook when a skin hangs its own light", () => {
  it.each(OWN_LIGHT)("%s: keeps the glow and the cord it hangs by", (skin) => {
    useRedesign("duskveil", POLISHED.duskveil!);
    for (const view of ["down", "left", "right", "up"] as const) {
      const tail = creatureSvgRenderer("duskveil", view, "normal", { skin })(
        "tail",
      );
      expect(tail, view).not.toContain("data-held");
      expect(tail, view).toMatch(/fill="url\(#[^)]*lamp\)"/);
      expect(tail, view).toContain('d="M0.0 5.0L0.0 14.0"');
    }
  });
});
