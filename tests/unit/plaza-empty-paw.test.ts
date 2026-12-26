import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import {
  emptied,
  pawIn,
  pawSize,
} from "../../apps/client/src/plaza/plaza-empty-paw";

const ARM = '<path d="M1 1H9"/>',
  svg = (body: string) =>
    `<svg><defs><g id="k"><path d="M0 0"/></g></defs>${body}</svg>`;

describe("a costume's arm with its paw empty", () => {
  it("puts away what the paw holds, whole, and keeps the arm", () => {
    const cards = '<g data-prop="cards"><g><path d="M2 2"/><g/></g></g>',
      lamp = '<g data-held-up="1"><circle r="3"/></g>',
      chestnut = '<g data-held="1"><circle r="2"/></g>';
    expect(emptied(svg(cards + ARM + lamp + chestnut))).toBe(svg(ARM));
    expect(emptied(svg(ARM))).toBe(svg(ARM));
  });

  it("has none for an arm drawn as one with what it holds up", () => {
    expect(
      emptied(svg(`<g data-held-up="1">${ARM}<circle r="3"/></g>`)),
    ).toBeNull();
  });
});

describe("what a costume draws in a hand by itself", () => {
  // Drawn without a name, they stayed in the paw that holds the fishing rod.
  const HELD = [
    ["mystowl", "stars-stripes", "torch"],
    ["mystowl", "neon-campus", "books"],
    ["mystowl", "alma-mexicana", "cards"],
    ["mystowl", "grand-prix", "map"],
    ["cindrake", "wa-no-kokoro", "bachi"],
  ] as const satisfies readonly (readonly [CharacterId, string, string])[];
  afterEach(() => HELD.forEach(([id]) => useRedesign(id, null)));

  it.each(HELD)("%s %s: the %s can be put away", (id, collection, thing) => {
    useRedesign(id, POLISHED[id]!);
    const { layers } = creatureLayers(id, "down", "normal", {
        skin: `${id}-${collection}`,
      }),
      holding = Object.values(layers).filter((svg) =>
        svg?.includes(`data-prop="${thing}"`),
      );
    expect(holding).not.toHaveLength(0);
    for (const svg of holding) expect(emptied(svg!)).not.toContain(thing);
  });
});

/** An arm hanging from (10, 0), ten wide: orange, pale toes and a dark claw
 *  end, painted `k` pixels a unit. */
function arm(k: number) {
  const width = 20 * k,
    height = 50 * k,
    data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < 40 * k; y++)
    for (let x = 5 * k; x < 15 * k; x++) {
      const edge = x < 6 * k || x >= 14 * k,
        colour = edge
          ? [90, 40, 20]
          : y >= 37 * k
            ? [240, 235, 230]
            : [220, 120, 60];
      data.set([...colour, 255], (y * width + x) * 4);
    }
  return { data, width, height };
}

describe("where the paw is on an arm's picture", () => {
  it("is the end farthest from the joint, in the coat's colour", () => {
    for (const k of [1, 2]) {
      const paw = pawIn(arm(k), { x: 10 * k, y: 0 }, k, pawSize("voltkit"))!;
      expect(Math.abs(paw.x / k - 10)).toBeLessThan(1);
      expect(paw.y / k).toBeGreaterThan(28);
      expect(paw.y / k).toBeLessThan(35);
      // The fur, not the pale toes at its end; its line from the outline.
      expect(paw.colours.mid).toBe("rgb(220,120,60)");
      expect(paw.colours.lit).toBe("rgb(220,120,60)");
      expect(paw.colours.ink).toBe("rgb(90,40,20)");
      expect(paw.colours.claws).toBeUndefined();
    }
  });

  it("finds the claws of a champion that has them", () => {
    const { colours } = pawIn(arm(1), { x: 10, y: 0 }, 1, pawSize("mossloth"))!;
    expect(colours.claws).toBe("rgb(240,235,230)");
  });

  it("is nowhere on an empty picture", () => {
    const blank = { data: new Uint8ClampedArray(400), width: 10, height: 10 };
    expect(pawIn(blank, { x: 5, y: 0 }, 1, pawSize("voltkit"))).toBeNull();
  });
});
