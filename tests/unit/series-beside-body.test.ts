import { describe, expect, it } from "vitest";
import { hangsDown, stands } from "../../scripts/series/engine/lean";
import { coatOf } from "../../scripts/series/props/beside-body";

describe("a soft leg beside the body it grows from", () => {
  const line = [70, 48, 24, 255],
    coat = [200, 170, 120, 255];

  it("goes on in that body's coat, not darkened by the line some points find", () => {
    expect(coatOf([line, coat, line, coat, line, coat])).toBe(
      "rgb(200,170,120)",
    );
    expect(coatOf([])).toBeUndefined();
  });
  it("is for one who is upright, never for one who tumbles", () => {
    expect([0, 0.3, -0.3].map((turn) => hangsDown(turn))).toEqual(
      Array(3).fill(true),
    );
    expect([1.2, Math.PI, -2].map((turn) => hangsDown(turn))).toEqual(
      Array(3).fill(false),
    );
    expect([0, 0.4].map((turn) => stands(turn))).toEqual([true, false]);
  });
});
