import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { drawClassic } from "./classic-cast";

drawClassic();

const CAST = Object.keys(POLISHED) as CharacterId[];
/** Moods, light layers and put-away arms: a few eyes and copies more. */
const EXTRA = /-eyes-|~/;
/** What a fighter's parts take of a phone's memory: their crops, art units². */
const area = (id: CharacterId) =>
  rigAssets(id, null, ["down", "left", "right", "up"])
    .filter(({ key }) => !EXTRA.test(key))
    .reduce((sum, { width, height }) => sum + width * height, 0);

afterEach(() => CAST.forEach((id) => useRedesign(id, null)));

// Three champions had passed the limit unseen (25 Dec 2026): each new arm and
// line was small, and nothing added them up.
describe("a redesigned champion's textures", () => {
  it("take no more room than version 1's heaviest champion", () => {
    const limit = Math.max(...CAST.map(area));
    const over = CAST.flatMap((id) => {
      useRedesign(id, POLISHED[id]!);
      return area(id) > limit ? [`${id}: ${area(id)} > ${limit}`] : [];
    });
    expect(over).toEqual([]);
  });
});
