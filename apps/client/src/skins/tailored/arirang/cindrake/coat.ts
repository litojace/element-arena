import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import { goldLeaf } from "../chima";
import { jeogori, ROUND, sideOf } from "../jeogori";
import { sillaBelt } from "../props/silla-belt";
import { swordGrip, woodenSword } from "../props/wooden-sword";
import { CRIMSON, GOLD, INK, JADE, SHADE, WHITE } from "./cloth";

/**
 * A young knight of Silla: a crimson coat to the knee with a broad jade
 * collar, a jade robe under it, a belt of gold plates and leaves, and a wooden
 * sword through the belt.
 */
const FOOT = 157;
const FALLS: Record<TailorView["dir"], readonly (readonly [number, number])[]> =
  {
    down: [
      [0.4, 6],
      [-0.42, -6],
    ],
    left: [
      [0.24, 6],
      [0.72, 6],
    ],
    up: [
      [-0.5, -6],
      [0, 5],
      [0.5, 6],
    ],
  };
/** Gold leaf printed on the silk, in the open places. */
const PRINTED = [
  [-0.62, 130],
  [0.62, 130],
  [-0.2, 149.6],
  [0.24, 150.4],
  [0.68, 149],
  [-0.68, 149],
] as const;
const coat = jeogori({
  cloth: CRIMSON,
  collar: JADE,
  ink: INK,
  shade: SHADE,
  foot: FOOT,
  woven: (_, on) =>
    flat(
      PRINTED.map(([u, v]) => goldLeaf(on.spot(u, v), 2.8)).join(""),
      GOLD.base,
    ),
  over: (k, on, { dir }) =>
    FALLS[dir]
      .map(([u, wide], i) =>
        fold(k, `fall${i}`, on.down(u, 145, FOOT + 6), wide, CRIMSON, {
          depth: 0.6,
        }),
      )
      .join("") +
    line(on.level(FOOT - 1.8), JADE.base, 4.4) +
    line(on.level(FOOT - 4.4), GOLD.base, 1.3),
});
/** The robe, and the white trousers' ends under it. */
const robe = (k: Kit, on: Drape) =>
  k.form(
    on.band(158, 168.6),
    clothFill(k, "robe", JADE, [68, 160, 132, 168]),
    flat(on.band(156, 164.4), JADE.deep, 0.55) +
      line(on.level(167.2), WHITE.base, 1.6),
  );
/** The sword hangs on the wearer's left, its grip toward the front. */
const SWORD: Record<
  TailorView["facing"],
  { at: Pt; turn: number; blade: "over" | "under" }
> = {
  down: { at: [119, 142], turn: -44, blade: "under" },
  left: { at: [92, 143], turn: -64, blade: "over" },
  right: { at: [76, 142], turn: -52, blade: "under" },
  up: { at: [79, 143], turn: 44, blade: "under" },
};
const placed = (art: string, { at, turn }: { at: Pt; turn: number }) =>
  group(art, `translate(${at.join(" ")}) rotate(${turn})`);
export const dress = (view: TailorView): { under?: Piece; over: Piece } => {
  const { dir, facing } = view,
    on = ROUND[sideOf(dir)],
    sword = SWORD[facing],
    blade: Piece = (k) => placed(woodenSword(k, INK), sword);
  return {
    ...(sword.blade === "under" && { under: blade }),
    over: (k) =>
      robe(k, on) +
      coat(view)(k) +
      sillaBelt(on, 141, { ink: INK, leather: "#4a2033" }) +
      (sword.blade === "over" ? blade(k) : "") +
      (facing === "down" || facing === "left"
        ? placed(swordGrip(INK), sword)
        : ""),
  };
};
