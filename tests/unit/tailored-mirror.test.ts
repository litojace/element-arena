import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import {
  partsFor,
  raisedArt,
  raisedKey,
  rigAssets,
  rigKey,
  skinSuffix,
} from "../../apps/client/src/animation/assets";
import type { Facing } from "../../apps/client/src/animation/controller";
import { emptyArt } from "../../apps/client/src/animation/empty-art";
import { mirroredArt } from "../../apps/client/src/animation/mirrored-art";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { shapesOf } from "../../apps/client/src/skins/svg-points";
import "../../apps/client/src/skins/tailored/index";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));

// A tailored costume's right view is its left one mirrored: the rig shows the
// left's pictures turned round, and neither paints nor keeps the right's own.
const VIEWS: Facing[] = ["down", "left", "right", "up"];
const TAILORED = tailoredSkins().map(
  (skin) => [skin, skin.slice(0, skin.indexOf("-")) as CharacterId] as const,
);
/** What a costume wears on the champion's left side alone (`leftSide`). */
const wornOnTheLeft = (skin: string) =>
  Object.entries(
    tailoredFor(skin)!.dress({
      dir: "left",
      facing: "left",
      armsDir: "left",
      arms: "rest",
      stage: 1,
      small: false,
    }),
  ).flatMap(([part, layer]) => (layer?.leftSide ? [part] : []));
/**
 * What a champion itself has on one side only, so its right view keeps a
 * picture of its own: the bead of worry on Pyranda's left temple.
 */
const ONE_SIDED: Partial<Record<CharacterId, readonly string[]>> = {
  pyranda: ["head"],
};
/** The same for a costume. */
const WORN_ONE_SIDED: Readonly<Record<string, readonly string[]>> = {
  // Its own monocle, kept under the hat, is on its left eye only.
  "halcyra-rainy-day": ["flame"],
  // Its own lens stays on, over its left eye only.
  "halcyra-astral-court": ["flame"],
  // The wind chime hangs from one corner of the roof only.
  "pangrove-arirang": ["flame"],
  // It keeps its own crest, with the brass lens over its left eye.
  "halcyra-wayfarer": ["flame"],
  // Its own lens, on its left eye only.
  "halcyra-fletcher": ["flame"],
  // Its own lens, on its left eye only.
  "halcyra-winter-plume": ["flame"],
  // The satba goes round one thigh only.
  "wombolder-arirang": ["legL", "legR"],
};
beforeEach(() => TAILORED.forEach(([, id]) => useRedesign(id, POLISHED[id]!)));
afterEach(() => TAILORED.forEach(([, id]) => useRedesign(id, null)));

describe.each(TAILORED)("%s from the right", (skin, id) => {
  const look = { skin, stage: 1 },
    // A Mythical's names its stage too.
    suffix = skinSuffix(id, look);
  const sided = [
    // Unless its headgear hides that (TailoredCostume.sidesAlike).
    ...(tailoredFor(skin)?.sidesAlike ? [] : (ONE_SIDED[id] ?? [])),
    ...wornOnTheLeft(skin),
    ...(WORN_ONE_SIDED[skin] ?? []),
    // Its front closes on one side (TailoredCostume.ownRight).
    ...(tailoredFor(skin)?.ownRight ? ["body"] : []),
  ];
  const oneSided = partsFor(id).filter((part) => sided.includes(part));
  const make = () =>
    rigAssets(id, look, [...VIEWS], true).map(({ key }) => key);
  it("paints nothing of its own but the eyes, whose moods change", () => {
    const own = make().filter((key) => key.startsWith(`rig-${id}-right-`));
    // A light on a part is a picture of its own beside it.
    const parts = own
      .filter((key) => !key.includes("-eyes"))
      .map((key) => key.replace(/~lume-\w+$/, ""));
    expect(new Set(parts)).toEqual(
      new Set(oneSided.map((part) => `rig-${id}-right-${part}${suffix}`)),
    );
    expect(own).toContain(rigKey(id, "right", "eyes", suffix));
  });
  it("borrows only what is the left view's mirror, point by point", () => {
    make();
    const points = (dir: "left" | "right", part: (typeof parts)[number]) =>
      [
        ...shapesOf(
          creatureSvgRenderer(
            id,
            dir,
            "normal",
            look,
            false,
            "rest",
            true,
          )(part),
        ),
      ].flat();
    const parts = partsFor(id).filter(
      (part) => part !== "eyes" && !oneSided.includes(part),
    );
    for (const part of parts) {
      // A layer with nothing on it has no picture, in either view.
      const empty = emptyArt.has(rigKey(id, "left", part, suffix));
      expect(emptyArt.has(rigKey(id, "right", part, suffix)), part).toBe(empty);
      if (empty) continue;
      expect(mirroredArt.get(rigKey(id, "right", part, suffix))?.key).toBe(
        rigKey(id, "left", part, suffix),
      );
      const own = points("right", part),
        other = points("left", part);
      expect(own.length, part).toBe(other.length);
      own.forEach(([x, y], i) => {
        expect(Math.abs(x - (200 - other[i]![0])), part).toBeLessThan(0.1);
        expect(Math.abs(y - other[i]![1]), part).toBeLessThan(0.1);
      });
    }
  });
  it("raises the near arm in the left view's picture", () => {
    const made = make(),
      left = raisedKey(id, "left", "armR", suffix),
      art = raisedArt.get(raisedKey(id, "right", "armR", suffix));
    if (made.includes(left))
      expect(art).toMatchObject({ key: left, flipX: true });
    else expect(art).toBeUndefined();
  });
});

describe("a rig in one, turning right", () => {
  it("shows the left's pictures mirrored, at rest and with an arm up", () => {
    const skin = "voltkit-hon-viet",
      look = { skin, stage: 1 };
    const { part, frame, start } = fakeRig("voltkit", look),
      [body, arm] = [part(/-body/), part(/-armR/)];
    const turned = (now: number, angle: number) => {
      frame(now, { angle, skin: look });
      return [body, arm].map(({ texture, flipX }) => [texture.key, !!flipX]);
    };
    const of = (piece: string) => `rig-voltkit-left-${piece}~${skin}`;
    turned(1000, Math.PI / 2);
    for (const [angle, flipX] of [
      [Math.PI, false],
      [0, true],
    ] as const)
      expect(turned(2000 + angle, angle)).toEqual([
        [of("body"), flipX],
        [of("armR"), flipX],
      ]);
    start("wave", 3000);
    const shown = Array.from({ length: 40 }, (_, i) =>
      turned(3000 + i * 25, 0),
    );
    expect(shown.map(([, near]) => near)).toContainEqual([
      of("armR-raised"),
      true,
    ]);
  });
});
