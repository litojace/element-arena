import { describe, expect, it } from "vitest";
import {
  isHidden,
  type Edges,
} from "../../apps/client/src/lobby-dens/behind-panels";

const edges = (left: number, top: number, right: number, bottom: number) =>
  ({ left, top, right, bottom }) satisfies Edges;

describe("a den piece behind a panel", () => {
  const screen = edges(0, 0, 844, 390),
    panel = edges(40, 60, 804, 390);

  it("is hidden when the panel covers all of it", () => {
    expect(isHidden(edges(100, 100, 200, 200), screen, [panel])).toBe(true);
  });
  it("shows when any of it looks out past the panel", () => {
    expect(isHidden(edges(100, 52, 200, 200), screen, [panel])).toBe(false);
    expect(isHidden(edges(100, 100, 200, 200), screen, [])).toBe(false);
  });
  it("counts only what the screen shows of it", () => {
    expect(isHidden(edges(100, 100, 200, 500), screen, [panel])).toBe(true);
    expect(isHidden(edges(900, 100, 990, 200), screen, [])).toBe(true);
  });
  it("is not taken for hidden behind two panels that each cover a part", () => {
    const halves = [edges(0, 0, 400, 390), edges(400, 0, 844, 390)];
    expect(isHidden(edges(350, 100, 450, 200), screen, halves)).toBe(false);
  });
});
