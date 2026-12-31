import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvg,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { isLinePrint } from "../../apps/client/src/skins/line-prints";
import { PATTERN_PARTS, SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { drawOlder } from "./older-drawing";
import { isTailored } from "./redrawn-mythicals";

/**
 * A vein, a crack or a circuit's trace stays on one part of a redesigned
 * champion: never the same line on two parts, where it ran on from the head
 * over an arm to the shell (docs/champions-2-0-notes.md).
 */
const PRINTED = Object.entries(SKIN_ART).filter(
  ([, { pattern }]) => pattern && isLinePrint(pattern.kind),
);
const DIRS = ["down", "left", "up"] as const;
const lines = (
  skin: string,
  color: string,
  dir: (typeof DIRS)[number],
  part: CreaturePart,
) =>
  [
    ...creatureSvg(
      skin.split("-")[0] as CharacterId,
      dir,
      part,
      undefined,
      "normal",
      { skin, stage: 1 },
    ).matchAll(new RegExp(` d="([^"]+)" stroke="${color}"`, "g")),
  ].map(([, d]) => d);

afterEach(() =>
  PRINTED.forEach(([skin]) =>
    useRedesign(skin.split("-")[0] as CharacterId, null),
  ),
);

describe("a print of long lines on a redesigned champion", () => {
  // A tailored costume shows no print: these are drawn as before theirs.
  drawOlder(...PRINTED.map(([skin]) => skin).filter(isTailored));

  it("is worn by some costumes", () => expect(PRINTED).not.toHaveLength(0));

  it.each(PRINTED)("%s: each line is on one part", (skin, { pattern }) => {
    const id = skin.split("-")[0] as CharacterId;
    useRedesign(id, POLISHED[id]!);
    for (const dir of DIRS) {
      const drawn = PATTERN_PARTS.flatMap((part) => [
        ...new Set(lines(skin, pattern!.color, dir, part)),
      ]);
      expect(drawn.length, `${dir}: lines`).toBeGreaterThan(0);
      expect(new Set(drawn).size, `${dir}: lines on one part`).toBe(
        drawn.length,
      );
    }
  });
});
