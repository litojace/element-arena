import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { REDESIGN_HEAD_SHAPE } from "../../apps/client/src/champion-redesign/head-shape";
import {
  creatureLayers,
  creatureSvg,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { outlineSpan } from "../../apps/client/src/skins/head-fit";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { drawOlder } from "./older-drawing";
import { sameSideBehind } from "./one-sided-pieces";

/**
 * A thing worn on one side of the body is on that side in every view, so
 * from behind it shows on the other side of the picture (Champions 2.0,
 * docs/champions-2-0-notes.md). Each costume's shapes that sit to one side
 * in front are looked for on the same side of the picture from behind.
 */
const IDS = Object.keys(POLISHED) as CharacterId[];

/** Same side of the picture from behind, and right: why, and which paints. */
const MOSS = "a white flower on the moss of its shoulders and of its back";
const GLINTS = "stars and glints strewn over it, a set with no side of its own";
const BLOSSOMS = [
  "#ee3f7c",
  "#97154b",
  "#ff9dbd",
  "#e23440",
  "#861226",
  "#ffd23c",
  "#c07a10",
  "#fff3a0",
  "#ff9d1f",
  "#bf4c08",
  "#ffd45c",
  "#9a55dc",
  "#4f2390",
];
const ROUND =
  "flowers in a row right round it, others on its back than in front";
const FOLDS = "folds and slits of a hem, the same all the way round";
const FINE: Record<string, [why: string, ...paints: string[]]> = {
  "tidefin-alma-mexicana": [ROUND, ...BLOSSOMS],
  "lumoth-alma-mexicana": [ROUND, ...BLOSSOMS, "#c29a90"],
  "duskveil-alma-mexicana": [ROUND, ...BLOSSOMS],
  "halcyra-alma-mexicana": [ROUND, ...BLOSSOMS, "#c06a12"],
  "mossloth-alma-mexicana": [ROUND, ...BLOSSOMS],
  "pangrove-alma-mexicana": [ROUND, ...BLOSSOMS],
  "mystowl-alma-mexicana": [
    "paper banners on a string right round the hem",
    "#ffc93a",
    "#5a6df0",
    "#a04fe0",
    "#ff4f8b",
  ],
  "sunbara-bathhouse": [FOLDS, "#b05e72"],
  "mystowl-scholar": [FOLDS, "#1c1226"],
  "pyranda-street-vendor": ["the shaded side of the paper hat", "#b5a88c"],
  "sunbara-hero-squad": ["the light on the yuzu", "#ffffff"],
  "lumoth-hero-squad": [FOLDS, "#b9986a"],
  "glacelle-hero-squad": ["the light on the ice crown", "#ffffff"],
  "pangrove-hero-squad": [
    "leaves sewn all over the jerkin and round the crown",
    "#5fa03e",
    "#74b044",
    "#8fc24a",
    "#b8e08a",
    "#cbeb94",
    "#dcf2a0",
  ],
  "sunbara-alma-mexicana": ["the light on the loaf", "#ffffff"],
  "terradon-alma-mexicana": ["the light on the bowl", "#ffffff", "#a99a9f"],
  "astrabun-alma-mexicana": ["the light on the ball", "#ffffff"],
  "wombolder-alma-mexicana": ["the light on the dome", "#ffffff"],
  "tidefin-stars-stripes": [
    "flowers and leaves printed on the shirt",
    "#25c4cf",
    "#fff6dc",
  ],
  "lumoth-stars-stripes": ["a fold of the skirt", "#1c7c96"],
  "mossloth-stars-stripes": [ROUND, "#4f2390", "#9a55dc", "#d9b3ff", "#ffffff"],
  "sunbara-goldmend": [GLINTS, "#fbfaf6"],
  "sunbara-hon-viet": ["one blossom of a full tray", "#ffd84a"],
  "glacelle-abyssal-expedition": ["the light on the bell", "#ffffff"],
  "shadopus-abyssal-expedition": ["the light on the glass", "#ffffff"],
  "tidefin-hon-viet": [
    "petals of a collar right round the neck",
    "#a72458",
    "#c4527c",
  ],
  "lumoth-hon-viet": [
    "the waves and folds of a hem, the same all the way round",
    "#b96e18",
    "#3f8fd0",
    "#dc3b2a",
  ],
  "terradon-hon-viet": [
    "the waters of a hem, the same all the way round",
    "#2fb0a4",
    "#1f4fa8",
    "#3f7fd6",
  ],
  "mystowl-sun-dynasty": [GLINTS, "#fff3a8"],
  "sunbara-arirang": [
    "flowers printed all over the scarf and the waistcoat",
    "#ffffff",
    "#f0528a",
  ],
  "coilemur-arirang": [FOLDS, "#aaa9bd"],
  "halcyra-arirang": ["blossoms woven all over the coat", "#f6fbff"],
  "glacelle-arirang": ["a line of quilting round the cap", "#151c4c"],
  "pyranda-arirang": ["a line of quilting round the hat", "#361d0f"],
  "mystowl-nova-vanguard": [
    "the low end of a tube slung across its back, and a star of the lining",
    "#e8b84a",
    "#ffffff",
  ],
  "halcyra-nova-vanguard": ["a fold of the coat's hem", "#132349"],
  "terradon-arirang": ["a fleck of moss on speckled stone", "#9ae07a"],
  "duskveil-goldmend": [GLINTS, "#f0d68a"],
  "astrabun-wa-no-kokoro": ["ears of wheat printed on the robe", "#e8d08a"],
  "mystowl-wa-no-kokoro": [
    "the river of stars dyed right round the kimono",
    "#6d80e2",
    "#b9b4ff",
    "#f1edff",
  ],
  "sunbara-wa-no-kokoro": ["the light on the orange", "#ffffff"],
  "tidefin-wa-no-kokoro": ["clouds dyed all over the jacket", "#ffffff"],
  "coilemur-hon-viet": [FOLDS, "#3a1a12"],
  "mossloth-hon-viet": [FOLDS, "#121017"],
  "wombolder-hon-viet": [FOLDS, "#472013"],
  "wombolder-rainy-day": [FOLDS, "#4f4a1a"],
  "tidefin-rainy-day": [
    "a fold, and drops printed all over the coat",
    "#1f4f9c",
    "#f7fbff",
  ],
  "voltkit-rainy-day": [FOLDS, "#c07a14"],
  "cindrake-rainy-day": [FOLDS, "#8a1622"],
  "auralynx-rainy-day": [FOLDS, "#6a4cb4"],
  "lumoth-rainy-day": [FOLDS, "#155c38"],
  "mystowl-rainy-day": [FOLDS, "#121a3c"],
  "terradon-rainy-day": [FOLDS, "#2a6a38"],
  "duskveil-rainy-day": [FOLDS, "#4a4e66"],
  "coilemur-rainy-day": [FOLDS, "#b04a14"],
  "pyranda-rainy-day": [FOLDS, "#961c26"],
  "glacelle-rainy-day": [FOLDS, "#c05a92"],
  "halcyra-rainy-day": [FOLDS, "#0e5a62"],
  "astrabun-rainy-day": [FOLDS, "#b8447c"],
  "shadopus-rainy-day": [FOLDS, "#42288c"],
  "pangrove-rainy-day": [FOLDS, "#a88a4a"],
  "mossloth-rainy-day": [FOLDS, "#4a7ea8"],
  "tidefin-starlight-idol": [FOLDS, "#3b86a8"],
  "astrabun-starlight-idol": [FOLDS, "#c04684"],
  "sunbara-starlight-idol": [ROUND, "#58a83f"],
  "pangrove-starlight-idol": [
    "leaves printed all over the shirt, and flowers of a lei right round it",
    "#8fe0b4",
    "#fff3a8",
  ],
  "pangrove-sky-pirates": ["a vine wound right round its belt", "#c8f58a"],
  "duskveil-sky-pirates": ["patches: others behind than in front", "#5c9a86"],
  "lumoth-sky-pirates": ["stitches right round the dungarees", "#234468"],
  "mossloth-goldmend": [
    "drops of water strewn over a lily pad, and a light in a frog's eye",
    "#37753f",
    "#dff8ff",
    "#ffffff",
  ],
  "voltkit-kite-runner": [
    "the kite's four panels, crossed over: longer below behind",
    "#fff1d2",
    "#3a7bd5",
  ],
  "voltkit-hua-yun": [FOLDS, "#7a1020"],
  "cindrake-hua-yun": [FOLDS, "#8c3a0c"],
  "tidefin-hua-yun": [FOLDS, "#0d2a66"],
  "auralynx-hua-yun": [FOLDS, "#8f94ac"],
  "lumoth-hua-yun": [FOLDS, "#7c1610"],
  "coilemur-hua-yun": [FOLDS, "#98500c"],
  "pyranda-hua-yun": [FOLDS, "#521833"],
  "glacelle-hua-yun": [FOLDS, "#4a8fe6"],
  "astrabun-hua-yun": [FOLDS, "#75121b"],
  "wombolder-hua-yun": [FOLDS, "#6b1348"],
  "shadopus-hua-yun": [FOLDS, "#121b3c"],
  "pangrove-hua-yun": [FOLDS, "#a1692a"],
  "mystowl-hua-yun": [
    "pompoms, a set right round the headdress, and a fold of the hem",
    "#650a22",
    "#3f8fd0",
    "#5b3fa8",
  ],
  "terradon-hua-yun": [
    "flecks of old paint on the clay, and a fold of the hem",
    "#94603a",
    "#5fae94",
  ],
  "auralynx-stained-glass": [
    "panes leaded right round the hem and the cuffs",
    "#e23a5a",
    "#7a45d8",
    "#b49a86",
    "#ff96a2",
    "#ffc83a",
    "#9af0e2",
    "#16a39c",
  ],
  "lumoth-aurora": [FOLDS, "#1f3670"],
  "mystowl-clockwork": [FOLDS, "#4a0f28"],
  "shadopus-anglerlight": ["the light on the hood", "#ffffff"],
  "cindrake-wayfarer": [FOLDS, "#2d4430"],
  "terradon-wayfarer": [FOLDS, "#2d4430"],
  "coilemur-wayfarer": [FOLDS, "#2d4430"],
  "halcyra-wayfarer": [FOLDS, "#2d4430"],
  "astrabun-wayfarer": [FOLDS, "#2d4430"],
  "wombolder-wayfarer": [FOLDS, "#2d4430"],
  "mossloth-wayfarer": [FOLDS, "#2d4430"],
  "duskveil-phantom-os": ["a pair of aerials", "#161c2a", "#d9ccff"],
  "halcyra-sniper-drone": ["a pair, the light on each wing's guard", "#eaf0ff"],
  "mystowl-psi-core": [
    "the rims of the chick's light and of a wheel in its dome, one size",
    "#161c2a",
  ],
  "cindrake-neon-campus": [FOLDS, "#93a6b8"],
  "lumoth-neon-campus": [FOLDS, "#17473a"],
  "astrabun-neon-campus": [FOLDS, "#151a48"],
  "astrabun-clover": [
    ROUND,
    "#2e5a2a",
    "#fff7f2",
    "#ffc4d4",
    "#5fb84f",
    "#8fd46a",
  ],
  "wombolder-mushroom-hollow": [FOLDS, "#c0a072"],
  "shadopus-tide-pool": [FOLDS, "#ad8352"],
  "pangrove-blossom": [
    "a fold of the pinafore, and leaves in a wreath right round the head",
    "#8a2450",
    "#79b85a",
  ],
  "mossloth-acorn-nap": [FOLDS, "#b99260"],
  "sunbara-snow-day": [FOLDS, "#754a26"],
  "wombolder-snowplough": [FOLDS, "#3a4d64"],
  "mossloth-cozy-knit": [FOLDS, "#bf9f74"],
  "mossloth-sky-pirates": [MOSS, "#ffffff"],
  "mossloth-sun-dynasty": [MOSS, "#ffffff"],
  "voltkit-astral-court": [FOLDS, "#0b1236"],
  "cindrake-astral-court": [FOLDS, "#0b1236"],
  "tidefin-astral-court": [FOLDS, "#0b1236"],
  "auralynx-astral-court": [FOLDS, "#0b1236"],
  "mystowl-astral-court": [FOLDS, "#0b1236"],
  "coilemur-astral-court": [FOLDS, "#0b1236"],
  "pyranda-astral-court": [FOLDS, "#0b1236"],
  "glacelle-astral-court": [FOLDS, "#0b1236"],
  "astrabun-astral-court": [FOLDS, "#0b1236"],
  "wombolder-astral-court": [FOLDS, "#0b1236"],
  "shadopus-astral-court": [FOLDS, "#0b1236"],
  "pangrove-astral-court": [FOLDS, "#0b1236"],
  "mossloth-astral-court": [FOLDS, "#0b1236"],
};

/** The same for the bodies themselves: marks and lights, not parts. */
const BODY_FINE: Partial<Record<CharacterId, string[]>> = {
  // A pair each: fur at the cheeks, socks, the light at the hips.
  auralynx: ["#d1f6ff", "#90b0ff", "#ffffff"],
  // A star of its own on each face of the hood.
  duskveil: ["#a2f3ec"],
  // The shade on the side away from the light.
  sunbara: ["#ca8e59"],
  // The light on its head.
  tidefin: ["#ffffff"],
};

const draw = (id: CharacterId, dir: "down" | "up", skin: string | null) =>
  creatureSvg(
    id,
    dir,
    undefined as CreaturePart | undefined,
    undefined,
    "normal",
    skin ? { skin, stage: 3 } : null,
  );

afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

describe("a thing worn on one side", () => {
  it.each(IDS)("%s: is on the other side of the picture from behind", (id) => {
    useRedesign(id, POLISHED[id]!);
    const bare = { front: draw(id, "down", null), back: draw(id, "up", null) };
    const wrong: Record<string, string[]> = {};
    for (const skin of Object.keys(SKIN_ART)) {
      if (!skin.startsWith(`${id}-`)) continue;
      // A cloth's print is a wallpaper, the same from every side.
      const art = SKIN_ART[skin],
        { pattern } = art;
      art.pattern = undefined;
      const found = sameSideBehind(
        { front: draw(id, "down", skin), back: draw(id, "up", skin) },
        bare,
      ).filter((piece) => !FINE[skin]?.includes(piece.split("@")[0]));
      art.pattern = pattern;
      if (found.length) wrong[skin] = found;
    }
    expect(wrong).toEqual({});
  });

  // Body parts leaning to one side: [where they show in front, from behind].
  it.each([
    ["pangrove", "its sprout's long leaf", "flame"],
    ["mossloth", "its sprout and flowers", "flame"],
    ["terradon", "its sprout's leaves", "flame"],
    ["glacelle", "its cap of snow", "flame"],
    ["wombolder", "the pebble it keeps on its head", "flame"],
  ] as const)("%s: %s changes sides from behind", (id, _, layer) => {
    useRedesign(id, POLISHED[id]!);
    const own = (dir: "down" | "up") =>
      creatureLayers(id, dir)
        .layers[layer].replace(/url\([^)]*\)/g, "url()")
        .replace(/^<g transform="matrix[^>]*>/, "");
    const turned = '<g transform="translate(200 0) scale(-1 1)">';
    expect(own("down")).not.toContain(turned);
    expect(own("up")).toBe(`${turned}${own("down")}</g>`);
  });

  it("the bare bodies have nothing on the same side from behind", () => {
    const wrong: Record<string, string[]> = {};
    for (const id of IDS) {
      useRedesign(id, POLISHED[id]!);
      const found = sameSideBehind(
        { front: draw(id, "down", null), back: draw(id, "up", null) },
        { front: "", back: "" },
      ).filter((piece) => !BODY_FINE[id]?.includes(piece.split("@")[0]));
      if (found.length) wrong[id] = found;
    }
    expect(wrong).toEqual({});
  });

  it("Duskveil's hood leans the other way from behind", () => {
    const { down, up } = REDESIGN_HEAD_SHAPE.duskveil;
    const tip = ({ rows }: typeof down) => {
      const [l, r] = rows.split(" ")[1]!.split(",").map(Number);
      return (l! + r!) / 2;
    };
    expect(tip(down)).toBeGreaterThan(106);
    expect(tip(up)).toBeCloseTo(200 - tip(down), 0);
  });

  describe("in the drawing from before", () => {
    drawOlder(...IDS.map((id) => `${id}-moonlit-tea`));

    it("the blossoms of the moonlit tea are pinned to the head from behind", () => {
      const loose: string[] = [];
      let seen = 0;
      for (const id of IDS) {
        useRedesign(id, POLISHED[id]!);
        const flame = creatureLayers(id, "up", "normal", {
          skin: `${id}-moonlit-tea`,
          stage: 1,
        }).layers.flame;
        // The heart of the larger blossom, drawn in place (not turned over).
        const heart = /<circle cx="([-\d.]+)" cy="([-\d.]+)" r="1.95/.exec(
          flame,
        );
        if (!heart) continue;
        seen++;
        const [x, y] = [Number(heart[1]), Number(heart[2])];
        const [left] = outlineSpan(REDESIGN_HEAD_SHAPE[id].up, y);
        if (flame.includes("matrix(-1 0 0 1") || x < left || x > 100)
          loose.push(`${id}: ${x} at ${y}, the head starts at ${left}`);
      }
      expect(loose).toEqual([]);
      expect(seen).toBeGreaterThan(5);
    });
  });

  it("Shadopus's mask is knotted on the side its ends blow from", () => {
    useRedesign("shadopus", POLISHED.shadopus!);
    const back = creatureLayers("shadopus", "up").layers.head;
    const knot = [...back.matchAll(/<ellipse cx="([\d.]+)" cy="97"/g)];
    expect(knot.map(([, x]) => Number(x) > 130)).toEqual([true]);
  });
});
