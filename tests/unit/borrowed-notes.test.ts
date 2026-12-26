import { afterAll, beforeAll, expect, it, vi } from "vitest";
import {
  earsOverHat,
  fightAssets,
  holdsUp,
  rigKey,
  skinSuffix,
  wornLayers,
} from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";

vi.mock("phaser", () => ({ default: {} }));

/**
 * A right view that is the left one mirrored has no picture of its own. What
 * the rig must know of that layer has to be noted all the same: Mossloth's
 * paper stayed low in a strike to the left and swung behind its face to the
 * right (26 Dec 2026).
 */
const WORN = [
  ["mossloth", "mossloth-hon-viet"],
  ["tidefin", "tidefin-goldmend"],
  ["terradon", "terradon-goldmend"],
  ["auralynx", "auralynx-hon-viet"],
] as const;
const PARTS = ["armL", "armR", "ears", "head", "hat"] as const;

beforeAll(() => {
  offerWaiting();
  for (const [id] of WORN) useRedesign(id, POLISHED[id]!);
});
afterAll(() => {
  for (const [id] of WORN) useRedesign(id, null);
});

it.each(WORN)("%s in %s is known alike from both sides", (id, skin) => {
  const look = { skin };
  fightAssets(id, look);
  const noted = (dir: "left" | "right") =>
    Object.fromEntries(
      Object.entries({ holdsUp, wornLayers, earsOverHat }).map(
        ([name, set]) => [
          name,
          PARTS.filter((part) =>
            set.has(rigKey(id, dir, part, skinSuffix(id, look))),
          ),
        ],
      ),
    );
  expect(noted("right")).toEqual(noted("left"));
});
it("knows that Mossloth's paper is held up from the right", () => {
  const key = rigKey("mossloth", "right", "armL", "~mossloth-hon-viet");
  expect(holdsUp.has(key)).toBe(true);
});
