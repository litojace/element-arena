import { describe, expect, it } from "vitest";
import {
  bossSurface,
  type BossMaterial,
} from "../../apps/client/src/boss-materials";
import { FIGHTER_IDS } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";

describe("painted world materials", () => {
  it.each<BossMaterial>(["scales", "feathers", "cloud", "velvet", "pearl"])(
    "%s lighting stays inside the original boss ellipse",
    (material) => {
      const ellipses: number[][] = [];
      const g: any = new Proxy(
        {},
        {
          get:
            (_, method) =>
            (...args: number[]) => {
              if (method === "fillEllipse") ellipses.push(args);
              return g;
            },
        },
      );
      bossSurface(g, 100, 80, 120, 90, 0x65bcca, material);
      for (const [x, y, w, h] of ellipses) {
        // An inner ellipse with the same aspect ratio fits if its normalised
        // centre offset plus its radius is at most the original radius.
        expect(
          Math.hypot((x - 100) / 60, (y - 80) / 45) + Math.max(w / 120, h / 90),
        ).toBeLessThanOrEqual(1.00001);
      }
    },
  );

  it("keeps a fading boss's alpha without accumulating translucent layers", () => {
    const calls: unknown[][] = [];
    const g: any = {
      fillStyle: (...a: unknown[]) => {
        calls.push(a);
        return g;
      },
      fillEllipse: () => g,
    };
    bossSurface(g, 0, 0, 100, 80, 0x65bcca, "scales", 0.3);
    expect(calls).toEqual([[0x65bcca, 0.3]]);
  });

  it.each(FIGHTER_IDS)(
    "draws %s without brush-mark materials in every view (owner, 4 Dec)",
    (id) => {
      for (const dir of ["down", "left", "right", "up"] as const) {
        const { defs, layers } = creatureLayers(id, dir);
        expect(defs).not.toContain(`${id}-${dir}-surface`);
        for (const layer of Object.values(layers))
          expect(layer).not.toContain('class="champion-material"');
      }
    },
  );
});
