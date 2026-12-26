import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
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
import { fakeRig } from "./fake-rig";
import { isRedrawn } from "./redrawn-mythicals";

vi.mock("phaser", () => ({ default: {} }));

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
  "glacelle-alma-mexicana",
  // Wide brims: both ears stand up behind the crown.
  "astrabun-alma-mexicana",
  "pyranda-alma-mexicana",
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
    ["coilemur", "coilemur-hon-viet"] as const,
    ["pyranda", "pyranda-chestnut-grove"] as const,
    ["voltkit", "voltkit-goldmend"] as const,
    ["voltkit", "voltkit-stormcrown"] as const,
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
    // Drawn anew, its veil lies behind the ear: held to the list above.
    ...collection("goldmend").filter(([, skin]) => !isRedrawn(skin)),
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

  // It leant back off the head as it cheered, and the skull's line showed
  // twice at its root.
  it("holds an ear that comes out of a hat at its root", () => {
    const swing = (skin?: string) => {
      useRedesign("astrabun", POLISHED.astrabun!);
      const look = skin ? { skin } : undefined,
        { part, frame, start } = fakeRig("astrabun", look),
        pose = { angle: Math.PI, ...(look && { skin: look }) };
      let most = 0;
      frame(50_000, pose);
      start("victory", 50_016);
      for (let now = 50_016; now < 53_000; now += 16) {
        frame(now, pose);
        const own = part(/-ears/).rotation - part(/-head/).rotation;
        most = Math.max(most, Math.abs(own));
      }
      return most;
    };
    expect(swing("astrabun-sky-pirates")).toBeLessThanOrEqual(0.04);
    // A bare head's go on as they did.
    expect(swing()).toBeGreaterThan(0.1);
  });
});
