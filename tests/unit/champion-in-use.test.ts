import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { RIG_BOUNDS as CLASSIC_BOUNDS } from "../../apps/client/src/animation/rig-bounds.classic.data";
import { RIG_BOUNDS } from "../../apps/client/src/animation/rig-bounds.data";
import { measuredBox } from "../../apps/client/src/animation/rig-bounds";
import {
  CHAMPION_CAST,
  designInUse,
} from "../../apps/client/src/champion-redesign/in-use";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  redesignOf,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import { creatureSvg } from "../../apps/client/src/creature-design";

const IDS = Object.keys(CHARACTERS) as CharacterId[];

describe("the champions the game draws", () => {
  afterEach(() =>
    IDS.forEach((id) => useRedesign(id, designInUse(id) ?? null)),
  );

  it("are all 18 in their 2.0 design", () => {
    expect(IDS).toHaveLength(18);
    expect(Object.keys(CHAMPION_CAST).sort()).toEqual([...IDS].sort());
    for (const id of IDS) {
      expect(POLISHED[id], id).toBeDefined();
      expect(redesignOf(id), id).toBe(POLISHED[id]);
    }
  });

  it("can be brought back one at a time, with the crops of the old drawing", () => {
    for (const id of IDS) {
      const other = IDS[(IDS.indexOf(id) + 1) % IDS.length],
        shown = () => [creatureSvg(id, "down"), creatureSvg(other, "down")];
      const [mine, others] = shown();
      expect(measuredBox(id, "down", "head"), id).toEqual(
        RIG_BOUNDS.looks[id].down.head,
      );
      useRedesign(id, null);
      expect(shown()[0], id).not.toBe(mine);
      expect(shown()[1], other).toBe(others);
      expect(measuredBox(id, "down", "head"), id).toEqual(
        CLASSIC_BOUNDS.looks[id].down.head,
      );
      useRedesign(id, POLISHED[id]!);
    }
  });
});
