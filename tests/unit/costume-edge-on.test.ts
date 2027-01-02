import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { browPlace } from "../../apps/client/src/skins/tailored/props/edge-on";
import { swept } from "../../apps/client/src/skins/tailored/props/swept";

/** Each wears a flat thing at the middle of its front: in profile it is seen edge on. */
const EDGE_ON = [
  "astrabun-hero-squad",
  "astrabun-hua-yun",
  "astrabun-sky-pirates",
  "auralynx-hero-squad",
  "auralynx-hua-yun",
  "auralynx-sky-pirates",
  "auralynx-starlight-idol",
  "auralynx-sun-dynasty",
  "cindrake-hon-viet",
  "cindrake-stars-stripes",
  "cindrake-sun-dynasty",
  "coilemur-alma-mexicana",
  "coilemur-neon-campus",
  "coilemur-nova-vanguard",
  "duskveil-sky-pirates",
  "glacelle-alma-mexicana",
  "glacelle-nova-vanguard",
  "glacelle-sky-pirates",
  "glacelle-starlight-idol",
  "glacelle-sun-dynasty",
  "halcyra-neon-campus",
  "halcyra-starlight-idol",
  "halcyra-sun-dynasty",
  "lumoth-aurora",
  "lumoth-hero-squad",
  "lumoth-nova-vanguard",
  "mossloth-hua-yun",
  "mossloth-nova-vanguard",
  "mystowl-hero-squad",
  "mystowl-sun-dynasty",
  "pangrove-neon-campus",
  "pangrove-nova-vanguard",
  "pangrove-stars-stripes",
  "pangrove-sun-dynasty",
  "pyranda-sky-pirates",
  "shadopus-nova-vanguard",
  "shadopus-sky-pirates",
  "shadopus-stealth-mk",
  "sunbara-abyssal-expedition",
  "sunbara-grand-prix",
  "sunbara-sky-pirates",
  "sunbara-solar-mech",
  "sunbara-sun-dynasty",
  "terradon-sky-pirates",
  "tidefin-abyssal-expedition",
  "tidefin-neon-campus",
  "tidefin-starlight-idol",
  "tidefin-stars-stripes",
  "voltkit-neon-arcade",
  "voltkit-sun-dynasty",
  "voltkit-wa-no-kokoro",
];
const MARK = 'data-worn="edge-on"';
const drawn = (skin: string, dir: "down" | "left" | "up") => {
  const { champion } = CHAMPION_SKINS.find(({ id }) => id === skin)!;
  return creatureSvg(champion, dir, undefined, undefined, undefined, { skin });
};

describe("a costume's front ornament in profile", () => {
  it.each(EDGE_ON)("%s shows it edge on, from the side only", (skin) => {
    expect(drawn(skin, "left")).toContain(MARK);
    expect(drawn(skin, "down")).not.toContain(MARK);
    expect(drawn(skin, "up")).not.toContain(MARK);
  });

  it("names every costume that does", () => {
    const found = CHAMPION_SKINS.map(({ id }) => id)
      .filter((id) => drawn(id, "left").includes(MARK))
      .sort();
    expect(found).toEqual([...EDGE_ON].sort());
  });

  it("sits on the brow's edge and leans back with it", () => {
    for (const champion of ["auralynx", "voltkit"] satisfies CharacterId[]) {
      const { at, turn } = browPlace(champion, 68);
      expect(at[0], champion).toBeLessThan(72);
      expect(turn, champion).toBeGreaterThan(10);
      expect(turn, champion).toBeLessThan(60);
    }
  });
});

/** Round goggles: in profile two cups stand off the brow, the near over the far. */
const CUPS = [
  "coilemur-tesla-coil",
  "duskveil-grand-prix",
  "halcyra-sky-pirates",
  "halcyra-stars-stripes",
  "mystowl-grand-prix",
  "pyranda-hero-squad",
];
describe("a costume's round goggles", () => {
  const cups = (svg: string) =>
    new Set([...svg.matchAll(/id="([^"]*cup-[^"]*)"/g)].map(([, id]) => id))
      .size;
  it.each(CUPS)("%s has two cups from the side, lenses in front", (skin) => {
    expect(cups(drawn(skin, "left"))).toBe(2);
    expect(cups(drawn(skin, "down"))).toBe(0);
    expect(cups(drawn(skin, "up"))).toBe(0);
  });
});

describe("the thickness of a flat shape", () => {
  const xs = (d: string) =>
    [...d.matchAll(/(-?[\d.]+) -?[\d.]+/g)].map(([, x]) => Number(x));

  it("runs from the face to its depth, and no further", () => {
    const d = swept("M-2 0L0 -3L2 0L0 3Z", 1.5);
    expect(Math.min(...xs(d))).toBe(-2);
    expect(Math.max(...xs(d))).toBe(3.5);
  });

  it("is the same whichever way round the shape is drawn", () => {
    const area = (d: string) =>
      d
        .split("Z")
        .filter(Boolean)
        .map((part) => {
          const points = [...part.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(
            ([, x, y]) => [Number(x), Number(y)] as const,
          );
          return points.reduce((sum, [x, y], i) => {
            const [nextX, nextY] = points[(i + 1) % points.length]!;
            return sum + x * nextY - nextX * y;
          }, 0);
        });
    for (const d of ["M-2 0L0 -3L2 0L0 3Z", "M-2 0L0 3L2 0L0 -3Z"])
      for (const part of area(swept(d, 1.5)))
        expect(part).toBeGreaterThanOrEqual(0);
  });

  it("refuses a path command it cannot follow", () => {
    expect(() => swept("M0 0H4V4Z", 1)).toThrow(/cannot follow "H"/);
  });
});
