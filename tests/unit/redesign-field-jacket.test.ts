import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { drawClassic } from "./classic-cast";

drawClassic();
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

describe.each(["pyranda", "sunbara"] as const)(
  "%s's paws folded over a garment without sleeves",
  (id) => {
    /** Where the near arm's own line begins and ends: under the chin or below it. */
    const tops = (skin: string | null) => {
      useRedesign(id, POLISHED[id]!);
      const { armR } = creatureLayers(
        id,
        "left",
        "normal",
        skin ? { skin: `${id}-${skin}` } : null,
      ).layers;
      const [, edge] = / d="(M[^"]+)" fill="none"\/>/.exec(armR!)!;
      const at = [...edge.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)];
      return [+at[0][2], +at.at(-1)![2]];
    };
    it.each(["wayfarer"])(
      "%s: the arm's lines go on up to the chin",
      (skin) => {
        expect(Math.max(...tops(null)), "bare: open").toBeGreaterThan(120);
        expect(Math.max(...tops(skin))).toBeLessThan(116);
      },
    );
  },
);

it.each(["wayfarer"])(
  "Duskveil's wide sleeves come out from under the hood over a garment (%s)",
  (skin) => {
    useRedesign("duskveil", POLISHED.duskveil!);
    const top = (worn: string | null) => {
      const { armR } = creatureLayers(
        "duskveil",
        "down",
        "normal",
        worn ? { skin: `duskveil-${worn}` } : null,
      ).layers;
      const [, edge] = / d="(M[^"]+)" fill="none"\/>/.exec(armR!)!;
      const at = [...edge.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)];
      return Math.max(+at[0][2], +at.at(-1)![2]);
    };
    expect(top(null), "its mantle lies over the ends").toBeGreaterThan(120);
    expect(top(skin)).toBeLessThan(116);
  },
);

it.each(IDS)(
  "%s: a field jacket's line stops at its belt, not across the belly",
  (id) => {
    useRedesign(id, POLISHED[id]!);
    for (const dir of ["down", "left", "up"] as const) {
      const { body } = creatureLayers(id, dir, "normal", {
        skin: `${id}-wayfarer`,
      }).layers;
      expect(body, dir).toMatch(/clip-path="url\(#rare-wayfarer-[^"]*-hem\)"/);
    }
  },
);
