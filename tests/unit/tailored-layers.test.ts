import { afterEach, describe, expect, it } from "vitest";
import { lumeDrawings, partsFor } from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureLayers,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { championOf } from "../../scripts/costumes-2-0/groups";
import { SKIN_STAGES } from "../../scripts/costumes-2-0/looks";

// Those that wait for a yes as well: a fault is cheaper to find before it.
offerWaiting();
const skins = tailoredSkins();
const VIEWS = ["down", "left", "up"] as const;
const wearing = (skin: string) => {
  const id = championOf(skin);
  useRedesign(id, POLISHED[id]!);
  return id;
};

describe.each(skins)("%s", (skin) => {
  afterEach(() => useRedesign(championOf(skin), null));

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

  // Pangrove's bamboo hat was on the hat layer, which its rig leaves out: whole
  // in every still picture, and bareheaded in the game.
  it("dresses only the parts its champion's rig draws", () => {
    const drawn = partsFor(wearing(skin));
    for (const dir of VIEWS)
      for (const arms of ["rest", "raised"] as const) {
        const view = { dir, facing: dir, armsDir: dir, arms };
        const dressed = tailoredFor(skin)!.dress({
          ...view,
          stage: 1,
          small: false,
        });
        expect(drawn, `${dir}, ${arms}`).toEqual(
          expect.arrayContaining(Object.keys(dressed)),
        );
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
