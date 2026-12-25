import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureLayers,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import { drawClassic } from "./classic-cast";

// Owner, 9 Dec: Pyranda's ears, swaying in battle, showed a gap where they
// met the head and a bottom with no outline. They had been clipped to
// outside the head's outline, but the clip lived in the ears' own picture:
// the battle rig turns and stretches the ears (and the far ears with them)
// on their own, so the clip turned too and its cut left the head's line.
// A part that sways on its own tucks behind the head by drawing order
// instead (the far ears' layer draws behind the head in every view), never
// by a clip against another part. A clip to the piece's own outline (a 2.0
// ear's fur and light kept inside it) turns with it, and is fine. tests/visual/ear-joint.spec.ts looks at
// Pyranda's joint through the whole sway.
const SWAYING = ["ears", "earFar"] as const;

/** The clips in a layer that aren't an outline the layer draws itself. */
function foreignClips(layer: string, defs: string) {
  const clips = [...layer.matchAll(/clip-path="url\(#([^)]+)\)"/g)];
  return clips.filter(([, id]) => {
    const clip = new RegExp(`<clipPath id="${id}"[^>]*>(.*?)</clipPath>`, "s");
    const outline = (defs + layer).match(clip)?.[1].match(/ d="([^"]+)"/)?.[1];
    return !outline || !layer.includes(`<path d="${outline}"`);
  });
}

describe("parts that sway on their own", () => {
  it("are never clipped by another part (a clip turns with them and cuts them open)", () => {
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
          const { layers, defs } = creatureLayers(id, dir, "normal", look);
          for (const part of SWAYING)
            if (foreignClips(layers[part] ?? "", defs).length)
              found.push(`${id} ${look?.skin ?? "own look"} ${dir} ${part}`);
        }
    }
    expect(found).toEqual([]);
  });

  it("knows another part's outline from the piece's own", () => {
    const defs = '<clipPath id="a"><path d="M0 0H9"/></clipPath>';
    const cut = '<g clip-path="url(#a)"><path d="M1 1H5"/></g>';
    expect(foreignClips(cut, defs)).toHaveLength(1);
    expect(foreignClips(`<path d="M0 0H9" fill="red"/>${cut}`, defs)).toEqual(
      [],
    );
  });

  it("put version 1's Pyranda's front ears behind its head", () => {
    drawClassic(["pyranda"]);
    const { layers } = creatureLayers("pyranda", "down");
    // Its left ear's outline starts at the base, inside the head.
    const ear = 'd="M92 86L80 68';
    expect(layers.earFar).toContain(ear);
    expect(layers.ears).not.toContain(ear);
  });
});
