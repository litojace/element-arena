import { describe, expect, it } from "vitest";
import {
  onItsTorso,
  wearsCoat,
} from "../../scripts/series/engine/on-its-torso";
import type { Placed } from "../../scripts/series/engine/stage";
import type { Studio } from "../../scripts/series/engine/studio";
import type { Sleeve } from "../../scripts/series/props/sleeve";

const cloth = { base: "#ffd23f", light: "#fff0b0", deep: "#c07a14" };
const studioWith = (sleeve?: Sleeve) =>
  ({
    figures: {
      facing: () => "down",
      lookOf: () => sleeve && { skin: "voltkit-rainy-day", sleeve },
    },
  }) as unknown as Studio;
const VOLTKIT: Placed = { id: "voltkit", x: 0, y: 0, tall: 85 };
const PLAIN = studioWith(),
  COATED = studioWith({ cloth });
const folded = { arm: "armR", bones: { upper: 50, fore: -60 } } as const,
  hanging = { arm: "armR", bones: { upper: 24, fore: 4 } } as const;

describe("arms the scene bends, in a coat and without one", () => {
  it("sews a sleeve that folds in from the front on over its coat", () => {
    expect(onItsTorso(COATED, VOLTKIT, folded)).toBe(true);
    expect(onItsTorso(COATED, VOLTKIT, hanging)).toBe(false);
  });
  it("leaves who wears none as before: from the front, under the torso", () => {
    expect(wearsCoat(PLAIN, VOLTKIT)).toBe(false);
    expect(onItsTorso(PLAIN, VOLTKIT, folded)).toBe(false);
  });
});
