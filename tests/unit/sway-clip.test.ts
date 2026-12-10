import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureLayers,
  type SkinLook,
} from "../../apps/client/src/creature-design";

// Owner, 9 Dec: Pyranda's ears, swaying in battle, showed a gap where they
// met the head and a bottom with no outline. They had been clipped to
// outside the head's outline, but the clip lived in the ears' own picture:
// the battle rig turns and stretches the ears (and the far ears with them)
// on their own, so the clip turned too and its cut left the head's line.
// A part that sways on its own tucks behind the head by drawing order
// instead (the far ears' layer draws behind the head in every view), never
// by a clip against another part. tests/visual/ear-joint.spec.ts looks at
// Pyranda's joint through the whole sway.
const SWAYING = ["ears", "earFar"] as const;

describe("parts that sway on their own", () => {
  it("are never clipped (a clip turns with them and cuts them open)", () => {
    const found: string[] = [];
    for (const id of FIGHTER_IDS) {
      const looks: (SkinLook | null)[] = [
        null,
        ...CHAMPION_SKINS.filter((s) => s.champion === id).map(
          (s) => ({ skin: s.id }) as SkinLook,
        ),
      ];
      for (const look of looks)
        for (const dir of ["down", "left", "right", "up"] as const) {
          const { layers } = creatureLayers(id, dir, "normal", look);
          for (const part of SWAYING)
            if (/clip-path=/.test(layers[part] ?? ""))
              found.push(`${id} ${look?.skin ?? "own look"} ${dir} ${part}`);
        }
    }
    expect(found).toEqual([]);
  });

  it("put Pyranda's front ears behind its head", () => {
    const { layers } = creatureLayers("pyranda", "down");
    // Its left ear's outline starts at the base, inside the head.
    const ear = 'd="M92 86L80 68';
    expect(layers.earFar).toContain(ear);
    expect(layers.ears).not.toContain(ear);
  });
});
