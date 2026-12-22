import { afterEach, describe, expect, it } from "vitest";
import { creaturePalette } from "../../apps/client/src/creature-palette";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { sleeveOf } from "../../apps/client/src/skins/sleeves";

const worn = (
  id: "lumoth" | "voltkit" | "coilemur" | "pyranda",
  name: string,
) => sleeveOf(id, SKIN_ART[`${id}-${name}`], creaturePalette[id]);

afterEach(() => {
  for (const id of ["lumoth", "voltkit", "coilemur", "pyranda"] as const)
    useRedesign(id, null);
});

describe("a costume's sleeves", () => {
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

  it("go up with a raised arm", () => {
    useRedesign("lumoth", POLISHED.lumoth!);
    const cloth = worn("lumoth", "hon-viet")!.cloth;
    for (const arms of ["rest", "raised"] as const) {
      const draw = creatureSvgRenderer(
        "lumoth",
        "down",
        "normal",
        { skin: "lumoth-hon-viet" },
        false,
        arms,
      );
      expect(draw("armR"), arms).toContain(cloth);
    }
  });
});
