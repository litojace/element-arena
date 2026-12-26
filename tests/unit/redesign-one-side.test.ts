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
const EMBROIDERY = "one flower of a row sewn right across";
const HEM = "a fold of a hem that falls in folds all the way round";
const FINE: Record<string, [why: string, ...paints: string[]]> = {
  "sunbara-goldmend": [GLINTS, "#fbfaf6"],
  "sunbara-hon-viet": ["one blossom of a full tray", "#ffd84a"],
  "sunbara-neon-campus": [
    "splashes of paint, others on the back than in front",
    "#ff4fd8",
    "#59f0ff",
    "#ffd84a",
  ],
  "auralynx-abyssal-expedition": ["a pair, one gauge on each wrist", "#c4e4df"],
  "voltkit-neon-campus": [
    "the ends of a row of running lights",
    "#ff4fd8",
    "#ffd84a",
  ],
  "tidefin-hon-viet": [
    "petals of a collar right round the neck",
    "#a72458",
    "#c4527c",
  ],
  "tidefin-alma-mexicana": [
    EMBROIDERY,
    "#ff3a8a",
    "#ff9a1a",
    "#8a3ad8",
    "#2a9a4a",
    "#1ab0a8",
    "#d8323a",
  ],
  "lumoth-alma-mexicana": [
    EMBROIDERY,
    "#ff3a8a",
    "#ff9a1a",
    "#8a3ad8",
    "#2a9a4a",
    "#1ab0a8",
    "#d8323a",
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
  "lumoth-starlight-idol": [GLINTS, "#fff3a8"],
  "mystowl-sun-dynasty": [GLINTS, "#fff3a8"],
  "terradon-arirang": ["a fleck of moss on speckled stone", "#9ae07a"],
  "duskveil-alma-mexicana": [
    "a row of marigolds right across the brim",
    "#ff9a1a",
    "#ffc04a",
  ],
  "duskveil-astral-court": [GLINTS, "#e6c46a"],
  "duskveil-goldmend": [GLINTS, "#f0d68a"],
  "duskveil-stars-stripes": ["a glint", "#ffffff"],
  "astrabun-stars-stripes": ["the light on the hat", "#5a5a7a"],
  "astrabun-wa-no-kokoro": ["ears of wheat printed on the robe", "#e8d08a"],
  "wombolder-rainy-day": ["one of the raindrops", "#bfe8ff"],
  "shadopus-starlight-idol": [GLINTS, "#ffffff", "#ff4fd8"],
  "pangrove-alma-mexicana": ["a pair, one leaf each side", "#2a9a4a"],
  "pangrove-goldmend": [GLINTS, "#f0d68a", "#fbfaf6"],
  "pangrove-sky-pirates": [
    "leaves: at the jar in front, on the blade behind",
    "#5fae4a",
  ],
  "voltkit-hua-yun": [HEM, "#7a1020"],
  "cindrake-hua-yun": [HEM, "#8c3a0c"],
  "tidefin-hua-yun": [HEM, "#0d2a66"],
  "auralynx-hua-yun": [HEM, "#8f94ac"],
  "lumoth-hua-yun": [HEM, "#7c1610"],
  "coilemur-hua-yun": [HEM, "#98500c"],
  "pyranda-hua-yun": [HEM, "#521833"],
  "glacelle-hua-yun": [HEM, "#4a8fe6"],
  "astrabun-hua-yun": [HEM, "#75121b"],
  "wombolder-hua-yun": [HEM, "#6b1348"],
  "shadopus-hua-yun": [HEM, "#121b3c"],
  "pangrove-hua-yun": [HEM, "#a1692a"],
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
  "mossloth-alma-mexicana": [MOSS, "#ffffff"],
  "mossloth-sky-pirates": [MOSS, "#ffffff"],
  "mossloth-sun-dynasty": [MOSS, "#ffffff"],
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
      const heart = /<circle cx="([-\d.]+)" cy="([-\d.]+)" r="1.95/.exec(flame);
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

  it("Shadopus's mask is knotted on the side its ends blow from", () => {
    useRedesign("shadopus", POLISHED.shadopus!);
    const back = creatureLayers("shadopus", "up").layers.head;
    const knot = [...back.matchAll(/<ellipse cx="([\d.]+)" cy="97"/g)];
    expect(knot.map(([, x]) => Number(x) > 130)).toEqual([true]);
  });
});
