import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvg,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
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
const GLINTS = "stars and glints strewn over it, a set with no side of its own";
const EMBROIDERY = "one flower of a row sewn right across";
const HOOD =
  "worn on the slope of the hood, whose tip leans one way in every view";
const MOSS = "a flower of its own moss";
const FINE: Record<string, [why: string, ...paints: string[]]> = {
  "sunbara-goldmend": [GLINTS, "#fbfaf6"],
  "sunbara-hon-viet": ["one blossom of a full tray", "#ffd84a"],
  "sunbara-neon-campus": [
    "splashes of paint, others on the back than in front",
    "#ff4fd8",
    "#59f0ff",
    "#ffd84a",
  ],
  "voltkit-neon-campus": [
    "the ends of a row of running lights",
    "#ff4fd8",
    "#ffd84a",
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
  "lumoth-starlight-idol": [GLINTS, "#fff3a8"],
  "mystowl-sun-dynasty": [GLINTS, "#fff3a8"],
  "terradon-arirang": ["a fleck of moss on speckled stone", "#9ae07a"],
  "duskveil-abyssal-expedition": [HOOD, "#35596c", "#c4e4df", "#220e3b"],
  "duskveil-astral-court": [GLINTS, "#e6c46a"],
  "duskveil-goldmend": [GLINTS, "#f0d68a"],
  "duskveil-sky-pirates": [HOOD, "#24302e", "#7dffc8"],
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
  "mossloth-alma-mexicana": [MOSS, "#ffffff"],
  "mossloth-sky-pirates": [MOSS, "#ffffff"],
  "mossloth-sun-dynasty": [MOSS, "#ffffff"],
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
});
