import { dot, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import type { Kit, TailoredLayers } from "../../types";
import { CHROME, enamel, INK, painted } from "../props/paint";

const TREAD = painted("#4a5470");
/** A foot's crawler track head on: one link over the other. */
const headOn = (k: Kit, x: number) =>
  plate(
    k,
    "tread",
    `M${x - 13} 151Q${x} 148 ${x + 13} 151Q${x + 16} 155 ${x + 16} 168Q${x + 16} 176 ${x + 13} 177.6Q${x} 179.6 ${x - 13} 177.6Q${x - 16} 176 ${x - 16} 168Q${x - 16} 155 ${x - 13} 151Z`,
    TREAD,
    {
      span: [x - 14, 157, x + 14, 177],
      rim: 0,
      inner: [155.4, 161.4, 167.4, 173.4]
        .map(
          (y) =>
            line(`M${x - 11} ${y}Q${x} ${y + 1.6} ${x + 11} ${y}`, INK, 5) +
            line(
              `M${x - 11} ${y}Q${x} ${y + 1.6} ${x + 11} ${y}`,
              enamel(TREAD).light,
              2.6,
            ),
        )
        .join(""),
    },
  );
/** And from the side: the belt round its two wheels. */
const sideOn = (k: Kit, x: number) => {
  const belt = `M${x - 9} 159H${x + 9}A9 9 0 0 1 ${x + 9} 177H${x - 9}A9 9 0 0 1 ${x - 9} 159Z`;
  return (
    plate(k, "tread", belt, TREAD, {
      span: [x - 14, 159, x + 14, 177],
      rim: 0,
      inner: `<path d="${belt}" fill="none" stroke="${INK}" stroke-width="7" stroke-dasharray="1.8 4.4" stroke-linecap="butt"/>`,
    }) +
    [x - 7.4, x + 7.4]
      .map(
        (cx) =>
          dot(cx, 168, 5.4, 5.4, INK) +
          dot(cx, 168, 3.9, 3.9, CHROME.base) +
          dot(cx, 168, 1.4, 1.4, INK),
      )
      .join("")
  );
};
export const treads = (dir: RedesignView): TailoredLayers => {
  const [left, right] = dir === "left" ? [86, 113] : [76.6, 123.4],
    tread = dir === "left" ? sideOn : headOn;
  return {
    legL: { keep: "", over: (k) => tread(k, left) },
    legR: { keep: "", over: (k) => tread(k, right) },
  };
};
