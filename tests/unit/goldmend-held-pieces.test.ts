import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { isRedrawn } from "./redrawn-mythicals";

/**
 * Goldmend's own held pieces in place of the champion's own object re-made
 * in porcelain (owner, 15 Dec: "còn tướng nào chưa đc đổi toàn diện thì đổi
 * luôn đi"): each drawn in every view its paw or tail shows, at Stages
 * I–III. (Tidefin's bandana: goldmend-head-pieces.test.ts.)
 */
type View = "down" | "left" | "right" | "up";
const ALL: View[] = ["down", "left", "right", "up"];
const PIECES: [CharacterId, string, View[]][] = [
  ["tidefin", "wave-crozier", ALL],
  ["astrabun", "crescent-scepter", ALL],
  ["duskveil", "veil-censer", ALL],
  // Its paw shows only from the front, as its chestnut did.
  ["pyranda", "mended-heart", ["down"]],
];

const all = (id: CharacterId, dir: View, look?: object) =>
  Object.values(creatureLayers(id, dir, "normal", look).layers).join("");

describe("Goldmend held pieces of its own", () => {
  it.each(PIECES.filter(([id]) => !isRedrawn(`${id}-goldmend`)))(
    "%s holds its %s",
    (id, name, views) => {
      for (const dir of views)
        for (const stage of [1, 2, 3])
          expect(
            all(id, dir, { skin: `${id}-goldmend`, stage }),
            `${id} ${dir} ${stage}`,
          ).toContain(`data-gm-held="${name}"`);
    },
  );
});
