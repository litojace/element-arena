import {
  dot,
  flat,
  group,
  line,
  oval,
} from "../../../../champion-redesign/kit";
import { opening, plate, blackSteel, type Steel } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** The Iron Juggernaut's boiler plate, the green of its fire, its brass. */
export const IRON = blackSteel("#c8ff3a", "#f8ffd6");
export const INK = "#0a0b06";
export const BRASS: Steel = {
  ...IRON,
  deep: "#2c2410",
  base: "#83713a",
  light: "#d2c07c",
  edge: "#fff3c4",
};
export const OVERALLS = fabric("cotton", "#343a2c", {
  light: "#7b8468",
  deep: "#10130b",
});
/** How far out each corner of a coal is, going round it. */
const LUMP = [1, 0.8, 1.06, 0.86, 1, 0.78, 0.98];
const lump = ([x, y, r]: Coal, turn: number) => {
  const at = (i: number) => {
    const a = turn + (i * 2 * Math.PI) / LUMP.length,
      out = r * LUMP[i]!;
    return `${(x + Math.cos(a) * out).toFixed(1)} ${(y + Math.sin(a) * out * 0.9).toFixed(1)}`;
  };
  const corners = LUMP.map((_, i) => at(i));
  return {
    edge: `M${corners.join("L")}Z`,
    // Two faces that meet: the edge between them has caught fire.
    crack: `M${at(1)}L${x} ${y}L${at(4)}`,
  };
};
/** One coal: where it lies, and half its width. */
export type Coal = readonly [x: number, y: number, r: number];
/** A heap of coals, black lumps with the fire between them and in their cracks. */
export const coals = (heap: readonly Coal[]) => {
  const lumps = heap.map((coal, i) => lump(coal, i * 1.3));
  const edges = lumps.map(({ edge }) => edge).join("");
  return (
    line(edges, IRON.rune, 5.6) +
    line(edges, IRON.hot, 2) +
    flat(edges, "#1b1f10") +
    line(lumps.map(({ crack }) => crack).join(""), IRON.rune, 1.3, 0.9)
  );
};
/** The mouth of a pipe with the fire's light in it, lying round (0, 0). */
export const mouth = (k: Kit, name: string, rx: number, ry: number) =>
  oval(
    0,
    0,
    rx + 1.6,
    ry + 1.2,
    BRASS.base,
    ` stroke="${INK}" stroke-width="2"`,
  ) +
  oval(0, 0, rx, ry, "#0c0f05") +
  flat(
    `M${-rx} 0Q0 ${ry * 2.1} ${rx} 0Q0 ${ry * 0.5} ${-rx} 0Z`,
    k.linear(
      name,
      [-rx, 0, rx, 0],
      [
        [0, IRON.rune],
        [0.5, IRON.hot],
        [1, IRON.rune],
      ],
    ),
  );
/** A pressure gauge round (0, 0): the needle is past where it should be. */
export const gauge = (k: Kit, name: string, r: number) => {
  const ring = (out: number) =>
    `M0 ${-out}A${out} ${out} 0 1 1 0 ${out}A${out} ${out} 0 1 1 0 ${-out}Z`;
  const ticks = [-120, -80, -40, 0, 40, 80, 120]
    .map((turn) =>
      group(line(`M0 ${-r * 0.86}V${-r * 0.62}`, INK, 1.5), `rotate(${turn})`),
    )
    .join("");
  return (
    plate(k, name, ring(r * 1.32), BRASS, {
      span: [-r, -r, r, r],
      rim: 1.4,
    }) +
    opening(k, `${name}d`, IRON, ring(r), [0, 0, r * 1.5]) +
    ticks +
    line(`M${-r * 0.2} ${r * 0.24}L${r * 0.5} ${-r * 0.56}`, INK, 2.4) +
    dot(0, 0, r * 0.2, r * 0.2, INK)
  );
};
