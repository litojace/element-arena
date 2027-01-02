import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { partLayout } from "../../apps/client/src/animation/assets";
import {
  castingHands,
  handAt,
} from "../../apps/client/src/champion-redesign/cast-light";
import { ARM_POSES } from "../../apps/client/src/champion-redesign/plush/arm-poses";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  raisedDrawingsOf,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import { strikeOutOf } from "../../apps/client/src/champion-redesign/rig-limbs";
import {
  creatureLayers,
  creatureSvgRenderer,
  proportioned,
} from "../../apps/client/src/creature-design";
import { shapesOf } from "../../apps/client/src/skins/svg-points";

// Each champion's own way to rest its arms (the owner, 23 Dec).
const POSED = Object.keys(ARM_POSES) as CharacterId[];
afterEach(() => POSED.forEach((id) => useRedesign(id, null)));

/** A drawing's outlines: what is shaded inside one is clipped to it. */
const outlines = (svg: string) =>
  [...shapesOf(svg.replace(/<g clip-path=[^>]*>.*?<\/g>/gs, ""))].flat();
const lowest = (svg: string) => Math.max(...outlines(svg).map(([, y]) => y));

describe("arms at rest, each champion's own way", () => {
  it("are those that have no reason to fold their paws", () => {
    expect(POSED.sort()).toEqual(
      [
        "astrabun",
        "auralynx",
        "cindrake",
        "coilemur",
        "lumoth",
        "mossloth",
        "pangrove",
        "terradon",
        "tidefin",
        "voltkit",
        "wombolder",
      ].sort(),
    );
  });

  it.each(POSED)("%s: no paw hangs below the feet", (id) => {
    useRedesign(id, POLISHED[id]!);
    for (const dir of ["down", "left", "up"] as const) {
      const part = creatureSvgRenderer(id, dir);
      expect(
        Math.max(lowest(part("armL")), lowest(part("armR"))),
        dir,
      ).toBeLessThan(lowest(part("legR")));
    }
  });

  it("hangs Voltkit's firecrackers clear of the floor", () => {
    useRedesign("voltkit", POLISHED.voltkit!);
    const { layers } = creatureLayers("voltkit", "down", "normal", {
      skin: "voltkit-hua-yun",
    });
    expect(lowest(`<svg>${layers.armL!}</svg>`)).toBeLessThan(172);
  });
});

/** What a raised near paw is drawn at in profile, struck out at the target. */
const struckPaw = (id: CharacterId) => {
  const design = POLISHED[id]!,
    joint = partLayout(id, "armR", "left"),
    paw = proportioned("armR", ...design.castHand!.left.raised!),
    turn = -design.limbSwing!(0, { up: 1, casting: true, lateral: true }),
    arm = { x: joint.x, y: joint.y, rotation: turn };
  strikeOutOf(design, arm, "left");
  // Rig units are half of the art's, from its middle (assets.ts partLayout).
  const x = (paw[0] - 100) / 2 - joint.x,
    y = (paw[1] - 130) / 2 - joint.y;
  return 100 + 2 * (arm.x + x * Math.cos(turn) - y * Math.sin(turn));
};
describe("a cast from under a ruff or a scarf, in profile", () => {
  it.each(["voltkit", "lumoth", "auralynx"] as const)(
    "%s: the near paw comes out past it",
    (id) => {
      useRedesign(id, POLISHED[id]!);
      expect(raisedDrawingsOf(id, "left")).toContain("armR");
      const { layers } = creatureLayers(id, "left"),
        cloth = outlines(`<svg>${layers.scarf}</svg>`).map(([x]) => x);
      expect(struckPaw(id)).toBeLessThan(Math.min(...cloth));
    },
  );
});

// Swung out from under the torso, the resting arm showed the torso's line
// across its shoulder, from behind as from the front.
it("a hanging arm is drawn again as it rises, from the front and behind", () => {
  for (const id of POSED) {
    useRedesign(id, POLISHED[id]!);
    for (const dir of ["down", "up"] as const)
      expect(raisedDrawingsOf(id, dir), `${id} ${dir}`).toHaveLength(1);
  }
});

describe("the light of a cast", () => {
  it("is between the paws when both rise toward the viewer", () => {
    const [near, far] = castingHands(POLISHED.lumoth!, "down");
    const [x, y] = proportioned(near.part, ...near.at);
    const other = proportioned(far.part, ...far.at);
    expect(other[0]).toBeCloseTo(200 - x);
    expect(other[1]).toBeCloseTo(y);
  });
  it("stays at the one hand of a champion that holds something", () => {
    expect(castingHands(POLISHED.astrabun!, "down")).toHaveLength(1);
  });
  it("follows a paw into the raised arm's drawing", () => {
    const hands = castingHands(POLISHED.lumoth!, "down");
    const down = { armL: false, armR: false };
    for (const hand of hands) {
      expect(handAt(hand, down)).toEqual(hand.at);
      expect(handAt(hand, { armL: true, armR: true })).toEqual(hand.raised);
    }
    expect(hands[1].raised![0]).toBeCloseTo(200 - hands[0].raised![0]);
  });
  it("is at the near paw from the side", () => {
    expect(castingHands(POLISHED.lumoth!, "left")).toHaveLength(1);
  });
});
