import type { BodyView } from "../../../pets/pet-bodies";
import { put, spotOn, type Spot } from "../around";
import { domeOf } from "./dome";

/** A thing standing on the shell: how far round, how far out, how high up. */
export interface Placed {
  /** Degrees round the shell (0 its front, over its head). */
  lon: number;
  /** Its foot under the shell's top (units), and how far out (0-1). */
  down: number;
  out?: number;
  size?: number;
  /** Lies flat on the shell: seen narrower toward the edge. */
  flat?: boolean;
  draw: (i: number) => string;
}
/** Things standing round the shell as a view shows them: far ones, near ones. */
export function roundDome(view: BodyView, things: readonly Placed[]) {
  const { x, half, top } = domeOf(view);
  const all = things
    .map((t, i) => {
      const at: Spot = spotOn(view, {
        x,
        y: top + t.down,
        rx: half * (t.out ?? 0.8),
        ry: 0,
        tip: t.flat ? 2 : 5,
      })(t.lon);
      const size = t.size ?? 1;
      return {
        z: at.z,
        svg: put(t.draw(i), at.x, at.y, {
          sx: t.flat ? size * Math.max(0.3, at.wide) : size,
          sy: size,
        }),
        seen: !t.flat || at.z > 0.2,
      };
    })
    .filter(({ seen }) => seen)
    .sort((a, b) => a.z - b.z);
  const svg = (near: boolean) =>
    all
      .filter(({ z }) => z >= 0 === near)
      .map((t) => t.svg)
      .join("");
  return { far: svg(false), near: svg(true) };
}
