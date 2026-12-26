import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvg,
  skinPieceLayer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { drawOlder } from "./older-drawing";

/**
 * What a redesigned champion carries on its right is on the far shoulder in
 * our left-facing profile, so it is drawn behind the body, the near arm and
 * a near wing there (docs/champions-2-0-notes.md). What it holds up in its far
 * paw (Rainy Day): held-low.test.ts.
 */
const IDS = Object.keys(POLISHED) as CharacterId[];
const CARRIED: [CharacterId, skin: string, mark: string][] = [
  ["wombolder", "sky-pirates", 'stroke="#5a6270"'],
  ["auralynx", "nova-vanguard", 'fill="#1a2a6a40"'],
];
const layer = (id: CharacterId, part: CreaturePart, skin: string | null) =>
  creatureSvg(
    id,
    "left",
    part,
    undefined,
    "normal",
    skin ? { skin: `${id}-${skin}`, stage: 1 } : null,
  ).replace(/<(defs|clipPath|mask)\b.*?<\/\1>/gs, "");

afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

describe("a thing on the far shoulder, in profile", () => {
  drawOlder("auralynx-nova-vanguard");

  it.each(CARRIED)("%s %s: is behind the body", (id, skin, mark) => {
    useRedesign(id, POLISHED[id]!);
    const parts: CreaturePart[] = [
      "body",
      "armL",
      "armR",
      "legL",
      "legR",
      "scarf",
    ];
    expect(
      parts.filter((part) => layer(id, part, skin).includes(mark)),
    ).toEqual([]);
    const behind = skinPieceLayer(id, "wings"),
      drawn = layer(id, behind, skin);
    expect(drawn).toContain(mark);
    // Under the wing on the same layer: the champion's own comes after it.
    const own = layer(id, behind, null).match(
      /<path[^>]* d="([^"]{30,})"/,
    )?.[1];
    if (own) expect(drawn.indexOf(mark)).toBeLessThan(drawn.indexOf(own));
  });
});
