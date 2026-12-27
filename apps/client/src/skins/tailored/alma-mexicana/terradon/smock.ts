import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { hem, stitches } from "../../folds";
import type { Kit } from "../../types";
import { downAt, garment, GOWN } from "../garment";
import { COBALT, tile, YELLOW } from "../props/talavera";
import { BLUE, CREAM, INK, LEATHER, SHADE } from "./cloth";

/**
 * A potter's long smock, a row of painted tiles printed round its hem, and a
 * leather apron at the waist with the brushes in its pocket.
 */
const TILES = [-0.84, -0.6, -0.36, -0.12, 0.12, 0.36, 0.6, 0.84];
const tiles = (on: Drape) =>
  line(on.level(155), COBALT, 1.6) +
  TILES.map((u) => sewn(tile(), on.spot(u, 160), 1.02)).join("") +
  line(on.level(165), COBALT, 2.4);
/** A brush standing in the pocket, its hair up. */
const brush = (hair: string) =>
  line("M0 9V-5", "#7a4a22", 2.6) +
  line("M0 9V-5", "#e0a860", 1.4) +
  flat("M-1.7 -4.6H1.7L1.5 -8Q.6 -11 0 -12.6Q-.6 -11 -1.5 -8Z", hair) +
  line("M-1.7 -5H1.7", "#c9ced9", 1.5);
const REACH = {
  down: [-0.62, 0.62],
  left: [-0.98, 0.06],
} as const;
/** The pocket on it: its middle, and half its width. */
const pocketAt = (dir: "down" | "left") => ({
  middle: (REACH[dir][0] + REACH[dir][1]) / 2 + (dir === "left" ? 0.08 : 0),
  pocket: dir === "left" ? 0.2 : 0.3,
});
const apron = (k: Kit, on: Drape, dir: "down" | "left") => {
  const [from, to] = REACH[dir],
    { middle, pocket } = pocketAt(dir);
  const edge = `${downAt(on, to, 141, 154)}${dir === "down" ? downAt(on, from, 141, 154) : ""}${on.level(154, from, to)}`;
  return (
    line(edge, CREAM.deep, 4.4, 0.6) +
    flat(
      on.band(141, 154, from, to),
      clothFill(k, "apron", LEATHER, [72, 140, 126, 156]),
    ) +
    line(edge, INK, 1.6) +
    stitches(on.level(152.2, from + 0.05, to - 0.05), "#ffdfae", 0.9) +
    flat(
      on.band(144, 151, middle - pocket, middle + pocket),
      clothFill(k, "pocket", LEATHER, [86, 142, 114, 152]),
    ) +
    line(
      `${on.level(144, middle - pocket, middle + pocket)}${on.level(151, middle - pocket, middle + pocket)}${downAt(on, middle - pocket, 144, 151)}${downAt(on, middle + pocket, 144, 151)}`,
      LEATHER.deep,
      1.3,
    )
  );
};
/** The brushes in its pocket, over the belt. */
const brushes = (on: Drape, dir: "down" | "left") => {
  const { middle, pocket } = pocketAt(dir);
  return (
    [
      ["#3f6bd6", -0.62, -7],
      ["#f3b52f", 0, 2],
      ["#3c9a68", 0.6, 9],
    ] as const
  )
    .map(([hair, at, lean]) => {
      const { x, y } = on.spot(middle + pocket * at, 138.4);
      return group(
        brush(hair),
        `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lean})`,
      );
    })
    .join("");
};
const belt = (on: Drape) => {
  const d = on.level(141);
  return (
    line(d, INK, 5) +
    line(d, LEATHER.base, 3.2) +
    line(d, LEATHER.light, 0.9, 0.7)
  );
};
/** The neck's cobalt binding, and the closing with its toggles. */
const front = (on: Drape, dir: "down" | "left") => {
  const u = dir === "left" ? -0.5 : 0;
  return (
    line(downAt(on, u, 112, 138), CREAM.deep, 1.3, 0.8) +
    [126, 131.6]
      .map((v) => {
        const { x, y } = on.spot(u, v);
        return (
          dot(x, y, 2.4, 2.4, INK) +
          dot(x, y - 0.1, 1.7, 1.7, COBALT) +
          dot(x - 0.5, y - 0.6, 0.5, 0.5, "#fff")
        );
      })
      .join("")
  );
};
export const smock = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: CREAM,
    ink: INK,
    shade: SHADE,
    backSeam: true,
    sewnOn: (kit, on) =>
      tiles(on) +
      hem(on.level(122.4), CREAM, BLUE.base, BLUE.light, 1.7) +
      line(on.level(125.6), YELLOW, 1) +
      (dir === "up" ? "" : front(on, dir) + apron(kit, on, dir)) +
      belt(on) +
      (dir === "up" ? "" : brushes(on, dir)) +
      (dir === "up"
        ? line(
            "M100 147Q91 141 88 146Q90 151 100 148Q110 141 112 146Q110 151 100 148L95 158M100 148L106 157",
            LEATHER.deep,
            4,
          ) +
          line(
            "M100 147Q91 141 88 146Q90 151 100 148Q110 141 112 146Q110 151 100 148L95 158M100 148L106 157",
            LEATHER.base,
            2.2,
          )
        : ""),
  });
