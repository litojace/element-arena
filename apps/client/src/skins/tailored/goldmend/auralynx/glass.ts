import { mixHex } from "../../../../champion-markings";
import { flat, type Pt } from "../../../../champion-redesign/kit";
import { goldLine } from "../../vestment/porcelain";
import { INK, WARE } from "./ware";

/** A prism's colors, in the order light comes out of one. */
export const SPECTRUM = [
  "#ff7f9f",
  "#ffb25e",
  "#ffe06a",
  "#7fdc9d",
  "#62c9f2",
  "#a58bf2",
] as const;
/** The color at any place along it, round and round. */
export const hue = (i: number) =>
  SPECTRUM[((i % SPECTRUM.length) + SPECTRUM.length) % SPECTRUM.length]!;

const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
/** One pane, a lozenge cut in four facets, the light on its upper left. */
export const lozenge = ([x, y]: Pt, w: number, h: number, color: string) => {
  const top: Pt = [x, y - h],
    right: Pt = [x + w, y],
    foot: Pt = [x, y + h],
    left: Pt = [x - w, y],
    mid: Pt = [x, y];
  const facet = (a: Pt, b: Pt, fill: string) =>
    flat(`M${p(a)}L${p(b)}L${p(mid)}Z`, fill);
  return (
    flat(`M${p(top)}L${p(right)}L${p(foot)}L${p(left)}Z`, color) +
    facet(top, left, mixHex(color, "#ffffff", 0.62)) +
    facet(top, right, mixHex(color, "#ffffff", 0.24)) +
    facet(right, foot, mixHex(color, INK, 0.26))
  );
};
/**
 * A field of panes leaded in gold: colored ones and white ware in turn, the
 * colors running across it as light through a prism does.
 */
export const leaded = (
  [x0, y0]: Pt,
  columns: number,
  rows: number,
  w: number,
  h: number,
) => {
  const panes: string[] = [],
    leads: string[] = [];
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < columns; col++) {
      const at: Pt = [x0 + col * w * 2 + (row % 2 ? w : 0), y0 + row * h];
      panes.push(lozenge(at, w, h, row % 2 ? hue(col) : WARE.white));
      if (row % 2)
        leads.push(
          `M${p([at[0], at[1] - h])}L${p([at[0] + w, at[1]])}L${p([at[0], at[1] + h])}L${p([at[0] - w, at[1]])}Z`,
        );
    }
  return panes.join("") + goldLine(leads.join(""), 1.3);
};
/** What a window throws on cloth: soft lozenges of color. */
export const thrownLight = (
  at: readonly (readonly [...Pt, number])[],
  size: number,
) =>
  at
    .map(([x, y, i]) =>
      flat(
        `M${x} ${y - size * 1.5}L${x + size} ${y}L${x} ${y + size * 1.5}L${x - size} ${y}Z`,
        hue(i),
        0.62,
      ),
    )
    .join("");
