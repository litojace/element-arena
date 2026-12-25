// Details ends on a whole row (results/screen/whole-rows.ts): at 667x375 in
// Vietnamese its last row showed as one tone mark over the buttons.
import { describe, expect, it } from "vitest";
import { wholeRowsHeight } from "../../apps/client/src/results/screen/whole-rows";

const rows = (...tops: number[]) =>
  tops.map((top) => ({ top, bottom: top + 20 }));

describe("the end of a list that scrolls", () => {
  it("stops above the row its foot would cut", () => {
    expect(wholeRowsHeight(100, 160, rows(0, 40, 90, 130))).toBe(90);
  });
  it("stops above both, where two side by side are cut", () => {
    expect(wholeRowsHeight(100, 160, rows(0, 95, 85))).toBe(85);
  });
  it("keeps its room when all of it shows, or no row is cut", () => {
    expect(wholeRowsHeight(100, 100, rows(0, 80))).toBe(100);
    expect(wholeRowsHeight(100, 160, rows(0, 40, 80, 120))).toBe(100);
  });
  it("keeps its room where a long row would leave little of it", () => {
    expect(
      wholeRowsHeight(100, 200, [
        { top: 0, bottom: 20 },
        { top: 30, bottom: 200 },
      ]),
    ).toBe(100);
  });
});
