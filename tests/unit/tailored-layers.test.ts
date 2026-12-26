import { afterEach, describe, expect, it } from "vitest";
import { lumeDrawings, partsFor } from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureLayers,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { armsDrawnAs } from "../../apps/client/src/skins/tailored/wear";
import {
  championOf,
  GROUPS,
  SKIN_STAGES,
} from "../../scripts/costumes-2-0/looks";

const skins = Object.values(GROUPS).flat();
const VIEWS = ["down", "left", "up"] as const;
const wearing = (skin: string) => {
  const id = championOf(skin);
  useRedesign(id, POLISHED[id]!);
  return id;
};

describe.each(skins)("%s", (skin) => {
  afterEach(() => useRedesign(championOf(skin), null));

  // A mantle, a halo and pauldrons once showed on every sheet and in no match.
  it("puts nothing on a layer its champion's rig doesn't draw", () => {
    const drawn = new Set<string>(partsFor(wearing(skin)));
    for (const stage of SKIN_STAGES)
      for (const dir of VIEWS) {
        const dressed = tailoredFor(skin)!.dress({
          dir,
          armsDir: armsDrawnAs(championOf(skin), dir),
          stage,
          arms: "rest",
          small: false,
        });
        const lost = Object.entries(dressed)
          .filter(
            ([part, { under, over }]) => (under || over) && !drawn.has(part),
          )
          .map(([part]) => part);
        expect(lost, `stage ${stage}, ${dir}`).toEqual([]);
      }
  });

  it("defines each gradient and clip of a part once", () => {
    const id = wearing(skin);
    for (const stage of SKIN_STAGES)
      for (const dir of VIEWS) {
        const { layers } = creatureLayers(id, dir, "normal", { skin, stage });
        for (const part of Object.keys(layers) as CreaturePart[]) {
          const ids = [...layers[part].matchAll(/\sid="([^"]+)"/g)].map(
            ([, name]) => name,
          );
          const twice = ids.filter((name, i) => ids.indexOf(name) !== i);
          expect(twice, `stage ${stage}, ${dir}, ${part}`).toEqual([]);
        }
      }
  });

  // Each is one more layer, laid on with another blend than the part under it:
  // six Void Knights with every rune alight tripled a fight's draw calls. So a
  // Mythical (`whole`) has the one living light, in what its champion holds.
  it("lights few parts in any view, and a Mythical only what it holds", () => {
    const id = wearing(skin),
      mythical = !!tailoredFor(skin)!.whole;
    for (const stage of SKIN_STAGES)
      for (const dir of VIEWS) {
        const { layers } = creatureLayers(id, dir, "normal", { skin, stage });
        const lights = Object.entries(layers).flatMap(([part, svg]) =>
          lumeDrawings(`<svg viewBox="0 0 200 200">${svg}</svg>`).map(
            ({ layer }) => ({ part, living: !!layer.living }),
          ),
        );
        const where = `stage ${stage}, ${dir}: ${lights.map((l) => l.part)}`;
        const alight = new Set(lights.map((l) => l.part));
        expect(alight.size, where).toBeLessThanOrEqual(mythical ? 1 : 3);
        if (mythical) {
          expect(lights.length, where).toBeLessThanOrEqual(1);
          expect(
            lights.every((l) => l.living),
            where,
          ).toBe(true);
        }
      }
  });
});
