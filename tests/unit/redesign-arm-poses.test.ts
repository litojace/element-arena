import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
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
import { RAISED_AT } from "../../apps/client/src/champion-redesign/rig-limbs";
import {
  creatureLayers,
  creatureSvgRenderer,
  proportioned,
} from "../../apps/client/src/creature-design";
import { shapesOf } from "../../apps/client/src/skins/svg-points";

// Each champion's own way to rest its arms (the owner, 23 Dec).
const POSED = Object.keys(ARM_POSES) as CharacterId[];
afterEach(() => POSED.forEach((id) => useRedesign(id, null)));

/** The furthest an arm turns in profile, whatever the game asks of it. */
const furthest = (id: CharacterId) =>
  Math.max(
    ...[-3, -1, 1, 3].flatMap((turn) =>
      [true, false].map((casting) =>
        Math.abs(
          POLISHED[id]!.limbSwing!(turn, { up: 1, casting, lateral: true }),
        ),
      ),
    ),
  );

/** How low a drawing reaches; what is shaded inside an outline is clipped to it. */
const lowest = (svg: string) =>
  Math.max(
    ...[...shapesOf(svg.replace(/<g clip-path=[^>]*>.*?<\/g>/gs, ""))]
      .flat()
      .map(([, y]) => y),
  );

describe("arms at rest, each champion's own way", () => {
  it("are those that have no reason to fold their paws", () => {
    expect(POSED.sort()).toEqual(
      [
        "astrabun",
        "auralynx",
        "cindrake",
        "coilemur",
        "lumoth",
        "pangrove",
        "terradon",
        "tidefin",
        "voltkit",
        "wombolder",
      ].sort(),
    );
  });

  it.each(["voltkit", "lumoth", "auralynx"] as const)(
    "%s: a paw is never raised out of sight under the chin in profile",
    (id) => expect(furthest(id)).toBeLessThan(0.45),
  );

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
    expect(lowest(`<svg>${layers.armR!}</svg>`)).toBeLessThan(172);
  });
});

describe("a raised drawing in profile", () => {
  it.each(["voltkit", "lumoth", "auralynx"] as const)(
    "%s: is not made, since the arm is never raised that far",
    (id) => {
      useRedesign(id, POLISHED[id]!);
      expect(furthest(id)).toBeLessThan(RAISED_AT);
      expect(raisedDrawingsOf(id, "left")).toEqual([]);
      expect(raisedDrawingsOf(id, "down")).toEqual(["armR"]);
      useRedesign(id, null);
    },
  );
});

it("a hanging arm only swings out from behind: a raised palm would be hidden", () => {
  for (const id of POSED) {
    useRedesign(id, POLISHED[id]!);
    expect(raisedDrawingsOf(id, "up"), id).toEqual([]);
    expect(raisedDrawingsOf(id, "down"), id).toHaveLength(1);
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
