import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { asideOnBack } from "../../apps/client/src/skins/aside-on-back";
import { haloHeight } from "../../apps/client/src/skins/halo-height";
import { brimVeil } from "../../apps/client/src/skins/hat-veil";
import { headSpan } from "../../apps/client/src/skins/head-fit";
import { capeInProfile } from "../../apps/client/src/skins/hero-cape";
import { drawClassic } from "./classic-cast";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();

const worn: CharacterId[] = [];
const redesigned = (id: CharacterId) => {
  worn.push(id);
  useRedesign(id, POLISHED[id]!);
};
const part = (
  id: CharacterId,
  dir: "down" | "left" | "up",
  skin: string,
  name: "flame" | "body" | "hat",
) => creatureSvgRenderer(id, dir, "normal", { skin: `${id}-${skin}` })(name);
/** The x and y of every point written "x y" in a path or drawing. */
const points = (svg: string) =>
  [...svg.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);

afterEach(() => {
  for (const id of worn.splice(0)) useRedesign(id, null);
});

describe("costume pieces on a redesigned champion", () => {
  it("moves a number or scroll off what sleeps in the middle of a back", () => {
    for (const id of ["wombolder", "mossloth"] as const) {
      expect(asideOnBack({ id }), `${id} today`).toBe(0);
      redesigned(id);
      expect(asideOnBack({ id }), id).toBeGreaterThan(20);
    }
    redesigned("glacelle");
    expect(asideOnBack({ id: "glacelle" })).toBe(0);
  });

  it("hangs a hat's veil from the brim, close to the head, its hem curved", () => {
    const cone = { x: 100, y: 40, w: 40 } as Parameters<typeof brimVeil>[1];
    const kit = (side: number, back: boolean) => ({
      id: "shadopus" as const,
      side,
      back,
      path: (d: string) => d,
      line: () => "",
    });
    expect(brimVeil(kit(0, true), cone)).toBeNull();
    redesigned("shadopus");
    // From the front it is behind the head.
    expect(brimVeil(kit(0, false), cone)).toBe("");
    const veil = points(brimVeil(kit(0, true), cone)!);
    const lowest = Math.max(...veil.map(([, y]) => y));
    const [l, r] = headSpan({ id: "shadopus", side: 0, back: true }, 60);
    expect(Math.min(...veil.map(([x]) => x))).toBeGreaterThan(l - 12);
    expect(Math.max(...veil.map(([x]) => x))).toBeLessThan(r + 12);
    const middle = veil.filter(([, y]) => y === lowest).map(([x]) => x);
    for (const x of middle) expect(Math.abs(x - 100)).toBeLessThan(12);
  });

  it("keeps the deerstalker's weave inside the hat as it rounds in", () => {
    const widths = () =>
      [
        ...part("shadopus", "left", "neon-campus", "flame").matchAll(
          /<path d="M(-?[\d.]+) [^"]*? (-?[\d.]+) -?[\d.]+"[^>]*#5a4a2c[^>]*>/g,
        ),
      ].map((m) => Number(m[2]) - Number(m[1]));
    redesigned("shadopus");
    const [low, middle, high] = widths();
    expect(low).toBeGreaterThan(middle);
    expect(middle).toBeGreaterThan(high);
  });

  it("pulls Wombolder's football helmet down over the back of the skull", () => {
    const lifted = "translate(0 -12)";
    expect(part("wombolder", "left", "stars-stripes", "flame")).toContain(
      lifted,
    );
    redesigned("wombolder");
    for (const dir of ["down", "left", "up"] as const)
      expect(
        part("wombolder", dir, "stars-stripes", "flame"),
        dir,
      ).not.toContain(lifted);
  });

  it("clothes the back of Glacelle's head in the parka's hood in profile", () => {
    const cloth = 'fill="#2c5f8c"';
    expect(part("glacelle", "left", "stars-stripes", "flame")).not.toContain(
      cloth,
    );
    redesigned("glacelle");
    for (const dir of ["left", "up"] as const)
      expect(part("glacelle", dir, "stars-stripes", "flame"), dir).toContain(
        cloth,
      );
  });

  it("lets a cape out past Duskveil's trailing robe", () => {
    const reach = (id: CharacterId) => {
      redesigned(id);
      const d = capeInProfile({ id, side: -1, C: 100, T: 124, B: 166, W: 30 })!;
      return Math.max(...points(d).map(([x]) => x));
    };
    expect(reach("duskveil")).toBeGreaterThan(reach("sunbara") + 20);
  });

  it("floats a halo above the moss and the leaves on a crown", () => {
    for (const id of ["mossloth", "pangrove"] as const) {
      const today = haloHeight(id, 60);
      redesigned(id);
      expect(haloHeight(id, 60), id).toBeLessThan(today - 10);
    }
  });

  it("tucks Sunbara's spare brush behind its ear, and holds its palette in its paws, clear of its chin", () => {
    const brush = () => {
      const [, x] =
        /<path d="M(-?[\d.]+) [^"]*"[^>]*stroke="#d9a35a"/.exec(
          part("sunbara", "left", "neon-campus", "hat"),
        ) ?? [];
      return Number(x);
    };
    const palette = (dir: "down" | "left") => {
      const [d] =
        /<path d="[^"]*"[^>]*#e6c08a/.exec(
          part("sunbara", dir, "neon-campus", "armR"),
        ) ?? [];
      return Math.min(...points(d!).map(([, y]) => y));
    };
    redesigned("sunbara");
    // The left view faces left: the back of the head is on the right.
    expect(brush()).toBeGreaterThan(120);
    // Its muzzle hangs to about 130 over the paws.
    expect(palette("down")).toBeGreaterThan(130);
    expect(palette("left")).toBeGreaterThan(130);
  });
});
