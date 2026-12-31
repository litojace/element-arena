import { mixHex } from "../../champion-markings";
import { line } from "../kit";
import type { Kit } from "./soft";

/** Moss in soft clumps, lit along `lit`, between the heights `span`. */
export const moss = (
  k: Kit,
  name: string,
  [color, deep]: readonly [string, string],
  d: string,
  lit: string,
  [top, bottom]: readonly [number, number],
  grown = "",
) =>
  k.form(
    d,
    k.linear(
      name,
      [0, top, 0, bottom],
      [
        [0, mixHex(color, "#fdf8c0", 0.4)],
        [0.45, color],
        [1, deep],
      ],
    ),
    line(lit, "#f4ffd0", 2.6, 0.7) + grown,
  );
