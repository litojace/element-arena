import { dot, line } from "../../../../champion-redesign/kit";
import { INK, ROPE } from "./cloth";

/** A coil of line ready to throw, held at (0, 0): four turns, its end whipped. */
export const ropeCoil = () => {
  const strand = (shape: (stroke: string) => string) =>
    shape(`stroke="${INK}" stroke-width="6"`) +
    shape(`stroke="${ROPE.mid}" stroke-width="3.6"`) +
    shape(
      `stroke="${ROPE.deep}" stroke-width="3.6" stroke-linecap="butt" stroke-dasharray="1 3"`,
    );
  const turn = (x: number, y: number, rx: number, ry: number) =>
    strand(
      (stroke) =>
        `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" ${stroke}/>`,
    );
  const end = strand(
    (stroke) =>
      `<path d="M7 4Q16 11 13.6 22Q13 26 15 30" fill="none" ${stroke}/>`,
  );
  return (
    turn(3.6, 14, 9.4, 15.4) +
    turn(-3.4, 14.4, 9.8, 15.6) +
    turn(1, 13.4, 9.2, 14.4) +
    turn(-1.2, 14, 8.6, 15) +
    end +
    line("M14.6 28L15.6 31", INK, 6.4) +
    line("M14.6 28L15.6 31", "#d9322e", 3.6) +
    dot(-8.6, 8, 1, 2.4, ROPE.lit)
  );
};
