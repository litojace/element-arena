import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import "../../apps/client/src/skins/tailored/index";

// Auralynx wears a cut crystal on each forearm. Under a long sleeve only its
// ends showed, past the cloth: the costume takes it off, and no other skin does.
/** Its free arm: the other one closes on its staff. */
const arm = (skin: string | null, arms: "rest" | "raised") =>
  creatureSvgRenderer(
    "auralynx",
    "down",
    "normal",
    skin ? { skin, stage: 1 } : null,
    false,
    arms,
  )("armL");
/** The dark cord the crystal hangs on. */
const CORD = 'd="M-8 1Q0 5 8 1"';

describe("a costume over bare wrists", () => {
  beforeEach(() => useRedesign("auralynx", POLISHED.auralynx!));
  afterEach(() => useRedesign("auralynx", null));
  it.each(["rest", "raised"] as const)("takes the crystal off, %s", (arms) => {
    expect(arm(null, arms)).toContain(CORD);
    expect(arm("auralynx-abyssal-expedition", arms)).toContain(CORD);
    expect(arm("auralynx-hon-viet", arms)).not.toContain(CORD);
  });
});
