import { describe, expect, it } from "vitest";
import type { Frame } from "../../apps/client/src/skins/epic-signature-fx";
import { commandFlagsMotif } from "../../apps/client/src/skins/ultimate-motifs/command-flags";
import { goldenBambooMotif } from "../../apps/client/src/skins/ultimate-motifs/golden-bamboo";
import { jadeMortarMotif } from "../../apps/client/src/skins/ultimate-motifs/jade-mortar";
import { marchingHorsemenMotif } from "../../apps/client/src/skins/ultimate-motifs/marching-horsemen";
import { lacBirdsMotif } from "../../apps/client/src/skins/ultimate-motifs/lac-birds";
import { maiBloomMotif } from "../../apps/client/src/skins/ultimate-motifs/mai-bloom";
import { palmHatMotif } from "../../apps/client/src/skins/ultimate-motifs/palm-hat";
import { returnedSwordMotif } from "../../apps/client/src/skins/ultimate-motifs/returned-sword";
import { silkLanternsMotif } from "../../apps/client/src/skins/ultimate-motifs/silk-lanterns";

const MOTIFS = {
  "golden bamboo": goldenBambooMotif,
  "palm hat": palmHatMotif,
  "command flags": commandFlagsMotif,
  "silk lanterns": silkLanternsMotif,
  "jade mortar": jadeMortarMotif,
  "mai in bloom": maiBloomMotif,
};
/**
 * Shapes a frame, most: well under the heaviest motifs other Legendary skins
 * already ship (40 with the ambient budget, 25 without). Setting a style draws
 * nothing, so it isn't counted.
 */
const MOST_SHAPES = { full: 32, compact: 18 };
const shapes = (calls: [name: string, ...args: any[]][]) =>
  calls.filter(([name]) => !name.endsWith("Style")).length;

/** Every call a motif makes, on the layer behind the fighter unless it says. */
function drawn(
  motif: (f: Frame) => void,
  frame: Partial<Frame> = {},
  inFront = false,
) {
  const calls: [name: string, ...args: any[]][] = [];
  const under: any = new Proxy(
    {},
    {
      get:
        (_, name: string) =>
        (...args: unknown[]) => {
          calls.push([name, ...args]);
          return under;
        },
    },
  );
  motif({
    under,
    get g() {
      if (inFront) return under;
      throw new Error("a motif stays behind the fighter, off its face");
    },
    x: 200,
    y: 174,
    body: 158,
    chest: 154,
    ground: 174,
    headX: 200,
    headY: 120,
    headCY: 135,
    headR: 15,
    s: 1.35,
    t: 1000,
    fx: 0,
    fy: 1,
    full: true,
    boost: 1,
    ...frame,
  } as Frame);
  return calls;
}

function expectWithin(
  motif: (f: Frame) => void,
  frame: Partial<Frame>,
  inFront = false,
) {
  const full = shapes(drawn(motif, frame, inFront));
  expect(full).toBeLessThanOrEqual(MOST_SHAPES.full);
  const low = shapes(drawn(motif, { ...frame, full: false }, inFront));
  expect(low).toBeGreaterThan(5);
  expect(low).toBeLessThanOrEqual(MOST_SHAPES.compact);
}

describe("Hồn Việt's motifs drawn from the tailored costumes", () => {
  it.each(Object.entries(MOTIFS))(
    "%s: stays behind the fighter and within its drawing budget",
    (_, motif) => {
      for (const t of [0, 333, 2900])
        for (const boost of [0.6, 1, 1.7]) {
          expectWithin(motif, { t, boost });
        }
    },
  );

  it.each([
    ["the lantern's panes", marchingHorsemenMotif],
    ["the Lạc birds", lacBirdsMotif],
    ["the returned sword", returnedSwordMotif],
  ])("%s pass in front too, within the same budget", (_, motif) => {
    for (const t of [0, 333, 2900])
      expectWithin(motif, { t, boost: 1.7 }, true);
  });

  it("the sword rises away from the paw that holds one", () => {
    const at = (fy: number) =>
      drawn(returnedSwordMotif, { fy }, true).find(
        ([n]) => n === "fillEllipse",
      )![1];
    expect(at(1)).toBeLessThan(200);
    expect(at(-1)).toBeGreaterThan(200);
    // In profile the paw is ahead of it.
    const beside = (fx: number) =>
      drawn(returnedSwordMotif, { fx, fy: 0 }, true).find(
        ([n]) => n === "fillEllipse",
      )![1];
    expect(beside(1)).toBeLessThan(200);
    expect(beside(-1)).toBeGreaterThan(200);
  });

  it("the four flags change sides from behind", () => {
    const sideOf = (fy: number, color: number) => {
      const calls = drawn(commandFlagsMotif, { fy });
      const at = calls.findIndex(([n, c]) => n === "fillStyle" && c === color);
      return Math.sign(calls[at + 1][1][0].x - 200);
    };
    for (const color of [0x2f9a55, 0xf2c230, 0x2f6fc4, 0xdc2f2f])
      expect(sideOf(-1, color)).toBe(-sideOf(1, color));
  });

  it("the bamboo stands away from the paw that holds one", () => {
    // Its cut foot: right of the fighter from in front, left of it from behind.
    const foot = (fy: number) =>
      drawn(goldenBambooMotif, { fy }).find(([n]) => n === "fillEllipse")![1];
    expect(foot(1)).toBeGreaterThan(200);
    expect(foot(-1)).toBeLessThan(200);
  });
});
