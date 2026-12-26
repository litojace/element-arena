import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import {
  creatureLayers,
  creatureSvgRenderer,
} from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { capeInProfile } from "../../apps/client/src/skins/hero-cape";
import {
  bladeLine,
  inMalletFrame,
} from "../../apps/client/src/skins/legend-details";

const DRESSED = [
  "halcyra",
  "mystowl",
  "tidefin",
  "wombolder",
  "sunbara",
  "shadopus",
  "astrabun",
  "pangrove",
  "mossloth",
  "duskveil",
] as const;
const drawn = (
  id: (typeof DRESSED)[number],
  dir: "down" | "left",
  skin?: string,
) =>
  creatureSvgRenderer(
    id,
    dir,
    "normal",
    skin ? { skin: `${id}-${skin}` } : undefined,
  );

afterEach(() => {
  for (const id of DRESSED) useRedesign(id, null);
});

describe("a redesigned champion in a costume", () => {
  it("opens Halcyra's wings over the garment, not over its own chest", () => {
    useRedesign("halcyra", POLISHED.halcyra!);
    for (const dir of ["down", "left"] as const) {
      expect(drawn("halcyra", dir)("armR"), dir).not.toContain("rotate(");
      expect(drawn("halcyra", dir, "hon-viet")("armR"), dir).toContain(
        "rotate(",
      );
    }
  });

  it("leaves Mystowl's diadem off under a cap or a pointed hat", () => {
    useRedesign("mystowl", POLISHED.mystowl!);
    const moon = "M85 57Q86 73";
    expect(drawn("mystowl", "down")("flame")).toContain(moon);
    for (const skin of ["scholar", "witchs-familiar"])
      expect(drawn("mystowl", "down", skin)("flame"), skin).not.toContain(moon);
  });

  it("holds the watering can under Wombolder's paw, not over it", () => {
    useRedesign("wombolder", POLISHED.wombolder!);
    const can = "#3fa05a";
    for (const dir of ["down", "left"] as const) {
      // The lines between its fingers: a sleeve hides the arm's own outline.
      const [, fingers] = drawn(
        "wombolder",
        dir,
      )("armR").match(
        / d="([^"]+)" fill="none" stroke="#\w+" stroke-width="[\d.]+" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/,
      )!;
      const dressed = drawn("wombolder", dir, "neon-campus")("armR");
      expect(dressed, dir).toContain(can);
      expect(dressed.lastIndexOf(can), dir).toBeLessThan(
        dressed.lastIndexOf(fingers),
      );
    }
  });

  it("wears a belt under the arm that hangs over it, and none over a costume's", () => {
    for (const [id, belt, front] of [
      // Both arms hang over it from the front too.
      ["tidefin", "-sash)", "body"],
      ["wombolder", "-belt)", "body"],
    ] as const) {
      useRedesign(id, POLISHED[id]!);
      expect(drawn(id, "down")(front), id).toContain(belt);
      expect(drawn(id, "down", "wayfarer")(front), id).not.toContain(belt);
      expect(drawn(id, "left")("scarf"), id).not.toContain(belt);
      expect(drawn(id, "left")("body"), id).toContain(belt);
      expect(drawn(id, "left", "wayfarer")("body"), id).not.toContain(belt);
    }
  });

  it("sews sleeves on every arm a costume dresses, whatever its shape", () => {
    const paths = (svg: string) => svg.match(/<path/g)?.length ?? 0;
    for (const [id, costume] of [
      ["sunbara", "hon-viet"],
      // Its Hồn Việt armor leaves the tentacles bare.
      ["shadopus", "wa-no-kokoro"],
      ["pangrove", "hon-viet"],
      ["mossloth", "hon-viet"],
      ["duskveil", "hon-viet"],
    ] as const) {
      useRedesign(id, POLISHED[id]!);
      for (const dir of ["down", "left"] as const)
        expect(
          paths(drawn(id, dir, costume)("armR")),
          `${id} ${dir}`,
        ).toBeGreaterThan(paths(drawn(id, dir)("armR")));
    }
  });

  it("holds Astrabun's staff from the foot of its handle to its head", () => {
    const upright = (x: number) => `<i x="${x}"/>`;
    expect(inMalletFrame({ back: false, side: 0 }, upright)).toBe(upright(151));
    useRedesign("astrabun", POLISHED.astrabun!);
    const [x, y] = POLISHED.astrabun!.propFoot!.down;
    expect(inMalletFrame({ back: false, side: 0 }, upright)).toContain(
      `translate(${x} ${y})`,
    );
  });

  it("hangs a hero's cape down the back in profile, never in front", () => {
    const body = { id: "sunbara", C: 100, T: 124, B: 166, W: 39 } as const;
    expect(capeInProfile({ ...body, side: -1 })).toBeNull();
    useRedesign("sunbara", POLISHED.sunbara!);
    expect(capeInProfile({ ...body, side: 0 })).toBeNull();
    const xs = (side: number) =>
      [
        ...capeInProfile({ ...body, side })!.matchAll(/(-?[\d.]+) -?[\d.]+/g),
      ].map((m) => Number(m[1]));
    // Facing left the back is on the right, and the other way round.
    expect(Math.min(...xs(-1))).toBeGreaterThan(body.C);
    expect(Math.max(...xs(1))).toBeLessThan(body.C);
  });

  /** How far left what is `color` reaches below the garment, facing left. */
  const reachesTo = (id: CharacterId, skin: string, color: string) => {
    const { body } = creatureLayers(id, "left", "normal", {
      skin: `${id}-${skin}`,
    }).layers;
    const pieces = body!.matchAll(
      new RegExp(`<path d="([^"]+)" fill="${color}"`, "g"),
    );
    const low = [...pieces]
      .flatMap(([, d]) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)])
      .filter(([, , y]) => +y > 150)
      .map(([, x]) => +x);
    return Math.min(...low);
  };
  it.each([
    ["mystowl", "hero-squad", "#1b1438"],
    ["coilemur", "alma-mexicana", "#d83a8a"],
  ] as const)(
    "keeps %s's cape (%s) off its legs and chest",
    (id, skin, color) => {
      useRedesign(id, POLISHED[id]!);
      expect(reachesTo(id, skin, color)).toBeGreaterThan(100);
    },
  );

  it("slings Mystowl's staff behind it", () => {
    const SHAFT = "#3a3070";
    useRedesign("mystowl", POLISHED.mystowl!);
    const { body, backpiece } = creatureLayers("mystowl", "down", "normal", {
      skin: "mystowl-hero-squad",
    }).layers;
    expect(body).not.toContain(SHAFT);
    expect(backpiece).toContain(SHAFT);
  });
});
