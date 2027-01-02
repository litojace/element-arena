import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import {
  raisedOverTorso,
  frontPartOrder,
} from "../../apps/client/src/art/creature-part-order";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { sunbaraRedesign } from "../../apps/client/src/champion-redesign/sunbara";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  lieOnShoulder,
  meetRestingPaw,
  pawsFrom,
  reachLimbs,
} from "../../apps/client/src/champion-redesign/rig-limbs";
import { ARM_POSES } from "../../apps/client/src/champion-redesign/plush/arm-poses";
import { armsIn } from "../../apps/client/src/skins/tailored/arms-in";
import { PYRANDA_ARMS } from "../../apps/client/src/skins/tailored/folded-arms";
import type {
  Kit,
  TailorView,
} from "../../apps/client/src/skins/tailored/types";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import { ARMPIT } from "../../apps/client/src/skins/garment-line";
import { bodice } from "../../apps/client/src/skins/tailored/bodice";
import { fabric } from "../../apps/client/src/skins/tailored/fabric";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  COVERED,
  COVERED_BEHIND,
  liesOverShoulders,
} from "../../apps/client/src/skins/tailored/over-shoulders";

/**
 * A raised arm grows out of the body (owner, 1 Jan: the shoulder joint of a
 * raised arm was wrong). How it looks is measured on the game's own rig in
 * tests/visual/raised-shoulders.spec.ts.
 */
const BOTH = { armL: true, armR: true };
/** Whose raised arms are their own drawing, and not plush/raised-arm.ts. */
const OWN_ARMS = {
  sunbara: "approved as they are",
  halcyra: "a wing",
  glacelle: "a fin",
  duskveil: "a wide sleeve",
};
const IDS = Object.keys(POLISHED) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

describe("the order of a raised arm and the torso", () => {
  const order = (
    raised: typeof BOTH,
    skin?: string,
    dir: "down" | "up" = "down",
  ) => {
    useRedesign("voltkit", POLISHED.voltkit!);
    return raisedOverTorso(
      frontPartOrder("voltkit"),
      raised,
      (part) => part,
      dir,
      { skin },
    );
  };

  it("is over it, and under what lies on the shoulder and the head", () => {
    const up = order(BOTH);
    expect(up.indexOf("armR")).toBeGreaterThan(up.indexOf("body"));
    for (const over of ["shoulder", "head"] as const)
      expect(up.indexOf("armR"), over).toBeLessThan(up.indexOf(over));
  });
  it("moves only the arm that is raised", () => {
    const up = order({ armL: false, armR: true });
    expect(up.indexOf("armL")).toBeLessThan(up.indexOf("body"));
    expect(up.indexOf("armR")).toBeGreaterThan(up.indexOf("body"));
  });
  it("comes out from under a cape, and lies over a kimono", () => {
    const cape = order(BOTH, "voltkit-wayfarer"),
      kimono = order(BOTH, "voltkit-wa-no-kokoro");
    expect(cape.indexOf("armR")).toBeLessThan(cape.indexOf("body"));
    expect(kimono.indexOf("armR")).toBeGreaterThan(kimono.indexOf("body"));
  });
  it("comes out from under a sash that lies there from behind alone", () => {
    const [front, back] = (["down", "up"] as const).map((dir) =>
      order(BOTH, "voltkit-starlight-idol", dir),
    );
    expect(front.indexOf("armR")).toBeGreaterThan(front.indexOf("body"));
    expect(back.indexOf("armR")).toBeLessThan(back.indexOf("body"));
  });
  // From behind, what lies on the shoulders hangs over the head as well.
  it("lies under a strap's end, which goes under the head from behind too", () => {
    const parts = ["body", "armL", "armR", "head", "shoulder"] as const,
      behind = (raised: typeof BOTH, strapAgain: boolean) =>
        raisedOverTorso(parts, raised, (part) => part, "up", { strapAgain });
    expect(behind(BOTH, true)).toEqual([
      "body",
      "armL",
      "armR",
      "shoulder",
      "head",
    ]);
    expect(behind(BOTH, false).at(-1)).toBe("shoulder");
  });
  // The Plaza draws one arm alone to measure a high five: it was lost.
  it("keeps an arm that is drawn without a torso", () => {
    expect(raisedOverTorso(["armL"], BOTH, (part) => part, "down")).toEqual([
      "armL",
    ]);
  });
});

