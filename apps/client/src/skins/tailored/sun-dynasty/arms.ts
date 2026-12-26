import { alongSpine, smooth, type Pt } from "../../../champion-redesign/kit";
import type { Spine } from "../../../champion-redesign/plush/materials";
import type { ClosedPaw } from "../closed-paw";
import { endingAt, type SleevedArm } from "../pair-of-sleeves";
import { HELD_OUT, sleevesPawOut } from "../paw-out";
import type { SleeveCut } from "../sleeve";
import type { Kit, TailoredLayer, TailoredLayers, TailorView } from "../types";

type Paw = ClosedPaw["fur"];
/**
 * The champion's own arm held out bare, from the shoulder to the wrist of the
 * paw that holds something: open at both ends, so the hand goes on from it.
 */
const BARE: Record<"front" | "side", Spine> = {
  front: [
    [114, 118, 6.4],
    [121.5, 121.3, 7.4],
    [128.2, 126.6, 6.8],
    [133.9, 135.1, 6.1],
  ],
  side: [
    [88, 119, 6.4],
    [80.5, 122.4, 7.2],
    [74.5, 127.6, 6.8],
    [69, 135.8, 5.6],
  ],
};
const bareArm =
  (dir: TailorView["dir"], { lit, mid, deep }: Paw) =>
  (k: Kit) => {
    const spine: Spine =
      dir === "down"
        ? BARE.front.map(([x, y, half]) => [200 - x, y, half])
        : dir === "up"
          ? BARE.front
          : BARE.side;
    const spots = alongSpine(spine, 9),
      beside = (way: 1 | -1) =>
        spots.map(({ x, y, half, dx, dy }): Pt => [
          x - dy * half * way,
          y + dx * half * way,
        ]),
      p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`,
      [a, b] = [beside(1), beside(-1)],
      back = [...b].reverse();
    const [{ x: rx, y: ry }, end] = [spots[0], spots[spots.length - 1]];
    return k.form(
      `${smooth(a, false)}L${back.map(p).join("L")}Z`,
      k.linear(
        "barearm",
        [rx, ry - 8, end.x, end.y + 10].map((v) => +v.toFixed(1)) as [
          number,
          number,
          number,
          number,
        ],
        [
          [0, deep],
          [0.4, mid],
          [1, lit],
        ],
      ),
      "",
      { outline: smooth(a, false) + smooth(b, false) },
    );
  };

interface CourtArms {
  paw: Paw;
  /** The champion's resting arms (ARM_POSES). */
  front: SleevedArm;
  side: SleevedArm;
  /** A short sleeve on both; none on bare arms. */
  sleeve?: SleeveCut;
  /** How far down it goes, on the arm that rests and on the one held out. */
  long?: number;
}
/**
 * Bare forearms out of a short sleeve or none, the paw that does not strike
 * held out to hold something (paw-out.ts).
 */
export const courtArms = ({
  paw,
  front,
  side,
  sleeve,
  long = 0.4,
}: CourtArms) => {
  const cloth =
    sleeve &&
    sleevesPawOut(sleeve, {
      front,
      side,
      long,
      out: {
        front: endingAt(HELD_OUT.front, long * 1.5),
        side: endingAt(HELD_OUT.side, long * 1.5),
      },
    });
  return (view: TailorView): TailoredLayers => {
    const worn = cloth?.(view) ?? {},
      // The arm held out has no paw of its own: all of it is drawn.
      out = view.dir === "up" ? "armR" : "armL",
      arm = bareArm(view.dir, paw),
      over = worn[out]?.over,
      layer: TailoredLayer = {
        ...worn[out],
        keep: "",
        over: (k) => arm(k) + (over?.(k) ?? ""),
      };
    return { ...worn, [out]: layer };
  };
};
