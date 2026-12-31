import { describe, expect, it, vi } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import {
  huggingAssets,
  huggingKey,
} from "../../apps/client/src/animation/hugging-arms";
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