describe("costumes over the shoulders", () => {
  it("are all costumes of the game", () => {
    const named = (table: typeof COVERED) =>
      Object.entries(table).flatMap(([id, skins]) =>
        skins.map((skin) => `${id}-${skin}`),
      );
    const both = named(COVERED),
      behind = named(COVERED_BEHIND);
    expect(both.length).toBeGreaterThan(100);
    expect([...both, ...behind].filter((skin) => !(skin in SKIN_ART))).toEqual(
      [],
    );
    for (const skin of both)
      expect(liesOverShoulders(skin, "down"), skin).toBe(true);
    for (const skin of behind)
      expect(liesOverShoulders(skin, "down"), skin).toBe(false);
    for (const skin of [...both, ...behind])
      expect(liesOverShoulders(skin, "up"), skin).toBe(true);
  });
  it("are none of a champion without one", () => {
    expect(liesOverShoulders(null, "up")).toBe(false);
  });
});

describe("a raised drawing that is the resting one", () => {
  const halcyra = POLISHED.halcyra!;

  it("changes over where it is, and as long as it is", () => {
    const { rest, raised } = pawsFrom(halcyra)!;
    expect(raised).toEqual(rest);
    const at = () => {
      const limb = { x: 0, y: 0, rotation: -0.7, scaleX: 1, scaleY: 1 };
      return { armL: { ...limb, rotation: 0.7 }, armR: limb };
    };
    const wings = at(),
      closed = at(),
      none = { armL: false, armR: false };
    const now = reachLimbs(halcyra, wings, "down", none, { drawn: BOTH });
    reachLimbs(halcyra, closed, "down", none, { drawn: none });
    expect(now).toEqual(BOTH);
    expect(wings).toEqual(closed);
    expect(meetRestingPaw(halcyra, wings.armR, "down", 1, 1)).toBeCloseTo(0);
  });
});

describe("a raised arm's joint", () => {
  /** Where a raised arm of the shared build starts, in its own drawing. */
  const start = (id: CharacterId, dir: "down" | "left" | "up") =>
    creatureLayers(id, dir, "normal", null, false, "raised")
      .layers.armR?.match(
        /translate\(([\d.]+) ([\d.]+)\)(?: rotate\(\d+\))? scale/,
      )
      ?.slice(1)
      .map(Number);

  // Pyranda's turned about a point further in: its raised shoulder went up
  // under the chin (owner, 1 Jan).
  it.each(IDS.filter((id) => POLISHED[id]!.raisedArms && !(id in OWN_ARMS)))(
    "is where %s's arm is drawn from",
    (id) => {
      const champion = POLISHED[id]!;
      useRedesign(id, champion);
      for (const dir of champion.raisedArms!)
        expect(start(id, dir), dir).toEqual(champion.pivots![dir]!.armR);
    },
  );
});

describe("a raised arm's length", () => {
  const raisedTo = (id: CharacterId, dir: "down" | "left") => {
    const limb = () => ({ x: 0, y: 0, rotation: -3, scaleX: 1, scaleY: 1 }),
      arms = { armL: { ...limb(), rotation: 3 }, armR: limb() };
    reachLimbs(POLISHED[id] ?? sunbaraRedesign, arms, dir, BOTH, {
      drawn: BOTH,
    });
    return arms.armR.scaleY;
  };
  // Measured to the fingertips in tests/visual/story-comic-arms.spec.ts.
  it("grows from the front, but for Sunbara's, drawn that long", () => {
    expect(raisedTo("voltkit", "down")).toBeCloseTo(1.12);
    expect(raisedTo("sunbara", "down")).toBeCloseTo(1);
    expect(raisedTo("voltkit", "left")).toBeCloseTo(1);
  });
});

