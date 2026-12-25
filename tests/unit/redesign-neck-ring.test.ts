import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { neckRing } from "../../apps/client/src/skins/neck-ring";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { drawClassic } from "./classic-cast";

drawClassic();
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

/** The skins with a collar: the Void Knights' gorget, the Mechas' chrome one. */
const COLLARED = CHAMPION_SKINS.filter(
  ({ id }) =>
    SKIN_ART[id]?.mythic || SKIN_ART[id]?.accessories?.includes("mecha-core"),
).map(({ id, champion }) => [id, champion] as const);
const VIEWS = ["down", "left", "right", "up"] as const;

describe("a collar goes round a redesigned neck", () => {
  it("there are two for each champion", () => {
    expect(COLLARED).toHaveLength(IDS.length * 2);
  });

  it.each(COLLARED)(
    "%s: under the arms and the back from behind, over them elsewhere",
    (skin, id) => {
      const worn = (dir: (typeof VIEWS)[number], part: "body" | "scarf") =>
        creatureSvgRenderer(id, dir, "normal", { skin, stage: 1 })(
          part,
        ).includes("data-neck-ring");
      for (const dir of VIEWS)
        expect(worn(dir, "body") || worn(dir, "scarf"), "today").toBe(false);
      useRedesign(id, POLISHED[id]!);
      for (const dir of VIEWS) {
        expect(worn(dir, "body"), dir).toBe(dir === "up");
        expect(worn(dir, "scarf"), dir).toBe(dir !== "up");
      }
    },
  );

  it.each(IDS)("%s: its ends climb to the head, clear of a point", (id) => {
    for (const dir of VIEWS) {
      const ring = neckRing(id, dir);
      const [, low] = ring.at(ring.clasp, 0.5);
      for (const end of [0, 1]) {
        const [x, top] = ring.at(end, 0),
          [bx, bottom] = ring.at(end, 1);
        expect(low - (top + bottom) / 2, `${dir} ${end}`).toBeGreaterThan(4);
        expect(Math.hypot(bx - x, bottom - top), dir).toBeGreaterThan(4);
      }
    }
  });

  it("is mirrored in the other profile", () => {
    const [x, y] = neckRing("lumoth", "left").at(0.2, 0.5);
    expect(neckRing("lumoth", "right").at(0.2, 0.5)).toEqual([200 - x, y]);
  });
});
