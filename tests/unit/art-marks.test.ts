import { describe, expect, it } from "vitest";
import {
  drawBesideMark,
  findMarks,
  mark,
  markGroup,
  restyleMarks,
} from "../../apps/client/src/art/marks";
import { crestEdge } from "../../apps/client/src/skins/goldmend-restyle";

/**
 * Marks name shapes in a champion's drawing that a skin restyles in place
 * (apps/client/src/art/marks.ts). They change nothing about how the shape
 * looks, and what a skin adds lands in the marked shape's own coordinates.
 */
describe("art marks", () => {
  const lobe = mark('<path d="M0 0L10 0L10 10Z" fill="#fff"/>', "lobe");
  const spot = mark(
    '<ellipse cx="5" cy="6" rx="2" ry="3" fill="#000"/>',
    "spot",
  );

  it("adds only a data attribute to the shape", () => {
    expect(lobe).toBe(
      '<path data-mark="lobe" d="M0 0L10 0L10 10Z" fill="#fff"/>',
    );
    expect(mark('<circle r="1"/>', "star", [3, 4.123])).toBe(
      '<circle data-mark="star" data-at="3 4.12" r="1"/>',
    );
  });

  it("finds marked shapes with their outline, ellipse and numbers", () => {
    const layer = `<g transform="matrix(1 0 0 1 5 5)">${lobe}${spot}${markGroup("<circle/>", "bloom", [1, 2, 3])}</g>`;
    expect(findMarks(layer, "lobe")[0].d).toBe("M0 0L10 0L10 10Z");
    expect(findMarks(layer, "spot")[0].ellipse).toEqual({
      cx: 5,
      cy: 6,
      rx: 2,
      ry: 3,
    });
    expect(findMarks(layer, "bloom")[0].at).toEqual([1, 2, 3]);
  });

  // A skin's pattern is laid over a part as a mask holding a copy of the
  // part: its marks are not the part's, and are left alone.
  it("ignores the copy of a part inside a pattern's mask", () => {
    const layer = `${lobe}<mask id="m">${lobe}</mask>`;
    expect(findMarks(layer, "lobe")).toHaveLength(1);
    expect(restyleMarks(layer, "lobe", (m) => m.svg + "<i/>")).toBe(
      `${lobe}<i/><mask id="m">${lobe}</mask>`,
    );
  });

  // The first draft drew Pangrove's olive sprig, from behind, on the wrong
  // side of its back: its tail is drawn there inside a mirrored group, and
  // the sprig went at the end of the layer, outside the mirror.
  it("draws beside a mark inside the group that holds it", () => {
    const tip = mark('<path d="M150 90Z"/>', "scale", [150, 90]);
    const mantle = mark('<path d="M100 140Z"/>', "scale", [100, 140]);
    const layer = `<g transform="matrix(.86 0 0 .86 14 24)"><g class="part"><g transform="matrix(-1 0 0 1 200 0)">${tip}<g><path d="M1 1"/></g><path d="M2 2"/></g>${mantle}</g></g>`;
    const out = drawBesideMark(
      layer,
      "scale",
      "<SPRIG/>",
      (m) => m.at?.[0] === 150,
    );
    expect(out).toBe(
      layer.replace('<path d="M2 2"/></g>', '<path d="M2 2"/><SPRIG/></g>'),
    );
    // By default, beside the last one.
    expect(drawBesideMark(layer, "scale", "<X/>")).toBe(
      layer.replace(`${mantle}</g>`, `${mantle}<X/></g>`),
    );
    expect(drawBesideMark(layer, "bloom", "<X/>")).toBe(layer);
  });
});

describe("crestEdge", () => {
  it("leaves out a crest's base, closed by Z or by a segment back to the start", () => {
    expect(crestEdge("M70 62Q60 46 70 34L126 60Z")).toBe(
      "M70 62Q60 46 70 34L126 60",
    );
    expect(crestEdge("M66 66Q58 44 70 32Q122 50 134 64Q100 54 66 66Z")).toBe(
      "M66 66Q58 44 70 32Q122 50 134 64",
    );
  });
});
