import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "@arena/shared";
import {
  creatureLayers,
  creatureSvg,
} from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";

// A 2.0 picture's gradients and clips. Two shapes painted with one gradient
// (Cindrake's two bracers, Sunbara's paws and feet) once defined it twice.
beforeAll(() => {
  for (const id of FIGHTER_IDS) useRedesign(id, POLISHED[id] ?? null);
});
afterAll(() => {
  for (const id of FIGHTER_IDS) useRedesign(id, null);
});
const VIEWS = ["down", "left", "right", "up"] as const;

describe.each(FIGHTER_IDS)("%s in 2.0", (id) => {
  it.each(VIEWS)("defines each id once, seen from %s", (dir) => {
    const ids = [...creatureSvg(id, dir).matchAll(/\sid="([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(ids.filter((name, i) => ids.indexOf(name) !== i)).toEqual([]);
  });

  it("cuts no ear or horn against another part: the cut would sway with it", () => {
    for (const dir of VIEWS) {
      const { layers } = creatureLayers(id, dir, "normal");
      for (const part of ["ears", "earFar"] as const)
        expect(layers[part] ?? "", `${part} ${dir}`).not.toMatch(/-tuck\d/);
    }
  });
});
