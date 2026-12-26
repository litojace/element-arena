import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import {
  LANTERN_HALF,
  rabbitLantern,
} from "../../apps/client/src/skins/hung-lights";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import { drawClassic } from "./classic-cast";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();

const HOLDERS: readonly CharacterId[] = ["astrabun", "duskveil"];
afterEach(() => {
  for (const id of HOLDERS) useRedesign(id, null);
  previewUntailored("astrabun-hon-viet", false);
});

type View = "down" | "left" | "up";
const part = (id: CharacterId, skin: string, view: View, which: CreaturePart) =>
  creatureSvgRenderer(id, view, "normal", { skin: `${id}-${skin}` })(which);
/** The numbers in the attribute `name` of the first shape marked `mark`. */
const numbers = (svg: string, mark: string, name: string) => {
  const tag = svg.match(new RegExp(`<[^>]*data-hung="${mark}"[^>]*>`))?.[0];
  return (tag?.match(new RegExp(` ${name}="([^"]+)"`))?.[1] ?? "")
    .match(/-?[\d.]+/g)
    ?.map(Number);
};

describe("what the redesigned champions hang from a rod or a crook", () => {
  it.each(["down", "left", "up"] as const)(
    "Astrabun's rabbit lantern hangs by a cord under its rod's end, seen from %s",
    (view) => {
      // The drawing from before its tailored costume (skins/tailored/).
      previewUntailored("astrabun-hon-viet", true);
      const today = part("astrabun", "hon-viet", view, "armR");
      expect(today).not.toContain("data-hung");
      useRedesign("astrabun", POLISHED.astrabun!);
      const arm = part("astrabun", "hon-viet", view, "armR");
      expect(arm).not.toContain("data-held");
      const rod = numbers(arm, "rod", "d")!,
        cord = numbers(arm, "cord", "d")!,
        side = view === "left" ? -1 : 0;
      const lantern = rabbitLantern({ side, back: view === "up", ink: "#000" }),
        size = Number(lantern.hung("").match(/scale\(([\d.]+)\)/)![1]);
      expect(cord.slice(0, 2)).toEqual(rod.slice(-2));
      expect(cord[2]).toBe(lantern.x);
      // It ends at the lantern's top cap, and the rod's end is over that.
      expect(cord[3]).toBeCloseTo(lantern.y - LANTERN_HALF * size, 5);
      expect(cord[3] - cord[1]).toBeGreaterThan(3);
    },
  );
  it.each(["down", "left"] as const)(
    "Duskveil's oil lamp hangs by threads to its rim, its flame free, seen from %s",
    (view) => {
      expect(part("duskveil", "hua-yun", view, "tail")).not.toContain(
        "data-hung",
      );
      useRedesign("duskveil", POLISHED.duskveil!);
      const tail = part("duskveil", "hua-yun", view, "tail");
      const threads = numbers(tail, "threads", "d")!,
        rim = numbers(tail, "rim", "d")!,
        flame = numbers(tail, "flame", "d")!;
      const knot = threads.slice(2, 4);
      // From one end of the rim to the knot, and down to the other.
      expect(threads.slice(0, 2)).toEqual(rim.slice(0, 2));
      expect(threads.slice(4, 6)).toEqual([rim[2], rim[1]]);
      expect(flame[1] - knot[1]).toBeGreaterThan(2);
    },
  );
  it("Astrabun's moonsail stays clear of its mouth from the side", () => {
    useRedesign("astrabun", POLISHED.astrabun!);
    // The sail flies 19 wide and 20 high round its middle, at its size.
    const [, x, y, size] = part("astrabun", "sky-pirates", "left", "armR")
      .match(/translate\(([\d.]+) ([\d.]+)\) scale\((\.\d+)\) translate/)!
      .map(Number);
    expect(x + 19 * size).toBeLessThan(60);
    // Its mouth ends at 114 and stands over the sail: the paw hangs low.
    expect(y - 20 * size).toBeGreaterThan(118);
  });
});
