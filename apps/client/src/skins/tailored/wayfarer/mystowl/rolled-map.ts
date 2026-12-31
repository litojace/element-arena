import { flat, group, line, path } from "../../../../champion-redesign/kit";
import { RUST } from "../kit/cloth";

const PAPER = { light: "#fffaf0", base: "#f3e3bd", deep: "#b89458" };
/** A map rolled up and tied, laid across the satchel under its strap. */
export const rolledMap = group(
  path(
    "M-15 -4.4H15Q17.4 0 15 4.4H-15Q-17.4 0 -15 -4.4Z",
    PAPER.base,
    ' stroke-width="1.8" stroke-linejoin="round"',
  ) +
    flat("M-15 1.4H15.6L15 3.6H-15Z", PAPER.deep, 0.5) +
    line("M-13 -2.4H12", PAPER.light, 1.4) +
    line("M-14.6 -1.8Q-12.4 0 -14.6 2", PAPER.deep, 1.3) +
    line("M-9 -4.2Q-7.4 0 -9 4.2M9 -4.2Q10.6 0 9 4.2", RUST.base, 2.4),
  "translate(0 -5.6) rotate(-3)",
);
