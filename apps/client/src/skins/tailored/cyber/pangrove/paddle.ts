import { dot, group, line } from "../../../../champion-redesign/kit";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { INK, RUBBER } from "../props/paint";
import { CREAM, GREEN, LIME } from "./cloth";

const PRINT = [
  [0, 2.8, 4.2, 3.4],
  [-5, -1.8, 1.9, 2.3],
  [-1.8, -5, 1.9, 2.4],
  [1.8, -5, 1.9, 2.4],
  [5, -1.8, 1.9, 2.3],
] as const;
/** A paw print that glows softly. */
const print = (k: Kit) =>
  softLight(k, [0, 0, 15], LIME) +
  PRINT.map(([x, y, rx, ry]) => dot(x, y, rx + 1.2, ry + 1.2, INK)).join("") +
  PRINT.map(([x, y, rx, ry]) => dot(x, y, rx, ry, LIME)).join("") +
  dot(-1.2, 1.8, 1.2, 0.9, "#ffffff");
/** The round paddle that lets you past: a paw print, and nothing to read. */
export const paddle = (k: Kit, long: number) =>
  line(`M0 0V${-long + 8}`, INK, 8) +
  line(`M0 0V${-long + 8}`, CREAM.base, 5) +
  line("M0 0V-16", INK, 9) +
  line("M0 -.6V-15.4", RUBBER.base, 6) +
  group(
    dot(0, 0, 15.4, 15.4, INK) +
      dot(0, 0, 13.6, 13.6, CREAM.base) +
      dot(0, 0, 11, 11, GREEN.deep) +
      print(k),
    `translate(0 ${-long})`,
  );
