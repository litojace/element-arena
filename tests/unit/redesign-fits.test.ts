import { afterEach, describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  partLayout,
  raisedArt,
  raisedKey,
  rigAssets,
} from "../../apps/client/src/animation/assets";
import { REDESIGN_HEAD_SHAPE } from "../../apps/client/src/champion-redesign/head-shape";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  raisedArmsOf,
  raisedDrawingsOf,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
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
    expect(raisedOf("voltkit", "voltkit-wayfarer")).toEqual([
      expect.stringContaining("armR"),
    ]);
    // Its fan is held in the right paw.
    expect(raisedOf("voltkit", "voltkit-hua-yun")).toEqual([
      expect.stringContaining("armL"),
    ]);
  });
});

/** A raised arm's drawing without its place: what is inside its own group. */
const inPlace =
  /translate\((-?[\d.]+) (-?[\d.]+)\) scale\((-?[\d.]+)( -?[\d.]+)?\)/;
describe("a redesigned champion's left arm, raised", () => {
  const ids = Object.keys(POLISHED) as CharacterId[];
  afterEach(() => ids.forEach((id) => useRedesign(id, null)));

  it("is the right one mirrored: nothing on either side differs", () => {
    for (const id of ids) {
      polish(id);
      if (raisedArmsOf(id).length < 2) continue;
      for (const dir of ["down", "up"] as const) {
        const draw = creatureSvgRenderer(
          id,
          dir,
          "normal",
          null,
          false,
          "raised",
        );
        const [left, right] = (["armL", "armR"] as const).map((arm) => {
          const svg = draw(arm, "0 0 200 200").replaceAll(arm, "arm");
          const [, x, y, scale] = svg.match(inPlace)!;
          return { x: +x, y, scale: +scale, art: svg.replace(inPlace, "") };
        });
        expect(left.art, `${id} ${dir}`).toBe(right.art);
        expect([left.x, left.y, left.scale]).toEqual([
          200 - right.x,
          right.y,
          -right.scale,
        ]);
      }
    }
  });

  it("shares the right one's texture and turns about its own shoulder", () => {
    polish("voltkit");
    const made = rigAssets("voltkit", null, ["down"]).map(({ key }) => key);
    expect(made.filter((key) => key.includes("-raised"))).toEqual([
      raisedKey("voltkit", "down", "armR"),
    ]);
    const art = raisedArt.get(raisedKey("voltkit", "down", "armL"))!;
    expect(art).toMatchObject({
      key: raisedKey("voltkit", "down", "armR"),
      flipX: true,
    });
    // The crop mirrored about the body's middle, its pivot at the left shoulder.
    const { box, x } = partLayout("voltkit", "armL", "down");
    const mirrored = 200 - box[0] - box[2];
    expect(mirrored + art.origin[0] * box[2]).toBeCloseTo(x * 2 + 100);
  });

  it("has no drawing in profile, where only the near arm is raised", () => {
    polish("voltkit");
    expect(raisedDrawingsOf("voltkit", "left")).toEqual(["armR"]);
    polish("astrabun");
    expect(raisedDrawingsOf("astrabun", "down")).toEqual(["armL"]);
    expect(raisedDrawingsOf("astrabun", "left")).toEqual([]);
  });
});
