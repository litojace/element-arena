import {
  edged,
  flat,
  group,
  inTheAir,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { drape, type Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fold } from "../folds";
import type { Kit } from "../types";
import { cutWhole } from "./cut-whole";
import type { FlapOverTail } from "./index";

/**
 * A piece that hangs from a belt, a pack or a bow over the root of a tail, for
 * a costume whose own hem ends too high or is no hem at all (a one-piece suit,
 * a robot's shell). It stays with the body; the tail comes out from under it.
 */
/** How its foot is cut. */
type Foot = "square" | "round" | "point";
export interface Flap {
  /** From where to where down the back it hangs, at its sides. */
  top: number;
  foot: number;
  /** Half its width at the top and at the foot. */
  wide: readonly [top: number, foot: number];
  cut?: Foot;
  /** The middle of it, if it hangs to one side. */
  middle?: number;
  /** Where the tail slips out from under the clothes, if not at its corner. */
  out?: Pt;
  /** Its cloth, with soft folds; or its own `fill`, for what is hard. */
  cloth?: Fabric;
  fill?: (k: Kit) => string;
  /** On it, inside its edge: `edge` is its whole outline. */
  worn?: (k: Kit, on: Drape, edge: string) => string;
  /**
   * The belt it hangs from, as the body wears it, and between which heights:
   * it goes over the flap's top, and the tail lies over its far end.
   */
  belt?: { art: (k: Kit) => string; at: readonly [top: number, foot: number] };
  /** What its top is tucked under, as the body wears it: a belt, a vest, a pack. */
  tuckedUnder?: (k: Kit) => string;
  /** What else holds it, drawn over its top: a bow, two tabs. */
  hungBy?: (k: Kit, on: Drape) => string;
}
/** How much lower the middle of each foot is than its corners. */
const DROP: Record<Foot, number> = { square: 2.6, round: 3, point: 7.4 };
/** How far over its top what it is tucked under is drawn again: no higher, or
 *  a vest or a pack would lie over the head. */
const TUCKED = 6;
const at = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Its outline, down its left side, along its foot and up its right. */
const outlineOf = (
  on: Drape,
  { top, foot, wide: [, foots], cut = "square", middle = 100 }: Flap,
) => {
  const head = smooth(on.along(top), false),
    side = (u: number, down: number) => on.spot(u, down);
  if (cut === "square") return on.band(top, foot);
  if (cut === "point") {
    const [r, l] = [side(1, foot), side(-1, foot)];
    return `${head}L${at([r.x, r.y])}L${at([middle, foot + DROP.point])}L${at([l.x, l.y])}Z`;
  }
  const bend = foot - Math.min(9, (foot - top) * 0.55),
    [r, l] = [side(1, bend), side(-1, bend)],
    low = foot + DROP.round;
  return `${head}L${at([r.x, r.y])}Q${at([r.x, low - 1.4])} ${at([middle + foots * 0.4, low])}Q${at([middle, low + 0.8])} ${at([middle - foots * 0.4, low])}Q${at([l.x, low - 1.4])} ${at([l.x, l.y])}Z`;
};
/** For `out`: a tail whose own line goes in under the flap, so none is cut. */
export const WHOLE: Pt = [100, 130];
/**
 * The part of a tail that stays: all but what is under the clothes, above a
 * line that falls through `out` and goes on under the flap, so that none of it
 * shows over the flap as it swings.
 */
const UNDER = 10,
  /** Farther out than this the tail is whole, up to its tip. */
  OUT = 14;
const outOf = ([x, y]: Pt) =>
  `M500 -300H${200 - x + OUT}V${y - OUT}L${200 - x - UNDER} ${y + UNDER}H-300V500H500Z`;
/** Between the arms, where the tail's side comes over the belt. */
const belted = (
  k: Kit,
  { art, at: [head, low] }: NonNullable<Flap["belt"]>,
) => {
  const end = `M81.4 ${head}Q83.6 ${(head + low) / 2} 82.4 ${low}`;
  return cutWhole(k, art(k), `${end}V200H120V60H81.4Z`) + edged(end);
};

export const flapOverTail = (flap: Flap): FlapOverTail => {
  const { top, foot, wide, middle = 100, cloth } = flap,
    on = drape([
      [top, middle - wide[0], middle + wide[0], 2.6],
      [foot, middle - wide[1], middle + wide[1], DROP.square],
    ]),
    edge = outlineOf(on, flap);
  return {
    clear: outOf(
      flap.out ?? (flap.belt ? [82, 148.4] : [middle - wide[0], top]),
    ),
    flap: (k) => {
      const fill = cloth
        ? clothFill(k, "flap", cloth, [
            middle - wide[1],
            top,
            middle + wide[1],
            foot - 4,
          ])
        : flap.fill?.(k);
      if (!fill)
        throw new Error("flapOverTail: a flap needs a cloth or a fill");
      const folds = cloth
        ? ([-0.42, 0.36] as const)
            .map((u, i) =>
              fold(
                k,
                `flap${i}`,
                on.down(u, top, foot + 6, 3),
                i ? -4.6 : 5,
                cloth,
                {
                  depth: 0.5,
                  crease: 1,
                },
              ),
            )
            .join("")
        : "";
      return (
        // The shade it throws on the tail.
        inTheAir(group(flat(edge, "#1c1020", 0.2), "translate(-1.2 2.2)")) +
        k.form(edge, fill, folds + (flap.worn?.(k, on, edge) ?? "")) +
        (flap.tuckedUnder
          ? cutWhole(
              k,
              flap.tuckedUnder(k),
              `M${middle - wide[0] - 1.6} ${top - TUCKED}H${middle + wide[0] + 1.6}V200H${middle - wide[0] - 1.6}Z`,
            )
          : "") +
        (flap.belt ? belted(k, flap.belt) : "") +
        (flap.hungBy?.(k, on) ?? "")
      );
    },
  };
};
