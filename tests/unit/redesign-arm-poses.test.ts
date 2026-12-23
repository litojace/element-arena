import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import {
  castingHands,
  handAt,
} from "../../apps/client/src/champion-redesign/cast-light";
import { trialCast } from "../../apps/client/src/champion-redesign/plush/arm-trial";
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
import { drawnShapes } from "../../apps/client/src/skins/svg-points";

// Each champion's own way to rest its arms (the owner, 23 Dec).
const OWN = trialCast("own");
const NINE = Object.keys(OWN) as CharacterId[];
afterEach(() => NINE.forEach((id) => useRedesign(id, null)));

/** The furthest an arm turns in profile, whatever the game asks of it. */
const furthest = (id: CharacterId, cast = OWN) =>
  Math.max(
    ...[-3, -1, 1, 3].flatMap((turn) =>
      [true, false].map((casting) =>
        Math.abs(cast[id]!.limbSwing!(turn, { up: 1, casting, lateral: true })),
      ),
    ),
  );

/** How low a drawing reaches; what is shaded inside an outline is clipped to it. */
const lowest = (svg: string) =>
  Math.max(
    ...[...drawnShapes(svg.replace(/<g clip-path=[^>]*>.*?<\/g>/gs, ""))]
      .flat()
      .map(([, y]) => y),
  );

describe("arms at rest, each champion's own way", () => {
  it("are the nine that have no reason to fold their paws", () => {
    expect(NINE.sort()).toEqual(
      [
        "astrabun",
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

  it.each(["voltkit", "lumoth"] as const)(
    "%s: a paw is never raised out of sight under the chin in profile",
    (id) => expect(furthest(id)).toBeLessThan(0.45),
  );

  it.each(NINE)("%s: no paw hangs below the feet", (id) => {
    useRedesign(id, OWN[id]!);
    for (const dir of ["down", "left", "up"] as const) {
      const part = creatureSvgRenderer(id, dir);
      expect(
        Math.max(lowest(part("armL")), lowest(part("armR"))),
        dir,
      ).toBeLessThan(lowest(part("legR")));
    }
  });

  it("hangs Voltkit's firecrackers clear of the floor", () => {
    useRedesign("voltkit", OWN.voltkit!);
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
      for (const cast of [POLISHED, OWN]) {
        if (!cast[id]) continue;
        useRedesign(id, cast[id]!);
        expect(furthest(id, cast)).toBeLessThan(RAISED_AT);
        expect(raisedDrawingsOf(id, "left")).toEqual([]);
        expect(raisedDrawingsOf(id, "down")).toEqual(["armR"]);
      }
      useRedesign(id, null);
    },
  );
});

it("a hanging arm only swings out from behind: a raised palm would be hidden", () => {
  for (const id of NINE) {
    useRedesign(id, OWN[id]!);
    expect(raisedDrawingsOf(id, "up"), id).toEqual([]);
    expect(raisedDrawingsOf(id, "down"), id).toHaveLength(1);
  }
});

describe("the light of a cast", () => {
  it("is between the paws when both rise toward the viewer", () => {
    const [near, far] = castingHands(OWN.lumoth!, "down");
    const [x, y] = proportioned(near.part, ...near.at);
    const other = proportioned(far.part, ...far.at);
    expect(other[0]).toBeCloseTo(200 - x);
    expect(other[1]).toBeCloseTo(y);
  });
  it("stays at the one hand of a champion that holds something", () => {
    expect(castingHands(OWN.astrabun!, "down")).toHaveLength(1);
  });
  it("follows a paw into the raised arm's drawing", () => {
    const hands = castingHands(OWN.lumoth!, "down");
    const down = { armL: false, armR: false };
    for (const hand of hands) {
      expect(handAt(hand, down)).toEqual(hand.at);
      expect(handAt(hand, { armL: true, armR: true })).toEqual(hand.raised);
    }
    expect(hands[1].raised![0]).toBeCloseTo(200 - hands[0].raised![0]);
  });
  it("is at the near paw from the side", () => {
    expect(castingHands(OWN.lumoth!, "left")).toHaveLength(1);
  });
});
