import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { neckRing } from "../../apps/client/src/skins/neck-ring";
import { drawClassic } from "./classic-cast";

drawClassic();
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

/** What a champion's Abyssal Expedition suit draws in profile, facing left. */
const suited = (id: CharacterId) => {
  useRedesign(id, POLISHED[id]!);
  return creatureLayers(id, "left", "normal", {
    skin: `${id}-abyssal-expedition`,
  });
};
/** The clip its cloth is cut to: its first and last x. */
const span = (svg: string) => {
  const [, d, by] = /d="([^"]+)" transform="translate\(([\d.]+) 0\)"/.exec(
    /<clipPath id="epic-cut[\s\S]*?<\/clipPath>/.exec(svg)![0],
  )!;
  const xs = [...d.matchAll(/(-?[\d.]+) -?[\d.]+/g)].map(([, x]) => +x + +by);
  return [Math.min(...xs), Math.max(...xs)] as const;
};

describe("Abyssal Expedition's suit on a redesigned body, in profile", () => {
  it.each(IDS)("%s: it goes round the body, from chest to back", (id) => {
    const { defs, layers } = suited(id);
    const [front, back] = span(defs + layers.body!);
    const ring = neckRing(id, "left");
    expect(front).toBeLessThan(ring.at(0, 1)[0]);
    // Over Duskveil's robe it is short, as every garment there is.
    expect(back).toBeGreaterThan(id === "duskveil" ? 110 : ring.at(1, 1)[0]);
  });

  it.each(IDS)("%s: its collar goes round the neck", (id) => {
    expect(suited(id).layers.scarf).toContain(neckRing(id, "left").band);
  });
});

describe("arms that hold something, bare out of the suit", () => {
  it.each(["tidefin", "astrabun", "mossloth"] as const)(
    "%s: a seam goes round the near one",
    (id) => {
      const seam = /stroke-width="2\.2"/;
      expect(suited(id).layers.armR).toMatch(seam);
      const bare = creatureLayers(id, "left", "normal", null).layers.armR;
      expect(bare).not.toMatch(seam);
    },
  );
});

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
    it.each(["wayfarer", "abyssal-expedition"])(
      "%s: the arm's lines go on up to the chin",
      (skin) => {
        expect(Math.max(...tops(null)), "bare: open").toBeGreaterThan(120);
        expect(Math.max(...tops(skin))).toBeLessThan(116);
      },
    );
  },
);

it.each(["wayfarer", "abyssal-expedition"])(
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
