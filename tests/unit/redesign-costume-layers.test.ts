import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";

type View = "down" | "left" | "up";
const part = (id: CharacterId, skin: string, dir: View, name: CreaturePart) =>
  creatureSvgRenderer(id, dir, "normal", { skin: `${id}-${skin}` })(name);

const CHAMPIONS = [
  "cindrake",
  "pangrove",
  "tidefin",
  "duskveil",
  "astrabun",
  "lumoth",
  "terradon",
] as const;
afterEach(() => {
  for (const id of CHAMPIONS) useRedesign(id, null);
});

describe("costumes on the redesigned champions", () => {
  it.each([
    ["cindrake", "volcano-forge", "hat", "skin-goggles"],
    ["cindrake", "sun-dynasty", "hat", "skin-modern-sun"],
    ["cindrake", "neon-campus", "hat", "skin-modern-campus"],
    ["pangrove", "sun-dynasty", "flame", "skin-modern-sun"],
    ["pangrove", "hero-squad", "flame", "skin-modern-hero"],
  ] as const)(
    "%s, %s: its band goes behind the near horn or ear in profile",
    (id, skin, top, piece) => {
      expect(part(id, skin, "left", top), "today").toContain(piece);
      useRedesign(id, POLISHED[id]!);
      expect(part(id, skin, "left", top)).not.toContain(piece);
      expect(part(id, skin, "left", "head")).toContain(piece);
      expect(part(id, skin, "down", top), "in front").toContain(piece);
    },
  );

  it.each([
    ["cindrake", "#d8342c"],
    ["tidefin", "#3f8fe0"],
    ["duskveil", "#8a90a6"],
    ["astrabun", "#ff8fbe"],
    ["pangrove", "#d8342c"],
    ["lumoth", "#5fbf5a"],
    ["terradon", "#5fbf5a"],
  ] as const)(
    "%s, rainy-day: what keeps it dry is on its stick, at one height",
    (id, own) => {
      useRedesign(id, POLISHED[id]!);
      const heights = (["down", "left", "up"] as const).map((dir) => {
        // In front behind the body, in profile on the far shoulder.
        const layer = { down: "body", left: "wings", up: "scarf" } as const;
        const svg = part(id, "rainy-day", dir, layer[dir]);
        const held =
          /<g transform="rotate\(-?\d+ [\d.-]+ ([\d.]+)\)">(?:(?!<\/g>)[\s\S])*?stroke="#7a5a3a"[\s\S]*?fill="(#\w+)"/.exec(
            svg,
          );
        expect(held?.[2], `${dir}: on the stick`).toBe(own);
        return held![1];
      });
      expect(new Set(heights).size, heights.join(" ")).toBe(1);
    },
  );

  it("Cindrake's glowing cracks leave its paws and bracers alone", () => {
    const crack = "#ffb44d";
    const arms = () =>
      (["down", "left", "up"] as const).flatMap((dir) =>
        (["armL", "armR"] as const).filter((arm) =>
          part("cindrake", "volcano-forge", dir, arm).includes(crack),
        ),
      );
    expect(arms().length, "today").toBeGreaterThan(0);
    useRedesign("cindrake", POLISHED.cindrake!);
    expect(arms()).toEqual([]);
    expect(part("cindrake", "volcano-forge", "down", "body")).toContain(crack);
  });
});
