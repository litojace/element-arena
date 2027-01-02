import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  isOnlyRaised,
  OVER_CLOTHES,
} from "../../apps/client/src/champion-redesign/over-clothes";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  type CreaturePart,
  creatureLayers,
  creatureSvgRenderer,
} from "../../apps/client/src/creature-design";
import { drawClassic } from "./classic-cast";
import { coversStones } from "./redrawn-mythicals";

drawClassic();
beforeEach(() => useRedesign("terradon", POLISHED.terradon!));
afterEach(() => useRedesign("terradon", null));

/** The transforms the first piece over the clothes is drawn under. */
function placed(part: CreaturePart, dir: "down" | "left", skin?: string) {
  const { layers } = creatureLayers(
    "terradon",
    dir,
    "normal",
    skin ? { skin } : undefined,
  );
  const open: string[] = [];
  for (const [tag] of layers[part].matchAll(/<g\b[^>]*>|<\/g>/g)) {
    if (tag === `<g ${OVER_CLOTHES}>`)
      return open.flatMap((g) => g.match(/transform="[^"]*"/) ?? []);
    if (tag === "</g>") open.pop();
    else open.push(tag);
  }
  return null;
}

// Lifted over the costume, the stones on Terradon's shoulders lost the body's
// scale: a sixth bigger and higher than on its own look, half under the chin.
describe("the stones on Terradon's shoulders", () => {
  // Those whose clothes lie over the shoulders wear none.
  const skins = CHAMPION_SKINS.filter(
    (s) => s.champion === "terradon" && !coversStones(s.id),
  );
  it.each(skins.map((s) => s.id))(
    "sit in %s where its own look has them",
    (skin) => {
      expect(placed("shoulder", "down")).toHaveLength(1);
      expect(placed("shoulder", "down", skin)).toEqual(
        placed("shoulder", "down"),
      );
      // On the torso too, unless the layer over it is always shown.
      const { shoulder } = creatureLayers("terradon", "down", "normal", {
        skin,
      }).layers;
      expect(placed("body", "down", skin)).toEqual(
        isOnlyRaised(shoulder) ? placed("body", "down") : null,
      );
    },
  );
  it("sit so in profile too, over the Astral Court's mantle", () => {
    expect(placed("shoulder", "left")).toHaveLength(1);
    expect(placed("shoulder", "left", "terradon-astral-court")).toEqual(
      placed("shoulder", "left"),
    );
  });
});

// A strap crosses the shoulder: on the torso alone, a raised arm cut it in two.
describe.each(["tidefin", "pyranda"] as const)("the strap of %s", (id) => {
  beforeEach(() => useRedesign(id, POLISHED[id]!));
  afterEach(() => useRedesign(id, null));
  const shoulder = (dir: "down" | "up", skin?: string) =>
    creatureLayers(id, dir, "normal", skin ? { skin } : undefined).layers
      .shoulder;

  it("goes on over a raised arm", () => {
    expect(isOnlyRaised(shoulder("down"))).toBe(true);
    // (Tidefin's lies under its blade from behind.)
    expect(isOnlyRaised(shoulder("up"))).toBe(id === "pyranda");
  });
  it.each(["down", "up"] as const)("is not in a whole picture, %s", (dir) => {
    const whole = (arms: "rest" | "raised") =>
      isOnlyRaised(creatureSvgRenderer(id, dir, "normal", null, false, arms)());
    expect(whole("rest")).toBe(false);
    expect(whole("raised")).toBe(isOnlyRaised(shoulder(dir)));
  });
  it("stays under what it wears", () => {
    expect(isOnlyRaised(shoulder("down", `${id}-moonlit-tea`))).toBe(false);
  });
});
