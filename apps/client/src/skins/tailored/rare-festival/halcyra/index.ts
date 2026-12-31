import { dot, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { seam, stitches } from "../../folds";
import { openFront } from "../../neon-campus/props/open-front";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { archersCap } from "./archers-cap";
import { INK, LEATHER, LINEN, THONG } from "./cloth";

/** Half the opening down its front, and the eyelets it is laced through. */
const OPEN = [
    [104, 0.3],
    [128, 0.18],
    [150, 0.12],
  ] as const,
  EYELETS = [118, 126, 134, 142];
const lacing = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir);
  const eye = (way: 1 | -1, i: number) => {
    const { x, y } = on.spot(
      c + way * (0.32 - i * 0.03) * (dir === "left" && way < 0 ? 0.7 : 1),
      EYELETS[i],
    );
    return [+x.toFixed(1), +y.toFixed(1)] as const;
  };
  const crossed = EYELETS.slice(1)
    .map(
      (_, i) =>
        `M${eye(-1, i).join(" ")}L${eye(1, i + 1).join(" ")}M${eye(1, i).join(" ")}L${eye(-1, i + 1).join(" ")}`,
    )
    .join("");
  return (
    line(crossed, INK, 3.4) +
    line(crossed, THONG, 1.7) +
    EYELETS.flatMap((_, i) =>
      ([-1, 1] as const).map((way) => dot(...eye(way, i), 1.7, 1.7, INK)),
    ).join("")
  );
};
const jerkin = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: LEATHER,
    ink: INK,
    sewnOn: (kit, on) =>
      (dir === "up"
        ? seam(on.down(0, 112, 164), LEATHER, 1.8)
        : openFront(kit, on, dir, {
            cloth: LEATHER,
            inside: LINEN,
            gap: OPEN,
          }) + lacing(on, dir)) +
      stitches(on.level(154.6), THONG, 1.1) +
      line(on.level(146), INK, 7) +
      line(on.level(146), LEATHER.deep, 4.8) +
      line(on.level(144.8), LEATHER.light, 1, 0.7),
  });

/**
 * Halcyra "Fletcher": a laced leather jerkin and an archer's cap with one red
 * feather. Its lens and its wings stay its own.
 */
export const HALCYRA: TailoredCostume = {
  // Its wings hang apart over a garment, so the jerkin shows between them.
  takesOff: ["scarf"],
  dress: ({ dir }) => ({
    body: { over: (k) => jerkin(k, dir) },
    head: { over: (k) => archersCap(k, dir) },
  }),
};
