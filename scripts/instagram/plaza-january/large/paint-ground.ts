/**
 * Runs in the page (paint.spec.ts): the game's whole ground painted by its
 * own painter, of which only `v` lands on the canvas, at `v.scale`.
 */
import { paintBg } from "../../../../apps/client/src/plaza/plaza-ground-paint";
import { GM } from "../../../../apps/client/src/plaza/plaza-scene-layout";
import type { REGION } from "./region";

export async function paintGround(v: typeof REGION) {
  const c = document.createElement("canvas");
  c.width = (v.x1 - v.x0) * v.scale;
  c.height = (v.y1 - v.y0) * v.scale;
  const g = c.getContext("2d", { willReadFrequently: true })!,
    set = g.setTransform.bind(g) as (...n: number[]) => void,
    k = v.scale;
  g.setTransform = ((...[a, b, d, e, x, y]: number[]) =>
    set(
      a * k,
      b * k,
      d * k,
      e * k,
      (x - v.x0 - GM) * k,
      (y - v.y0 - GM) * k,
    )) as typeof g.setTransform;
  const w = globalThis as { __paintView?: typeof REGION };
  w.__paintView = v;
  paintBg(c);
  w.__paintView = undefined;
  return c.toDataURL("image/png").split(",")[1];
}
