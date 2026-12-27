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
import { playing } from "../../apps/client/src/skins/free-paw";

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

  it("puts away an arm drawn with the body it plays before", () => {
    const body = '<path d="M5 5"/>';
    expect(emptied(svg(body + playing(ARM)))).toBe(svg(body));
  });

  it("sees an arm drawn before a costume's own fills", () => {
    const fills = '<defs><path d="M3 3"/></defs>';
    expect(emptied(svg(ARM + fills))).toBe(svg(ARM + fills));
    expect(emptied(svg(fills))).toBeNull();
  });

  it("has none for an arm drawn as one with what it holds up", () => {
    expect(
      emptied(svg(`<g data-held-up="1">${ARM}<circle r="3"/></g>`)),
    ).toBeNull();
  });
});

describe("an instrument, with the arm that plays it", () => {
  // Its strumming arm is drawn with the torso: it stayed on the strings, and
  // the fishing rod hung beside it.
  const PLAYERS = ["coilemur", "pangrove", "voltkit"] as const;
  afterEach(() => PLAYERS.forEach((id) => useRedesign(id, null)));

  it.each(PLAYERS)("%s lets go of it", (id) => {
    useRedesign(id, POLISHED[id]!);
    const { layers } = creatureLayers(id, "down", "normal", {
        skin: `${id}-starlight-idol`,
      }),
      body = layers.body!;
    expect(body).toContain("data-playing");
    const bare = emptied(body)!;
    expect(bare).not.toContain("data-playing");
    expect(bare).not.toContain("data-prop");
  });
});

describe("what a costume draws in a hand by itself", () => {
  // Drawn without a name, they stayed in the paw that holds the fishing rod.
  const HELD = [
    ["mystowl", "stars-stripes", "torch"],
    ["mystowl", "neon-campus", "books"],
    ["mystowl", "alma-mexicana", "cards"],
    ["mystowl", "grand-prix", "map"],
    ["mystowl", "clockwork", "watch"],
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

/** An arm hanging from (10, 0), ten wide: orange, pale
 *  toes, and a line `line` thick, painted `k` pixels a unit. */
function arm(k: number, line = 1) {
  const width = 20 * k,
    height = 50 * k,
    data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < 40 * k; y++)
    for (let x = 5 * k; x < 15 * k; x++) {
      const edge = x < (5 + line) * k || x >= (15 - line) * k,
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

  it("takes the coat's colour, however thick its line", () => {
    // The line was most of a small paw, so the closed one came out black.
    const { colours } = pawIn(
      arm(1, 3),
      { x: 10, y: 0 },
      1,
      pawSize("voltkit"),
    )!;
    expect(colours.ink).toBe("rgb(90,40,20)");
    expect(colours.mid).toBe("rgb(220,120,60)");
  });

  it("says how far up the arm is bare, as far as its cuff", () => {
    const bare = pawIn(arm(2), { x: 20, y: 0 }, 2, pawSize("voltkit"))!.bare;
    expect(Math.abs(bare.x)).toBeLessThan(4);
    expect(bare.y / 2).toBeLessThan(-12);
    // A white cuff four units above the paw's middle.
    const cuffed = arm(2);
    for (let y = 40; y < 54; y++)
      for (let x = 10; x < 30; x++)
        cuffed.data.set([250, 250, 250], (y * cuffed.width + x) * 4);
    const short = pawIn(cuffed, { x: 20, y: 0 }, 2, pawSize("voltkit"))!.bare;
    expect(short.y / 2).toBeGreaterThan(-8);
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
