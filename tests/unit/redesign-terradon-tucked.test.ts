import { afterEach, describe, expect, it } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { Facing } from "../../apps/client/src/animation/controller";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { framed } from "../../apps/client/src/champion-redesign/frame";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { measuredBox } from "../../apps/client/src/animation/rig-bounds";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { fakeRig } from "./fake-rig";

afterEach(() => {
  previewUntailored("terradon-goldmend", false);
  useRedesign("terradon", null);
});

/** The points a path goes through and bends toward, in its own order. */
const pointsOf = (d: string) =>
  [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(
    ([, x, y]) => [Number(x), Number(y)] as const,
  );
const span = (values: number[]) => [Math.min(...values), Math.max(...values)];
/** The shell as Terradon 2.0 wears it in a view. */
const shellOf = (dir: Facing) => {
  useRedesign("terradon", POLISHED.terradon!);
  return creatureLayers("terradon", dir).layers.wings;
};
const outlineOf = (shell: string) => pointsOf(shell.match(/ d="([^"]+)"/)![1]!);
/** Where a path of quadratic curves runs, without the points it bends toward. */
const alongOf = (shell: string) => {
  const [start, ...rest] = outlineOf(shell),
    along = [start!];
  for (let i = 0; i + 1 < rest.length; i += 2) {
    const [from, bend, to] = [along.at(-1)!, rest[i]!, rest[i + 1]!];
    for (const t of [0.25, 0.5, 0.75, 1])
      along.push([
        (1 - t) ** 2 * from[0] + 2 * t * (1 - t) * bend[0] + t * t * to[0],
        (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * bend[1] + t * t * to[1],
      ]);
  }
  return along;
};

// Shell Up tucks the head, the limbs and the body away and leaves the shell
// alone on the court. Seen from the front it was a bare box under a straight
// green band: only what shows round a standing Terradon had been drawn.
it.each(["down", "left", "up"] as const)(
  "Terradon 2.0 tucked in its shell shows plates in the middle of it (%s)",
  (dir) => {
    const shell = shellOf(dir),
      outline = outlineOf(shell),
      seams = pointsOf(shell.match(/data-mark="seam".*?d="([^"]+)"/s)![1]!);
    const [left, right] = span(outline.map(([x]) => x)) as [number, number],
      [top, bottom] = span(outline.map(([, y]) => y)) as [number, number];
    // The middle third across, below the moss that hangs from the top.
    const inTheMiddle = seams.filter(
      ([x, y]) =>
        Math.abs(x - (left + right) / 2) < (right - left) / 6 &&
        y > (top + bottom) / 2,
    );
    expect(inTheMiddle.length, "corners of plates").toBeGreaterThan(2);
  },
);

// In profile it was still the back half only, cut off straight where the body
// begins, and it stood off to one side of the ring of stones.
describe("Terradon 2.0 tucked in its shell, side on", () => {
  it("is a whole dome, as wide for its height as from the front", () => {
    const shape = (dir: Facing) => {
      const outline = alongOf(shellOf(dir)),
        [left, right] = span(outline.map(([x]) => x)) as [number, number],
        [top, bottom] = span(outline.map(([, y]) => y)) as [number, number];
      return (right - left) / (bottom - top);
    };
    expect(shape("left") / shape("down")).toBeGreaterThan(0.9);
    expect(shape("left") / shape("down")).toBeLessThan(1.1);
  });

  it("shows the dark openings its head and its leg went in by", () => {
    expect(shellOf("left").match(/data-mark="opening"/g)).toHaveLength(2);
  });

  /** Where the rig shows the shell's dome, from its left edge to its right. */
  const shown = (dir: Facing, angle: number) => {
    // The right view is the left one mirrored as a whole.
    const lateral = dir === "left" || dir === "right",
      xs = alongOf(shellOf(lateral ? "left" : dir))
        .map(([x]) => framed(x, 0)[0])
        .map((x) => (dir === "right" ? 200 - x : x)),
      pictures = fakeRig("terradon"),
      drawn = rigAssets("terradon", null, [dir]).find(({ key }) =>
        key.endsWith("-wings"),
      )!;
    pictures.frame(0, { angle, shell: true });
    const image = pictures.part(/-wings$/),
      joint = 100 + drawn.x * 2;
    return span(xs.map((x) => image.x + (x - joint) * image.scaleX)) as [
      number,
      number,
    ];
  };
  it.each([
    ["left", Math.PI],
    ["right", 0],
  ] as const)(
    "stands in the middle of the stones, as large as from the front (%s)",
    (dir, angle) => {
      const front = shown("down", Math.PI / 2),
        side = shown(dir, angle);
      expect(Math.abs(side[0] + side[1])).toBeLessThan(2);
      expect((side[1] - side[0]) / (front[1] - front[0])).toBeCloseTo(1, 1);
    },
  );
});

// The redrawn Mythicals wear a shell of their own: the wall and the mountain
// were a cut half too, all behind where Terradon had stood.
it.each(
  ["world-shell", "goldmend"].flatMap((skin) =>
    [1, 2, 3].map((stage) => [skin, stage] as const),
  ),
)(
  "reaches as far in front of the middle as a shell does (%s, %i)",
  (skin, stage) => {
    useRedesign("terradon", POLISHED.terradon!);
    const own = measuredBox("terradon", "left", "wings")!,
      [x, , width] = measuredBox(
        `terradon~terradon-${skin}~${stage}`,
        "left",
        "wings",
      )!,
      [middle] = POLISHED.terradon!.tuckedShell!.foot;
    expect(middle - x).toBeGreaterThan((middle - own[0]) * 0.9);
    expect(x + width - middle).toBeGreaterThan((middle - own[0]) * 0.9);
  },
);

// Its porcelain window is set in the middle of the shell. Once the shell went
// on under the body, that middle was half hidden behind the arm.
it("keeps the older Goldmend's window on what shows of the shell side on", () => {
  previewUntailored("terradon-goldmend", true);
  useRedesign("terradon", POLISHED.terradon!);
  const { wings } = creatureLayers("terradon", "left", "normal", {
      skin: "terradon-goldmend",
      stage: 3,
    }).layers,
    window = wings.slice(wings.indexOf('data-gm="rose-window"')),
    bodyEnds = 128;
  expect(Number(window.match(/ cx="([\d.]+)"/)![1])).toBeGreaterThan(bodyEnds);
});
