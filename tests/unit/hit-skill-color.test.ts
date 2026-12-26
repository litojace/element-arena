import { describe, expect, it } from "vitest";
import { hitSkillColor } from "../../apps/client/src/battle/scene-draw";
import { fighterSkillColor } from "../../apps/client/src/skins/skin-art";

const fighter = (id: string, skin?: string) =>
  ({
    id,
    character: "duskveil",
    championLooks: skin ? { duskveil: { skin } } : {},
  }) as never;

/**
 * The server names who dealt a hit as its `source`, never its `owner`, so a
 * skin's blow landed in the champion's plain colour (22 Dec).
 */
describe("a blow is in the colour of the skin of whoever dealt it", () => {
  const eclipse = fighter("a", "duskveil-eclipse"),
    plain = fighter("b");

  it("reads who dealt it from the hit's source", () => {
    const color = fighterSkillColor(eclipse);
    expect(color).toBeDefined();
    expect(hitSkillColor({ source: "a" }, [plain, eclipse])).toBe(color);
    expect(hitSkillColor({ owner: "a" }, [plain, eclipse])).toBe(color);
  });

  it("leaves a plain fighter's, and one nobody dealt, to the move", () => {
    expect(hitSkillColor({ source: "b" }, [plain, eclipse])).toBeUndefined();
    expect(hitSkillColor({}, [plain, eclipse])).toBeUndefined();
    expect(hitSkillColor({ source: "a" })).toBeUndefined();
  });
});
