import { line, smooth } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { CHECK, THREAD } from "./cloth";

/** A window check woven in the tweed, one colored thread beside each line. */
export const windowCheck = (
  on: Drape,
  rows: readonly number[],
  from: number,
  to: number,
) => {
  const upright = [-0.84, -0.5, -0.17, 0.17, 0.5, 0.84];
  const down = (by: number) =>
    upright.map((u) => smooth(on.down(u + by, from, to), false)).join("");
  return (
    line(down(0) + rows.map((v) => on.level(v)).join(""), CHECK, 1.5, 0.6) +
    line(
      down(0.06) + rows.map((v) => on.level(v + 1.8)).join(""),
      THREAD,
      0.9,
      0.6,
    )
  );
};
