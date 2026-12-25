import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  partsFor,
  raisedArt,
  raisedKey,
  rigAssets,
  rigKey,
} from "../../apps/client/src/animation/assets";
import type { Facing } from "../../apps/client/src/animation/controller";
import { mirroredArt } from "../../apps/client/src/animation/mirrored-art";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { shapesOf } from "../../apps/client/src/skins/svg-points";
import "../../apps/client/src/skins/tailored/index";
import { previewTailored } from "../../apps/client/src/skins/tailored/preview";
import { TRIAL } from "../../scripts/costumes-2-0/looks";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));

// A tailored costume's right view is its left one mirrored: the rig shows the
// left's pictures turned round, and neither paints nor keeps the right's own.
const VIEWS: Facing[] = ["down", "left", "right", "up"];
const skinOf = (id: string) => `${id}-hon-viet`;
const CASES = TRIAL.flatMap((id) =>
  (["a", "b"] as const).map((direction) => ({ id, direction })),
);
beforeEach(() => TRIAL.forEach((id) => useRedesign(id, POLISHED[id]!)));
afterEach(() =>
  TRIAL.forEach((id) => {
    previewTailored(skinOf(id), null);
    useRedesign(id, null);
  }),
);

describe.each(CASES)("$id's direction $direction from the right", (it_) => {
  const { id, direction } = it_,
    look = { skin: skinOf(id), stage: 1 },
    suffix = `~${look.skin}`;
  const make = () => {
    previewTailored(look.skin, direction);
    return rigAssets(id, look, [...VIEWS], true).map(({ key }) => key);
  };
  it("paints nothing of its own but the eyes, whose moods change", () => {
    const own = make().filter((key) => key.startsWith(`rig-${id}-right-`));
    expect(own.filter((key) => !key.includes("-eyes"))).toEqual([]);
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
    const parts = partsFor(id).filter((part) => part !== "eyes");
    for (const part of parts) {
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
    const skin = skinOf("voltkit"),
      look = { skin, stage: 1 };
    previewTailored(skin, "a");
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
