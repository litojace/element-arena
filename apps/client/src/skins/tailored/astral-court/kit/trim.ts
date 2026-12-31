import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { hem } from "../../folds";
import { EDGE, VELVET } from "./cloth";

/** The bound edge of a garment, drawn inside its cut: it has a thickness. */
export const bound = (d: string, width = 2.4) =>
  hem(d, VELVET, EDGE.base, EDGE.light, width);
/** A narrow cord of the same laid on the velvet, away from an edge. */
export const corded = (points: readonly Pt[], width = 1.9) => {
  const d = smooth(points, false);
  return (
    line(d, VELVET.deep, width + 1.8, 0.7) +
    line(d, EDGE.base, width) +
    line(d, EDGE.light, width * 0.4, 0.8)
  );
};