describe("what lies on a shoulder", () => {
  const moved = (dir: "down" | "left" | "up") => {
    const stone = { x: 1, y: 2, rotation: 0 };
    lieOnShoulder(POLISHED.terradon!, stone, { x: 5, y: 6, rotation: 1 }, dir);
    return stone;
  };
  it("goes with the near arm in profile", () => {
    expect(moved("left")).toMatchObject({ x: 5, y: 6 });
  });
  it.each(["down", "up"] as const)("stays on the torso (%s)", (dir) => {
    expect(moved(dir)).toEqual({ x: 1, y: 2, rotation: 0 });
  });
  // Its end is drawn again over a raised arm: cut short, it left a fine line
  // across the strap.
  it.each(["tidefin", "pyranda"] as const)(
    "melts into the strap below it (%s)",
    (id) => {
      useRedesign(id, POLISHED[id]!);
      const end = creatureLayers(id, "down").layers.shoulder;
      expect(end).toContain("<mask");
      expect(end).not.toContain("clip-path");
    },
  );
});

// Each tentacle was whole from its root, so a raised one lay on the chest like a
// sausage, with a line across the shoulder.
describe("Shadopus's raised arms", () => {
  const armR = (skin?: string) => {
    useRedesign("shadopus", POLISHED.shadopus!);
    return creatureLayers(
      "shadopus",
      "down",
      "normal",
      skin ? { skin } : null,
      false,
      "raised",
    ).layers.armR;
  };
  /** Filled with a color that comes out of the body's from nothing. */
  const MELTS = /fill="url\(#[^)]*armRRoot/;
  it("grow out of its skin", () => {
    expect(armR()).toMatch(MELTS);
  });
  it.each(["alma-mexicana", "astral-court"])(
    "come whole out of a garment with no sleeve (%s)",
    (collection) => {
      const arm = armR(`shadopus-${collection}`);
      expect(arm).toContain("armR");
      expect(arm).not.toMatch(MELTS);
    },
  );
});

// Under a raised sleeve the side's line was still coming in from nothing: thin,
// with a nick where the two met.
describe("the side of Halcyra's coats", () => {
  /** How high the line round its cloth begins. */
  const begins = (view: "down" | "left") => {
    const k = {
      ...definitions("t"),
      wearer: { id: "halcyra", arms: "rest" },
      view,
    } as Kit;
    const art = bodice(k, "M80 110L74 160L126 160L120 110Z", "#fff", "", {
      fabric: fabric("cotton", "#ffffff"),
      ink: "#000000",
    });
    return Math.min(
      ...[...art.matchAll(/<path d="M[\d.]+ ([\d.]+)[^"]*"[^>]*fill="none"/g)]
        .map(([, y]) => +y)
        .filter((y) => y > 120),
    );
  };
  it("is whole up to where a raised wing's sleeve meets it", () => {
    expect(begins("down")).toBeLessThan(130);
  });
  it("stays as it was in profile, where no wing covers it at rest", () => {
    expect(begins("left")).toBe(ARMPIT);
  });
});

// Pyranda's cuffs stood where its shoulder had been, so the cut end of each
// raised paw showed beside them.
describe("a raised sleeve", () => {
  const poses = { ...ARM_POSES, pyranda: PYRANDA_ARMS };
  it.each(IDS.filter((id) => id in poses && !(id in OWN_ARMS)))(
    "of %s lies along the arm that is drawn in it",
    (id) => {
      const arms = poses[id as keyof typeof poses];
      for (const dir of ["down", "up"] as const) {
        const view = { armsDir: dir, arms: "raised" } as TailorView,
          [x] = armsIn(view, arms).free!.arm.spine.at(-1)!,
          [joint] = POLISHED[id]!.pivots![dir]!.armR!;
        expect(Math.abs(x - 100), dir).toBeCloseTo(joint - 100);
      }
    },
  );
});
