import { afterEach, describe, expect, it } from "vitest";
import { creaturePalette } from "../../apps/client/src/creature-palette";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { luminance } from "../../apps/client/src/skins/eye-depth";
import { cutBox } from "../../apps/client/src/skins/rare-fashion";
import { fashionCut } from "../../apps/client/src/skins/fashion-fits";
import { isLong } from "../../apps/client/src/skins/long-garments";
import { outfitCloth } from "../../apps/client/src/skins/modern-fashion";
import { sleeveOf } from "../../apps/client/src/skins/sleeves";
import { drawClassic } from "./classic-cast";
import { drawOlder } from "./older-drawing";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();

const worn = (
  id: "lumoth" | "voltkit" | "coilemur" | "pyranda",
  name: string,
) => sleeveOf(id, SKIN_ART[`${id}-${name}`], creaturePalette[id]);

afterEach(() => {
  for (const id of ["lumoth", "voltkit", "coilemur", "pyranda"] as const)
    useRedesign(id, null);
});

describe("a costume's sleeves", () => {
  drawOlder("lumoth-sun-dynasty");

  it("are worn on a redesigned body only", () => {
    expect(worn("lumoth", "hon-viet")).toBeNull();
    useRedesign("lumoth", POLISHED.lumoth!);
    expect(worn("lumoth", "hon-viet")).toMatchObject({ cut: "fitted" });
    expect(sleeveOf("lumoth", undefined, creaturePalette.lumoth)).toBeNull();
  });

  it("are cut from the cloth of the front: a pirate's shirt, not the vest over it", () => {
    useRedesign("pyranda", POLISHED.pyranda!);
    expect(worn("pyranda", "sky-pirates")?.cloth).toBe("#f4ecd8");
  });

  it("hang wide on a haori, and are left off a wrestler", () => {
    useRedesign("voltkit", POLISHED.voltkit!);
    useRedesign("coilemur", POLISHED.coilemur!);
    expect(worn("voltkit", "wa-no-kokoro")?.cut).toBe("wide");
    expect(worn("coilemur", "alma-mexicana")).toBeNull();
  });

  it("are lighter than a dark front they lie on", () => {
    useRedesign("voltkit", POLISHED.voltkit!);
    const front = outfitCloth("wa", "voltkit", creaturePalette.voltkit)!.cloth;
    const sleeve = worn("voltkit", "wa-no-kokoro")!.cloth;
    expect(luminance(sleeve)).toBeGreaterThan(luminance(front) * 1.4);
  });

  it("are worn with the Rare robes, not with the field jacket", () => {
    useRedesign("pyranda", POLISHED.pyranda!);
    expect(worn("pyranda", "moonlit-tea")?.cut).toBe("wide");
    expect(worn("pyranda", "astral-court")?.cut).toBe("fitted");
    expect(worn("pyranda", "wayfarer")).toBeNull();
  });

  it("go up with a raised arm", () => {
    useRedesign("lumoth", POLISHED.lumoth!);
    const cloth = worn("lumoth", "sun-dynasty")!.cloth;
    for (const arms of ["rest", "raised"] as const) {
      const draw = creatureSvgRenderer(
        "lumoth",
        "down",
        "normal",
        { skin: "lumoth-sun-dynasty" },
        false,
        arms,
      );
      expect(draw("armR"), arms).toContain(cloth);
    }
  });
});

describe("a robe", () => {
  it("reaches the feet on a redesigned body, and a jacket the hips", () => {
    const bottom = (long: boolean) =>
      cutBox(fashionCut("voltkit", "down", "wayfarer", long)).y1;
    expect(isLong("wa", "voltkit")).toBe(false);
    const today = bottom(true);
    expect(today).toBe(bottom(false));
    useRedesign("voltkit", POLISHED.voltkit!);
    expect(isLong("wa", "voltkit")).toBe(true);
    expect(isLong("sun", "voltkit")).toBe(false);
    expect(bottom(true)).toBeGreaterThan(bottom(false) + 8);
  });
});
