import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { isRedrawn } from "./redrawn-mythicals";

/**
 * Goldmend's own head pieces in place of a champion's accessory re-made in
 * gold (owner, 15 Dec: "coilemur vẫn còn thanh nam châm ... còn tướng nào
 * chưa đc đổi toàn diện thì đổi luôn đi"): worn in every view and stage,
 * and the champion's own accessory gone.
 */
const PIECES: [CharacterId, string][] = [
  ["voltkit", "bolt-circlet"],
  ["coilemur", "orbit-sigil"],
  ["halcyra", "feather-circlet"],
  // Its bandana (owner, 15 Dec).
  ["tidefin", "fount-circlet"],
];
const VIEWS = ["down", "left", "right", "up"] as const;

const all = (id: CharacterId, dir: (typeof VIEWS)[number], look?: object) =>
  Object.values(creatureLayers(id, dir, "normal", look).layers).join("");

describe("Goldmend head pieces of its own", () => {
  // One drawn anew wears another (redrawn-mythicals.test.ts).
  const asBefore = PIECES.filter(([id]) => !isRedrawn(`${id}-goldmend`));
  it.each(asBefore)("%s wears its %s in every view and stage", (id, name) => {
    for (const dir of VIEWS)
      for (const stage of [1, 2, 3])
        expect(
          all(id, dir, { skin: `${id}-goldmend`, stage }),
          `${id} ${dir} ${stage}`,
        ).toContain(`data-gm-piece="${name}"`);
  });

  it.each(PIECES)("%s's own accessory is gone", (id) => {
    for (const dir of VIEWS) {
      // The champion's own head-top art (goggles, magnet, monocle).
      const own = creatureLayers(id, dir, "normal").layers.flame;
      const swap = /<g data-swap="1">[\s\S]*?<\/g>/.exec(own)?.[0];
      for (const stage of [1, 2, 3]) {
        const worn = all(id, dir, { skin: `${id}-goldmend`, stage });
        const at = `${id} ${dir} ${stage}`;
        // A monocle is marked as swapped out; a whole accessory is the
        // head-top layer itself.
        if (swap) expect(worn, at).not.toContain("data-swap");
        else if (own) expect(worn, at).not.toContain(own.slice(0, 400));
      }
    }
  });
});
