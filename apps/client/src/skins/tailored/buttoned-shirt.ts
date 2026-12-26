import { dot, line, type Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import { bodice } from "./bodice";
import type { Drape } from "./drape";
import { clothFill, type Fabric } from "./fabric";
import type { GownFold } from "./five-panel-gown";
import { fading, fold, headShade, hem, seam } from "./folds";
import type { Kit } from "./types";

/**
 * A country shirt from its cut, as the North's áo cánh and the South's áo bà
 * ba are both made: round neck, no collar, buttoned down the middle, open a
 * little way up both hips, so that the back's hem shows past the front's.
 */
export type ShirtView = "front" | "side";
export interface ButtonedShirt {
  cloth: Fabric;
  ink: string;
  /** How far down the head shades it. */
  shade: readonly [number, number];
  cut: Record<ShirtView, string>;
  /** The back's hem past the front's, seen through the slits. */
  behind: Record<ShirtView, string>;
  on: Record<ShirtView, Drape>;
  folds: Record<ShirtView, readonly GownFold[]>;
  /** How far down its hem is stitched. */
  hem: number;
  /** The face of its buttons, and how far down each is. */
  button: string;
  buttonsAt: readonly number[];
  /** Sewn on in front, over the closing. */
  worn: (k: Kit, on: Drape, view: ShirtView) => string;
}
/** Where the closing runs: down the middle, which profile turns away. */
const MIDDLE: Record<ShirtView, number> = { front: 0, side: -0.52 };

const button = ([x, y]: Pt, face: string, { deep }: Fabric) =>
  dot(x + 0.6, y + 0.9, 2.3, 2.3, deep, 0.7) +
  dot(x, y, 2.2, 2.2, deep) +
  dot(x - 0.1, y - 0.1, 1.7, 1.7, face) +
  dot(x - 0.5, y - 0.6, 0.6, 0.6, "#ffffff");
const closing = (
  { cloth, button: face, buttonsAt, hem: end }: ButtonedShirt,
  on: Drape,
  view: ShirtView,
) => {
  const u = MIDDLE[view];
  return (
    seam(on.down(u, 112, end + 1), cloth, 1.4) +
    buttonsAt
      .map((v) => {
        const { x, y } = on.spot(u + 0.03, v);
        return button([x, y], face, cloth);
      })
      .join("")
  );
};

export const buttonedShirt =
  (shirt: ButtonedShirt) => (k: Kit, dir: RedesignView) => {
    const { cloth, ink, shade } = shirt,
      view: ShirtView = dir === "left" ? "side" : "front",
      cut = shirt.cut[view],
      on = shirt.on[view];
    const behind = k.form(
      shirt.behind[view],
      clothFill(k, "behind", cloth, [66, 160, 136, 168]),
      line(on.level(shirt.hem + 1), cloth.deep, 7, 0.6),
    );
    const fill = clothFill(k, "shirt", cloth, [72, 122, 131, 146]),
      folds =
        shirt.folds[view]
          .map(({ run, width, depth }, i) =>
            fold(k, `f${i}`, run, width, cloth, { depth }),
          )
          .join("") +
        fading(
          k,
          "far",
          on.down(0.99, 114, shirt.hem + 5),
          12,
          cloth.deep,
          0.55,
          true,
        ),
      sewnOn =
        hem(on.level(shirt.hem), cloth, cloth.base, cloth.light, 1.8) +
        (dir === "up"
          ? seam(on.along(125, -0.96, 0.96), cloth, 1.2)
          : closing(shirt, on, view) + shirt.worn(k, on, view));
    return (
      behind +
      (view === "side"
        ? k.form(cut, fill, folds + sewnOn + headShade(k, cloth, shade))
        : bodice(k, cut, fill, folds, { fabric: cloth, ink, sewnOn, shade }))
    );
  };
