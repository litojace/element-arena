import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  ANIMATED_CRESTS,
  creatureLayers,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import type { Facing } from "../../apps/client/src/animation/controller";
import { drawClassic } from "./classic-cast";

/** Whose two ears stand on top of the head, behind it. */
const EARED = [
  "astrabun",
  "voltkit",
  "auralynx",
  "glacelle",
  "coilemur",
  "pyranda",
] as const;
/** A full crown the ears grow out of at the top: the hat keeps its shape. */
const FULL_CROWNS = [
  "voltkit-sky-pirates",
  "glacelle-sky-pirates",
  "auralynx-alma-mexicana",
  "auralynx-rainy-day",
  "glacelle-rainy-day",
];
drawClassic();
afterEach(() =>
  [...EARED, "cindrake" as const].forEach((id) => useRedesign(id, null)),
);

const drawn = (id: CharacterId, dir: Facing, skin?: string) => {
  useRedesign(id, POLISHED[id]!);
  return creatureLayers(id, dir, "normal", skin ? { skin } : undefined).layers;
};
const collection = (name: string) =>
  EARED.map((id) => [id, `${id}-${name}`] as const).filter(([, skin]) =>
    CHAMPION_SKINS.some((s) => s.id === skin),
  );

// The owner, 25 Dec: a hat covered the ear nearest to the player.
describe("the near ear and a hat", () => {
  it.each(EARED)("%s: side on, that ear's layer lies over the hat's", (id) => {
    useRedesign(id, POLISHED[id]!);
    for (const dir of ["left", "right"] as const) {
      const order = profilePartOrder(dir, id);
      // Their hats are on that layer: the "hat" one is for crests that move.
      expect(ANIMATED_CRESTS.has(id)).toBe(false);
      expect(order.indexOf("ears"), dir).toBeGreaterThan(
        order.indexOf("flame"),
      );
    }
  });

  it.each([
    ...collection("grand-prix"),
    ["astrabun", "astrabun-sky-pirates"] as const,
    ["astrabun", "astrabun-stars-stripes"] as const,
    ["voltkit", "voltkit-rainy-day"] as const,
    ["auralynx", "auralynx-stars-stripes"] as const,
    ["glacelle", "glacelle-alma-mexicana"] as const,
    ["coilemur", "coilemur-hon-viet"] as const,
    ["pyranda", "pyranda-chestnut-grove"] as const,
  ])("%s wears %s behind it", (id, skin) => {
    for (const dir of ["left", "right"] as const) {
      const { ears, earFar } = drawn(id, dir, skin);
      expect(ears, dir).toContain("near-ear");
      // The one behind the head stays: it fills the root as both ears turn.
      expect(earFar, dir).toBe(drawn(id, dir, skin).earFar);
      expect(earFar.length, dir).toBeGreaterThan(0);
    }
    for (const dir of ["down", "up"] as const)
      expect(drawn(id, dir, skin).ears, dir).toBe("");
  });

  it.each(FULL_CROWNS)("%s keeps its hat whole", (skin) => {
    const id = skin.split("-")[0] as CharacterId;
    for (const dir of ["left", "right"] as const)
      expect(drawn(id, dir, skin).ears, dir).toBe("");
  });

  // An ear covers no halo and no flower, and a bare head has nothing to hide it.
  it.each([
    ...collection("astral-court"),
    ...collection("goldmend"),
    ...collection("moonlit-tea"),
    ...EARED.map((id) => [id] as const),
  ])("%s %s: nothing is drawn twice", (id, skin?: string) => {
    expect(drawn(id, "left", skin).ears).toBe("");
  });

  it("leaves Voltkit's long white ribbon over the ear", () => {
    const { ears, flame } = drawn("voltkit", "left", "voltkit-arirang");
    expect(ears.indexOf("data-over-ear")).toBeGreaterThan(
      ears.indexOf("near-ear"),
    );
    expect(flame).not.toContain("data-over-ear");
  });

  // Cindrake's horn grows from the side of its head: every other band and
  // helmet went round under it already.
  it("puts Cindrake's racing helmet on under its near horn", () => {
    const { head, hat, flame } = drawn(
      "cindrake",
      "left",
      "cindrake-grand-prix",
    );
    expect(head).toContain("skin-modern-racing");
    expect(hat + flame).not.toContain("skin-modern-racing");
  });
});
