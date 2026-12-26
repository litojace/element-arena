import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { drawOlder } from "./older-drawing";

afterEach(() => useRedesign("astrabun", null));
drawOlder("astrabun-nova-vanguard");

const VIEWS = ["down", "left", "up"] as const;
const arm = (skin: string | null, view: (typeof VIEWS)[number]) =>
  creatureSvgRenderer(
    "astrabun",
    view,
    "normal",
    skin ? { skin: `astrabun-${skin}` } : null,
  )("armR");
/** Skins that draw a piece of their own over the mallet's head. */
const COVERED = [
  "nova-vanguard",
  "sky-pirates",
  "stars-stripes",
  "sun-dynasty",
];

describe("the redesigned Astrabun's mallet under a skin's own piece", () => {
  it.each(VIEWS)("has a head of its own to take off, seen from %s", (view) => {
    useRedesign("astrabun", POLISHED.astrabun!);
    expect(arm(null, view)).toContain('data-held="head"');
  });
  it.each(COVERED)("%s: keeps the rod, without the head", (skin) => {
    useRedesign("astrabun", POLISHED.astrabun!);
    for (const view of VIEWS) {
      expect(arm(skin, view)).toContain('data-held="1"');
      expect(arm(skin, view)).not.toContain('data-held="head"');
    }
  });
  it.each(["arirang", "hon-viet"])(
    "%s: its piece has its own handle, and no bit of the mallet",
    (skin) => {
      useRedesign("astrabun", POLISHED.astrabun!);
      for (const view of VIEWS)
        expect(arm(skin, view)).not.toContain("data-held");
    },
  );
  it("hero-squad: a skin that puts the mallet down loses its head too", () => {
    useRedesign("astrabun", POLISHED.astrabun!);
    for (const view of VIEWS)
      expect(arm("hero-squad", view)).not.toContain("data-held");
  });
});
