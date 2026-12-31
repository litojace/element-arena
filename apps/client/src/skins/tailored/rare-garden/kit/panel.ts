import { smooth, type Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";

/**
 * A panel of cloth laid on a body's drape: an apron, a bib. Its sides run
 * through a few places, how far round and how far down.
 */
export interface PanelCut {
  /** The middle of it, round the body. */
  at: number;
  /** Half as wide as it is at each height, from the top down. */
  half: readonly (readonly [v: number, half: number])[];
  /** How much of its far half shows in profile. */
  far?: number;
}
export const panel = (on: Drape, { at, half, far = 1 }: PanelCut) => {
  const bound = (u: number) => Math.max(-0.99, Math.min(0.99, u));
  const side = (way: 1 | -1): Pt[] =>
    half.map(([v, h]): Pt => {
      const { x, y } = on.spot(bound(at + way * h * (way < 0 ? far : 1)), v);
      return [x, y];
    });
  const level = (v: number, h: number) =>
    on.along(v, bound(at - h * far), bound(at + h));
  const [top, foot] = [half[0], half[half.length - 1]];
  const onward = (points: readonly Pt[]) =>
    smooth(points, false).replace("M", "L");
  return {
    shape: `${smooth(side(-1), false)}${onward(level(...foot))}${onward(side(1).reverse())}${onward(level(...top).reverse())}Z`,
    level: (v: number, h: number) => smooth(level(v, h), false),
    left: side(-1),
    right: side(1),
  };
};
