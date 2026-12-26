import { smooth, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { drape, type Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fading, fold } from "../folds";
import type { Kit } from "../types";
import { sideOf, type Side } from "./garment";

/** A full skirt from the waist to the ankles, gathered at the waist. */
export interface Skirt {
  cloth: Fabric;
  /** Its name among the body's gradients, where a costume has two tiers. */
  name?: string;
  /** Its waist and its hem, and how far the hem stands out on each side. */
  waist?: number;
  hem?: number;
  flare?: number;
  sewnOn?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
const WAIST: Record<Side, readonly [number, number]> = {
  front: [69.6, 130.4],
  side: [72, 131],
};
export const skirtDrape = (
  dir: RedesignView,
  { waist = 141, hem = 165, flare = 9 }: Omit<Skirt, "cloth">,
) => {
  const [a, b] = WAIST[sideOf(dir)],
    mid = (waist + hem) / 2;
  return drape([
    [waist, a, b, 5],
    // It falls in a curve, not like a cone of card.
    [mid, a - flare * 0.62, b + flare * 0.62, 5.6],
    [hem, a - flare, b + flare, 5.4],
  ]);
};
export const skirt = (k: Kit, dir: RedesignView, made: Skirt) => {
  const { cloth, name = "", waist = 141, hem = 165, sewnOn } = made,
    on = skirtDrape(dir, made);
  const side = (u: number): Pt[] => on.down(u, waist, hem);
  // The hem dips where each fold comes down.
  const count = 17;
  const foot = Array.from({ length: count }, (_, i): Pt => {
    const { x, y } = on.spot(-1 + (2 * i) / (count - 1), hem);
    return [x, y + (i % 2 ? 1.3 : -0.3)];
  });
  const shape = `${smooth(on.along(waist), false)}${smooth(side(1), false).replace("M", "L")}${smooth([...foot].reverse(), false).replace("M", "L")}${smooth(side(-1).reverse(), false).replace("M", "L")}Z`;
  const [a, b] = WAIST[sideOf(dir)];
  return k.form(
    shape,
    clothFill(k, `${name}skirt`, cloth, [a, waist, b, hem]),
    (sewnOn?.(k, on, dir) ?? "") +
      [-0.72, -0.4, -0.1, 0.22, 0.5, 0.78]
        .map((u, i) =>
          fold(k, `${name}s${i}`, on.down(u, waist + 2, hem + 3), 5.4, cloth, {
            depth: 0.5,
            crease: 0.9,
          }),
        )
        .join("") +
      fading(
        k,
        `${name}sfar`,
        on.down(0.99, waist, hem + 4),
        12,
        cloth.deep,
        0.5,
        true,
      ),
  );
};
