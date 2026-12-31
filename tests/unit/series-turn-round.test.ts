import { describe, expect, it, vi } from "vitest";
import { creatureSvg } from "../../apps/client/src/creature-design";
import {
  goesRound,
  isTurning,
  lineBetween,
  ovalBetween,
  turnedAt,
} from "../../scripts/series/engine/turn-round";

// (The film's drawings need a browser: here only their numbers.)
vi.mock("../../scripts/series/engine/figures", () => ({
  ...{ CELL: {}, CELL_SCALE: 1, createFigures: vi.fn() },
}));
vi.stubGlobal(
  "Path2D",
  class {
    constructor() {
      return new Proxy({}, { get: () => () => {} });
    }
  },
);
const { VOLTKITS_SHAPES } =
  await import("../../scripts/series/props/round-voltkit");
const { PYRANDAS_SHAPES, PYRANDAS_EAR } =
  await import("../../scripts/series/props/round-pyranda");
const { gaitAt, gaitRound, runOver } =
  await import("../../scripts/series/engine/gait");

/** A drawing's lines, spelled one way. */
const lines = (svg: string) =>
  [...svg.matchAll(/ d="([^"]+)"/g)].map(([, d]) => spelled(d));
function spelled(d: string) {
  let [x, y] = ["", ""];
  return [...d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)]
    .map(([, command, rest]) => {
      const at = (rest.match(/-?[\d.]+/g) ?? []).map(
        (it) => `${Number(Number(it).toFixed(3))}`,
      );
      if (command === "H") x = at[0];
      else if (command === "V") y = at[0];
      else if (at.length) [x, y] = at.slice(-2);
      const straight = command === "H" || command === "V";
      return straight ? `L${x} ${y}` : command + at.join(" ");
    })
    .join("");
}

describe("a figure that turns round in space", () => {
  /** Told in other pieces than the game's, so that its front and its side can
   *  be one line. */
  const RETOLD = {
    front: ["head", "muzzle", "nearCheek"],
    side: ["muzzle"],
  };
  it.each([
    ["voltkit", VOLTKITS_SHAPES, "front", "down"],
    ["voltkit", VOLTKITS_SHAPES, "side", "left"],
    ["pyranda", PYRANDAS_SHAPES, "front", "down"],
    ["pyranda", PYRANDAS_SHAPES, "side", "left"],
  ] as const)("%s has the game's own lines, %#", (id, shapes, way, view) => {
    // (Voltkit turns round with a smile, Pyranda startled.)
    const mood = id === "voltkit" ? "happy" : "surprised",
      game = lines(creatureSvg(id, view, undefined, undefined, mood));
    for (const [name, shape] of Object.entries(shapes)) {
      const line = (shape as { front: string; side?: string })[way];
      if (!line || RETOLD[way].includes(name)) continue;
      expect(game, `${id}'s ${name} from the ${way}`).toContain(spelled(line));
    }
  });
  it("Pyranda has the game's own ears", () => {
    const game = lines(creatureSvg("pyranda", "down"));
    for (const line of Object.values(PYRANDAS_EAR))
      expect(game).toContain(spelled(line));
  });
  it("begins and ends as the game draws it", () => {
    const { head, scarf } = VOLTKITS_SHAPES;
    for (const { front, side, ...round } of [head, scarf]) {
      const numbers = (d: string) => d.match(/-?[\d.]+/g)!.map(Number);
      for (const [k, own] of [
        [0, front],
        [1, side],
      ] as const)
        numbers(lineBetween({ front, side, ...round }, k)).forEach((it, i) =>
          expect(it).toBeCloseTo(numbers(own)[i], 2),
        );
    }
  });
  it("what goes round goes behind the edge, never back", () => {
    let last = goesRound(79, undefined, 43, 0);
    expect(last).toBeCloseTo(79);
    for (let k = 0.05; k <= 1; k += 0.05) {
      const x = goesRound(79, undefined, 43, k);
      expect(x).toBeLessThanOrEqual(last);
      expect(x).toBeGreaterThanOrEqual(57);
      last = x;
    }
    expect(
      ovalBetween({ front: [67, 108, 10, 6], round: 43 }, 1).rx,
    ).toBeCloseTo(0);
  });
  it("its head leads, its tail comes last", () => {
    const turn = { from: 0, to: 0.5, toward: 1 } as const,
      { head, chest, hips, tail } = turnedAt(turn, 0.25);
    expect(head).toBeGreaterThan(chest);
    expect(chest).toBeGreaterThan(hips);
    expect(hips).toBeGreaterThan(tail);
    expect(isTurning(turnedAt(turn, 0))).toBe(false);
    expect(isTurning(turnedAt(turn, 0.5))).toBe(false);
    expect(isTurning(turnedAt(turn, 0.25))).toBe(true);
  });
  it("says what can't turn", () => {
    expect(() =>
      lineBetween({ front: "M0 0L1 1", side: "M0 0Q1 1 2 2" }, 0.5),
    ).toThrow(/can't turn into/);
  });
});

describe("feet that turn round", () => {
  const way = runOver({ from: 0, to: 400, size: 1, step: 27, reach: 8.6 }),
    at = (x: number) => ({ x, y: 0, size: 1 });
  it("from the side they are a gait's", () => {
    expect(gaitRound(way, at(200), 1)).toEqual(gaitAt(way, at(200), "right"));
  });
  it("each stays where it was as the far one becomes the near one", () => {
    const places = (hips: number) =>
      gaitRound(way, at(207), hips, 1)
        .legs.map(({ foot, hip }) => [foot.x, hip.x])
        .sort(([a], [b]) => a - b);
    places(-0.001).forEach((it, leg) =>
      it.forEach((x, i) => expect(x).toBeCloseTo(places(0.001)[leg][i], 0)),
    );
  });
});
