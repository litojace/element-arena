/** The maps from above of who stands where (scripts/series/continuity/maps). */
import { describe, expect, it } from "vitest";
import { stretchOf } from "../../scripts/series/continuity/maps/draw-map";
import type {
  Ground,
  MappedShot,
} from "../../scripts/series/continuity/maps/ground";
import { panel } from "../../scripts/series/continuity/maps/ways-map";

const GROUND: Ground = {
  view: { left: -20, right: 20, back: -20, front: 20 },
  floor: "#fff",
  drawn: '<path id="lake" d="M-99 -99L99 99"/>',
  colors: { voltkit: "#c08a00" },
};
const VIEW = { place: "there", lands: () => undefined };
const shot = (name: string, from: number, to: number): MappedShot => ({
  ...{ shot: name, from: 0, to: 1 },
  start: [{ who: "voltkit", at: { x: from, y: 0 } }],
  end: [
    { who: "voltkit", at: { x: to, y: 0 } },
    { who: "bird", at: { x: 90, y: 0 } },
  ],
  views: { start: VIEW, end: VIEW },
});
const SHOTS = [shot("1", 0, 2), shot("2", 2, 2), shot("3", 5, 5)];

describe("a stretch of shots", () => {
  it("takes the shots from one name to the other", () => {
    const { name, shots } = stretchOf("1-2", SHOTS, GROUND);
    expect(name).toBe("Shots 1 to 2");
    expect(shots.map(({ shot }) => shot)).toEqual(["1", "2"]);
  });
  it("shows the ground round those who are on the map, no farther", () => {
    const { view } = stretchOf("1-3", SHOTS, GROUND).ground;
    expect(view.left).toBeGreaterThan(GROUND.view.left);
    expect(view.right).toBeLessThan(10);
    expect(view.left).toBeLessThan(0);
  });
  it("says which shot it doesn't know", () => {
    expect(() => stretchOf("1-9", SHOTS, GROUND)).toThrow(
      'Map 1-9: nobody is staged in a shot "9"',
    );
  });
});

describe("a panel", () => {
  const drawn = (shots: readonly MappedShot[]) =>
    panel(shots, GROUND, 800, 0).svg;
  it("dots a way that nobody sees, over a cut, and only that", () => {
    expect(drawn(SHOTS.slice(0, 2))).not.toContain("stroke-dasharray");
    expect(drawn(SHOTS).match(/stroke-dasharray/g)).toHaveLength(1);
  });
  it("cuts the ground off at its edges, so that it isn't on the shots' lines", () => {
    const ground = /<svg x="-20"[^>]*>(.*?)<\/svg>/s.exec(drawn(SHOTS));
    expect(ground?.[1]).toContain('id="lake"');
  });
});
