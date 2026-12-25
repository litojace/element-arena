import { carriedLayer } from "../../apps/client/src/art/creature-part-order";
import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvg,
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { REAR_ARMS_MIRRORED } from "../../apps/client/src/creature-profile";
import { freePaw } from "../../apps/client/src/skins/free-paw";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { drawClassic } from "./classic-cast";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();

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
        const { arm } = freePaw({
          id,
          back: dir === "up",
          side: dir === "left" ? -1 : 0,
        });
        const svg = part(id, "rainy-day", dir, arm);
        const held =
          /<g transform="rotate\(-?[\d.]+ [\d.-]+ ([\d.]+)\)">(?:(?!<\/g>)[\s\S])*?stroke="#7a5a3a"[\s\S]*?fill="(#\w+)"/.exec(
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
      ["down", carriedLayer("pangrove")],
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
      // Its tail's whole layer is turned over from behind already, and the
      // arms of those who hold something (REAR_ARMS_MIRRORED).
      if (id !== "astrabun")
        expect(patches("up", "tail"), id).not.toContain("matrix(-1");
      const arms = expect(patches("up", "armL"), id);
      if (REAR_ARMS_MIRRORED.has(id)) arms.not.toContain("matrix(-1");
      else arms.toContain("matrix(-1");
    }
  });

  it("Pangrove's straw hat has its hibiscus on the side we see in profile", () => {
    useRedesign("pangrove", POLISHED.pangrove!);
    const flower = /cx="([\d.]+)"[^>]*fill="#ff5a8a"/.exec(
      part("pangrove", "starlight-idol", "down", "flame"),
    )!;
    expect(Number(flower[1])).toBeGreaterThan(110);
  });

  it("Tidefin's koi hat is one koi, lying the same way from behind", () => {
    useRedesign("tidefin", POLISHED.tidefin!);
    const mouth = (dir: View) => {
      const [, x] = /<ellipse cx="([\d.]+)"[^>]*rx="3.4"/.exec(
        part("tidefin", "wa-no-kokoro", dir, "flame"),
      )!;
      return Number(x);
    };
    expect(mouth("down")).toBeLessThan(80);
    expect(mouth("up")).toBeCloseTo(200 - mouth("down"), 0);
  });

  it.each(["hon-viet", "wa-no-kokoro"])(
    "Astrabun's moon hangs at one height in every view: %s",
    (skin) => {
      useRedesign("astrabun", POLISHED.astrabun!);
      const [front, side, back] = (["down", "left", "up"] as const).map(
        (dir) =>
          /data-backdrop="[\d.]+ ([-\d.]+)/.exec(
            part("astrabun", skin, dir, "wings"),
          )![1],
      );
      expect(side).toBe(front);
      expect(back).toBe(front);
    },
  );

  it("Astrabun's pampas has inked plumes", () => {
    useRedesign("astrabun", POLISHED.astrabun!);
    const plumes = part("astrabun", "wa-no-kokoro", "down", "flame").match(
      /data-plume="1"[^>]*stroke="#[^"]+" stroke-width/g,
    );
    expect(plumes).toHaveLength(2);
  });

  it("Pangrove's golden sap has one stem, not the body's sprout too", () => {
    useRedesign("pangrove", POLISHED.pangrove!);
    const top = part("pangrove", "golden-sap", "down", "flame");
    expect(top).toContain("#2f7a2f");
    expect(top.match(/M100 5[23]Q/g)).toBeNull();
  });

  it("a jetpack's painted stripe ends inside its outline", () => {
    for (const id of CHAMPIONS) {
      useRedesign(id, POLISHED[id]!);
      const skin = Object.keys(SKIN_ART).find(
        (s) =>
          s.startsWith(`${id}-`) &&
          SKIN_ART[s].accessories?.includes("mecha-pack"),
      )!;
      for (const dir of ["down", "left", "up"] as const) {
        const svg = creatureSvg(id, dir, undefined, undefined, "normal", {
          skin,
          stage: 1,
        });
        // Each thruster: its shell, then the stripe across it.
        const shells = [
          ...svg.matchAll(
            /<path d="M([\d.]+) [\d.]+Q[\d.]+ [\d.]+ ([\d.]+) [\d.]+L[^"]*" fill="#dfe6f0"(?:(?!fill="#dfe6f0").)*?d="M([\d.]+) [\d.]+H([\d.]+)" fill="none" stroke="[^"]+" stroke-width="2.4"/g,
          ),
        ];
        expect(shells.length, `${skin} ${dir}`).toBeGreaterThan(1);
        for (const [, x0, x1, a, b] of shells) {
          // Half the stripe's round end, half the outline.
          expect(+a - 1.5, `${skin} ${dir}`).toBeGreaterThanOrEqual(+x0 - 0.7);
          expect(+b + 1.5, `${skin} ${dir}`).toBeLessThanOrEqual(+x1 + 0.7);
        }
      }
    }
  });

  it("white cloth is shaded lightly from behind", () => {
    for (const [id, skin] of [
      ["astrabun", "starlight-idol"],
      ["glacelle", "starlight-idol"],
      ["cindrake", "neon-campus"],
    ] as const) {
      useRedesign(id, POLISHED[id]!);
      const back = part(id, skin, "up", "body") + part(id, skin, "up", "scarf");
      expect(back, `${id} ${skin}`).toContain("url(#epic-pale-h)");
      expect(back, `${id} ${skin}`).not.toContain("url(#epic-cloth-h)");
    }
    const dark = creatureSvg("tidefin", "up", undefined, undefined, "normal", {
      skin: "tidefin-hero-squad",
      stage: 1,
    });
    expect(dark).toContain("url(#epic-cloth-h)");
  });

  it("the peak of Pangrove's shako grows from the hat in profile", () => {
    useRedesign("pangrove", POLISHED.pangrove!);
    const top = part("pangrove", "neon-campus", "left", "flame");
    // The crown's foot, then the peak's inner end.
    const [, foot] = /A[\d.]+ [\d.]+ 0 0 1 [\d.]+ ([\d.]+)Z/.exec(top)!;
    const [, inner] =
      /<path d="M[^"]* ([\d.]+)Z" fill="#2a2a36"(?![^]*#2a2a36)/.exec(top)!;
    expect(Number(inner)).toBeLessThan(Number(foot) + 2.5);
  });
});
