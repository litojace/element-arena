import { afterEach, describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { REDESIGN_HEAD_SHAPE } from "../../apps/client/src/champion-redesign/head-shape";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { headOutline } from "../../apps/client/src/skins/head-fit";
import { HEAD_SHAPE } from "../../apps/client/src/skins/head-shape";
import { malletHead } from "../../apps/client/src/skins/legend-details";

const FRONT = { side: 0, back: false };
const polish = (id: CharacterId) => useRedesign(id, POLISHED[id]!);
const raisedOf = (id: CharacterId, skin: string) =>
  rigAssets(id, { skin }, ["down"])
    .map(({ key }) => key)
    .filter((key) => key.includes("-raised"));

describe("skins on a redesigned champion", () => {
  afterEach(() => {
    for (const id of Object.keys(CHARACTERS) as CharacterId[])
      useRedesign(id, null);
  });

  it("wear hats on the new head's outline, and on today's without a redesign", () => {
    const kit = { ...FRONT, id: "pyranda" as const };
    expect(headOutline(kit)).toBe(HEAD_SHAPE.pyranda.down);
    polish("pyranda");
    expect(headOutline(kit)).toBe(REDESIGN_HEAD_SHAPE.pyranda.down);
  });

  it("put their emblem on the new mallet's head, mirrored in the right view", () => {
    expect(malletHead(FRONT)).toEqual({ x: 150.7, y: 101.5 });
    expect(malletHead({ side: 1, back: false })).toEqual({ x: 54, y: 106 });
    polish("astrabun");
    const [x, y] = POLISHED.astrabun!.propHead!.left;
    expect(malletHead({ side: -1, back: false })).toEqual({ x, y });
    expect(malletHead({ side: 1, back: false })).toEqual({ x: 200 - x, y });
  });

  it("have raised arms in their own colors, but not where they wear something", () => {
    polish("voltkit");
    expect(raisedOf("voltkit", "voltkit-wayfarer")).toHaveLength(2);
    // Its fan is held in the right paw.
    expect(raisedOf("voltkit", "voltkit-hua-yun")).toEqual([
      expect.stringContaining("armL"),
    ]);
  });
});
