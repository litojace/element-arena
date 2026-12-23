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
  "shadopus",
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
      // Pangrove's ears are over its head from the front too.
      expect(
        part(id, skin, "down", id === "pangrove" ? "head" : top),
        "in front",
      ).toContain(piece);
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

  it.each([
    ["hero-squad", "skin-modern-hero"],
    ["sky-pirates", "skin-modern-pirates"],
    ["sun-dynasty", "skin-modern-sun"],
    ["grand-prix", "skin-modern-racing"],
  ] as const)("pangrove, %s: its band is under both ears", (skin, piece) => {
    expect(part("pangrove", skin, "down", "head"), "today").not.toContain(
      piece,
    );
    useRedesign("pangrove", POLISHED.pangrove!);
    expect(part("pangrove", skin, "down", "head")).toContain(piece);
  });

  it("Pangrove's hibiscus stays over the ear it is tucked by", () => {
    const petal = "#ff5a8a";
    useRedesign("pangrove", POLISHED.pangrove!);
    for (const dir of ["down", "left"] as const) {
      expect(part("pangrove", "sky-pirates", dir, "flame")).toContain(petal);
      expect(part("pangrove", "sky-pirates", dir, "head")).not.toContain(petal);
    }
  });

  it.each([
    ["astrabun", "hon-viet", "#ffe08a"],
    ["astrabun", "wa-no-kokoro", "#fff3c4"],
  ] as const)(
    "%s, %s: the moon behind its head is seen from behind",
    (id, skin, moon) => {
      const disc = () =>
        part(id, skin, "up", "wings")
          .split("<circle")
          .some((c) => c.includes("data-backdrop") && c.includes(moon));
      expect(disc(), "today").toBe(false);
      useRedesign(id, POLISHED[id]!);
      expect(disc()).toBe(true);
    },
  );

  it.each([
    ["starlight-idol", "#d79a4e", "the ukulele"],
    ["hua-yun", "#c8a060", "the tea basket"],
  ] as const)(
    "pangrove, %s (%s): %s is on its back in profile",
    (skin, own) => {
      expect(part("pangrove", skin, "left", "wings"), "today").not.toContain(
        own,
      );
      useRedesign("pangrove", POLISHED.pangrove!);
      expect(part("pangrove", skin, "left", "wings")).toContain(own);
    },
  );

  it("Tidefin's flower crown is of flowers in profile too", () => {
    const petals = () =>
      part("tidefin", "alma-mexicana", "left", "flame").split("<circle").length;
    const today = petals();
    useRedesign("tidefin", POLISHED.tidefin!);
    expect(petals()).toBeGreaterThan(today * 4);
  });

  it("Pangrove's parasol is on its pole in every view", () => {
    useRedesign("pangrove", POLISHED.pangrove!);
    for (const [dir, layer] of [
      ["down", "body"],
      ["left", "body"],
      ["up", "scarf"],
    ] as const) {
      const prop = part("pangrove", "wa-no-kokoro", dir, layer).split(
        'data-prop="pole"',
      )[1]!;
      const [, y] = /L[\d.]+ ([\d.]+)" fill="none" stroke="#7a5a3a"/.exec(
        prop,
      )!;
      const [, rim] = /M[\d.]+ ([\d.]+)Q[^"]*" fill="#d8283e"/.exec(prop)!;
      expect(Number(y), dir).toBeLessThan(Number(rim));
    }
  });

  it("a coat's patches are on the same side of the body from behind", () => {
    for (const [id, skin] of [
      ["tidefin", "koi-pond"],
      ["astrabun", "clover"],
      ["shadopus", "tide-pool"],
    ] as const) {
      useRedesign(id, POLISHED[id]!);
      const patches = (dir: View, layer: CreaturePart) =>
        part(id, skin, dir, layer).split(`-m-${layer})" stroke="none"`)[1]!;
      expect(patches("up", "head"), id).toContain("matrix(-1 0 0 1 200 0)");
      expect(patches("down", "head"), id).not.toContain("matrix(-1");
      expect(patches("left", "head"), id).not.toContain("matrix(-1");
      // The arms' whole layers are turned over from behind already.
      expect(patches("up", "armL"), id).not.toContain("matrix(-1");
    }
  });

  it("Pangrove's straw hat has its hibiscus on the side we see in profile", () => {
    useRedesign("pangrove", POLISHED.pangrove!);
    const flower = /cx="([\d.]+)"[^>]*fill="#ff5a8a"/.exec(
      part("pangrove", "starlight-idol", "down", "flame"),
    )!;
    expect(Number(flower[1])).toBeGreaterThan(110);
  });
});
