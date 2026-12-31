import type { RedesignView } from "../../../champion-redesign/registry";
import { crossedFront } from "../crossed-front";
import type { Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { bodice } from "../bodice";
import { fading, fold, seam } from "../folds";
import type { Kit, TailorView } from "../types";
import { HIP, sideOf } from "./middle-jacket";

/**
 * A jacket or robe whose front crosses left over right, as Han dress has
 * always closed. A costume that wears one says `ownRight` (crossed-front.ts).
 */
export interface CrossedJacket {
  cloth: Fabric;
  collar: Fabric;
  /** What the open neck shows. */
  neck: string;
  ink: string;
  shade?: readonly [number, number];
  cut?: typeof HIP;
  /** Its foot at the sides, on its drape. */
  foot?: number;
  /** Along the collar band. */
  worked?: (lineAt: (at: number) => string) => string;
  worn?: (k: Kit, on: Drape, dir: RedesignView) => string;
  /** Tied or hung over the whole of it. */
  over?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
export const crossedJacket =
  (made: CrossedJacket) =>
  (k: Kit, { dir, facing }: TailorView) => {
    const {
      cloth,
      collar,
      neck,
      ink,
      shade = [112, 134],
      cut = HIP,
      foot = 157,
      worked,
    } = made;
    const side = sideOf(dir),
      on = cut.on[side];
    const folds = (dir === "left" ? [0.5, 0.05] : [-0.62, 0.6, 0.26])
      .map((u, i) =>
        fold(k, `c${i}`, on.down(u, 130, foot + 7), u < 0 ? -6 : 6, cloth, {
          depth: 0.6,
        }),
      )
      .join("");
    const sewnOn =
      (made.worn?.(k, on, dir) ?? "") +
      fading(
        k,
        "cfar",
        on.down(0.99, 114, foot + 6),
        12,
        cloth.deep,
        0.5,
        true,
      ) +
      (facing === "up"
        ? seam(on.down(0, 110, foot + 6), cloth, 1.1)
        : crossedFront(k, facing, {
            neck,
            shade: ink,
            band: { cloth: collar, on: cloth, worked },
          }));
    return (
      bodice(
        k,
        cut.cut[side],
        clothFill(k, "crossed", cloth, [70, 120, 131, 148]),
        folds,
        { fabric: cloth, ink, shade, sewnOn, seam: side === "front" },
      ) + (made.over?.(k, on, dir) ?? "")
    );
  };
