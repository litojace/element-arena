// Glacelle has no legs: sitting, its tail lies curled on the ground, in every
// costume (apps/client/src/animation/seated-tail.ts).
import { expect, it, vi } from "vitest";
import {
  artOrigins,
  rigAssets,
  type RigAsset,
} from "../../apps/client/src/animation/assets";
import {
  seatedAssets,
  seatedKey,
} from "../../apps/client/src/animation/seat-cloth";
import { showCopy } from "../../apps/client/src/animation/rig-textures";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { showCast } from "../visual/harness/casts";

vi.mock("phaser", () => ({ default: {} }));

const BODY = /^rig-glacelle-(up|down|left|right)-body/;
/** Where every one of its bodies ends, standing: the tail's tip. */
const TIP = "184.2";
const svgOf = ({ url }: RigAsset) => atob(url.slice(url.indexOf(",") + 1));
const looks = [
  null,
  ...Object.keys(SKIN_ART)
    .filter((skin) => skin.startsWith("glacelle-"))
    .map((skin) => ({ skin, stage: 3 })),
];

it("curls Glacelle's tail in every costume, and nobody else's body", () => {
  showCast("polished");
  for (const look of looks) {
    const own = rigAssets("glacelle", look),
      copies = new Map(seatedAssets(own).map((a) => [a.key, a]));
    const bodies = own.filter(({ key }) => BODY.test(key));
    expect(bodies.length, look?.skin).toBeGreaterThan(0);
    for (const body of bodies) {
      expect(svgOf(body), body.key).toContain(TIP);
      const copy = copies.get(seatedKey(body.key));
      expect(copy, body.key).toBeDefined();
      expect(svgOf(copy!), body.key).not.toContain(TIP);
      // Its wider crop still turns about the body's own joint.
      const left = ({ originX, width }: RigAsset) => originX * width;
      const from = (a: RigAsset) =>
        Number(/viewBox="([\d.-]+)/.exec(svgOf(a))![1]);
      expect(from(copy!) + left(copy!), body.key).toBeCloseTo(
        from(body) + left(body),
      );
    }
  }
  expect(
    seatedAssets(rigAssets("mystowl")).filter(({ key }) => /-body/.test(key)),
  ).toEqual([]);
}, 60_000);

// A one-sided costume sat with its tail behind it when it turned round (31 Dec).
it("shows the other side's copy mirrored about its own joint", () => {
  artOrigins.set("copy", [0.3, 0.2]);
  let shown = { origin: [0, 0], flipX: false };
  const image = {
    frame: { source: { resolution: 1 } },
    setTexture: () => image,
    setFlipX: (flipX: boolean) => ((shown = { ...shown, flipX }), image),
    setOrigin: (...origin: number[]) => ((shown = { ...shown, origin }), image),
  };
  type Shown = Parameters<typeof showCopy>[0];
  showCopy(image as unknown as Shown, "copy", true);
  expect(shown).toEqual({ origin: [0.7, 0.2], flipX: true });
  showCopy(image as unknown as Shown, "copy", false);
  expect(shown).toEqual({ origin: [0.3, 0.2], flipX: false });
});
