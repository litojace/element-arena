import { flat, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { crossedFront } from "../crossed-front";
import type { Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fading, fold, headShade, seam } from "../folds";
import type { Kit, TailorView } from "../types";
import { sideOf, type Side } from "./haori";
import { obi, type Obi } from "./obi";

/**
 * A kimono in one length from the neck to the hem, crossed left over right and
 * wound with an obi: a furisode, a summer yukata, a bathing robe.
 */
export interface Kimono {
  cloth: Fabric;
  cut: Record<Side, string>;
  on: Record<Side, Drape>;
  /** Where the obi ends and the skirt begins, and where the skirt ends. */
  waist: number;
  foot: number;
  lining: string;
  /** What the open neck shows. */
  neck: string;
  ink: string;
  shade: readonly [number, number];
  /** The collar band: its cloth and what is worked on it. */
  collar: {
    cloth: Fabric;
    worked?: (lineAt: (at: number) => string) => string;
  };
  obi: Obi;
  /** Dyed on the cloth, under its folds. */
  dyed?: (k: Kit, on: Drape, dir: RedesignView) => string;
  /** Along the hem. */
  edged?: (on: Drape) => string;
}
/**
 * Where the over front ends, at the wearer's right: it opens on its lining.
 * `past` is the way from its edge to the wearer's right.
 */
const OVERLAP = {
  down: { top: -0.3, foot: -0.42, past: -1 },
  left: { top: -0.62, foot: -0.74, past: -1 },
  right: { top: -0.3, foot: -0.18, past: 1 },
} as const;
const overlap = (
  k: Kit,
  on: Drape,
  facing: keyof typeof OVERLAP,
  { cloth, lining, waist, foot: end }: Kimono,
) => {
  const { top, foot, past } = OVERLAP[facing];
  const run = [0, 0.34, 0.67, 1].map((t): Pt => {
    const { x, y } = on.spot(
      top + (foot - top) * t * t,
      waist + (end - waist) * t,
    );
    return [x, y];
  });
  const [x, y] = run[3];
  return (
    fading(k, "under", run, 9 * past, cloth.deep, 0.7) +
    flat(
      `M${run[2].map((v) => v.toFixed(1)).join(" ")}L${(x + 6.4 * past).toFixed(1)} ${(y + 1).toFixed(1)}H${(x - past).toFixed(1)}Z`,
      lining,
    ) +
    seam(run, cloth, 1.4)
  );
};
/** Where the skirt folds: how far round, and how wide. */
const FOLDS = {
  down: [
    [0.62, 6],
    [0.2, 5],
  ],
  left: [
    [0.62, 6],
    [0.2, 5],
  ],
  up: [
    [0.62, 6],
    [-0.6, -6],
  ],
} as const;
export const kimono =
  (made: Kimono) =>
  ({ dir, facing }: TailorView) =>
  (k: Kit) => {
    const { cloth, cut, waist, foot, collar, ink, shade } = made,
      side = sideOf(dir),
      on = made.on[side];
    return (
      k.form(
        cut[side],
        clothFill(k, "robe", cloth, [70, 118, 130, 150]),
        (made.dyed?.(k, on, dir) ?? "") +
          FOLDS[dir]
            .map(([u, wide], i) =>
              fold(k, `r${i}`, on.down(u, waist + 2, foot + 2), wide, cloth, {
                depth: 0.55,
              }),
            )
            .join("") +
          (facing === "up"
            ? seam(on.down(0, 110, foot + 2), cloth, 1.1)
            : overlap(k, on, facing, made) +
              crossedFront(k, facing, {
                neck: made.neck,
                shade: ink,
                band: { on: cloth, ...collar },
              })) +
          (made.edged?.(on) ?? "") +
          fading(
            k,
            "robefar",
            on.down(1, 110, foot + 4),
            13,
            cloth.deep,
            0.6,
            true,
          ) +
          headShade(k, cloth, shade),
      ) + obi(k, on, dir, made.obi)
    );
  };
