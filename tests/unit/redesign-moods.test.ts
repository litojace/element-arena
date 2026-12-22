import { afterEach, describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";

/**
 * A redesigned champion fights with the face it has today: Duskveil and
 * Shadopus draw eyes of their own and lost the brow of the "focus" mood, so
 * they looked calm in a fight (22 Dec 2026).
 */
const IDS = Object.keys(CHARACTERS) as CharacterId[];
/** The brow is the only line this wide with this slant on an eye's layer. */
const BROW =
  /<path d="M[\d.]+ [\d.]+L[\d.]+ [\d.]+" stroke="[^"]+" stroke-width="4.4"/g;
const brows = (
  id: CharacterId,
  dir: "down" | "left",
  mood: "normal" | "focus",
) => (creatureLayers(id, dir, mood).layers.eyes.match(BROW) ?? []).length;

afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

describe("a redesigned champion's fighting face", () => {
  it.each(IDS)("%s frowns when it fights, as today", (id) => {
    for (const dir of ["down", "left"] as const) {
      useRedesign(id, null);
      const today = brows(id, dir, "focus");
      expect(today, `${dir}, today`).toBeGreaterThan(0);
      useRedesign(id, POLISHED[id]!);
      expect(brows(id, dir, "focus"), `${dir}, new`).toBe(today);
      expect(brows(id, dir, "normal"), `${dir}, at rest`).toBe(0);
    }
  });
});
