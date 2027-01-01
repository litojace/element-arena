import { describe, expect, it, vi } from "vitest";
import { isHugged, rigAssets } from "../../apps/client/src/animation/assets";
import {
  huggingAssets,
  huggingKey,
} from "../../apps/client/src/animation/hugging-arms";
import { emptyHandedAssets } from "../../apps/client/src/story/comic/cast/empty-hands";
import type { CharacterId } from "@arena/shared";
import { posedRig } from "../helpers/rig-scene";
import { seatedLegArt } from "../../apps/client/src/animation/seated-leg-art";

vi.mock("phaser", () => ({ default: {} }));

/** Both paws round what is held, and legs nothing shows through. */
const drawn = (url: string) => atob(url.slice(url.indexOf(",") + 1));
const keysOf = (skin: string | null) =>
  huggingAssets(rigAssets("voltkit", skin ? { skin, stage: 3 } : null)).map(
    ({ key }) => key,
  );

describe("arms round what is held", () => {
  it("has a picture of each arm that lies over the body", () => {
    expect(keysOf(null)).toEqual(
      expect.arrayContaining(
        ["down-armL", "down-armR", "left-armR", "right-armR"].map((arm) =>
          huggingKey(`rig-voltkit-${arm}`),
        ),
      ),
    );
  });
  it("takes what a costume hugs for no arm of its own", () => {
    const own = rigAssets("pyranda", { skin: "pyranda-neon-campus", stage: 1 }),
      hugged = own.filter(({ key }) => isHugged(key));
    expect(hugged.length).toBeGreaterThan(0);
    for (const { key } of huggingAssets(own))
      expect(isHugged(key), key).toBe(false);
  });
  it("leaves the far arm and the back as they are", () => {
    for (const key of keysOf(null))
      expect(key).not.toMatch(/-(left|right)-armL|-up-arm/);
  });
  it("grows each out of the shoulder, with no edge there", () => {
    for (const { key, url } of huggingAssets(rigAssets("voltkit", null)))
      expect(drawn(url), key).toContain('mask="url(#shoulder)"');
  });
});

describe("a seated leg", () => {
  it.each(["right", "down"] as const)(
    "is solid to its edge from %s, after its fur's blur",
    (dir) => {
      const leg = rigAssets("voltkit", null).find(
        ({ key }) => key === `rig-voltkit-${dir}-legL`,
      )!;
      const art = drawn(seatedLegArt(leg, dir, "legL", false).url);
      const blurs = art.match(/<feGaussianBlur stdDeviation="2\.4"\/>/g) ?? [];
      expect(blurs.length).toBeGreaterThan(0);
      expect(
        art.match(
          /<feGaussianBlur stdDeviation="2\.4"\/><feComponentTransfer>/g,
        ),
      ).toHaveLength(blurs.length);
    },
  );
});

describe("a far arm nobody drew", () => {
  const sideKeys = (who: CharacterId, emptyHands: boolean) =>
    huggingAssets(emptyHands ? emptyHandedAssets(who) : rigAssets(who, null))
      .map(({ key }) => key)
      .filter((key) => /-(left|right)-armL/.test(key));

  it("is made from the near one, for who has a paw free", () => {
    expect(sideKeys("mossloth", false).length).toBeGreaterThan(0);
    expect(sideKeys("astrabun", true).length).toBeGreaterThan(0);
    // (Its near paw holds the mallet: a second mallet is no second paw.)
    expect(sideKeys("astrabun", false)).toEqual([]);
  });
  it("isn't made for who has its own", () => {
    for (const who of ["voltkit", "wombolder", "tidefin"] as const)
      expect(sideKeys(who, false), who).toEqual([]);
  });
  it("shows past the body only while something is held", () => {
    const own = rigAssets("mossloth", null);
    const { rig } = posedRig("mossloth", [...own, ...huggingAssets(own)]);
    const shown = (hugs: boolean) => {
      const pose = { hp: 100, speed: 0, angle: 0, dash: false, jump: false };
      rig.render({ ...pose, hugs }, 200, 174, 50_000, 1, false);
      const { list } = rig.root as unknown as {
        list: { visible: boolean; texture?: { key: string } }[];
      };
      return list.some(
        (p) => p.visible && /from-near/.test(p.texture?.key ?? ""),
      );
    };
    expect(shown(false)).toBe(false);
    expect(shown(true)).toBe(true);
    expect(shown(false)).toBe(false);
  });
});
