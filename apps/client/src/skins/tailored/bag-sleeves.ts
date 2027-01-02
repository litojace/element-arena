import { line, mirrored, type Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import { fadedOut, outOfBodice } from "./armhole";
import { plainCloth } from "./bodice";
import { clothFill, type Fabric } from "./fabric";
import { SUNBARA_ARMS } from "./folded-arms";
import { fold, headShade } from "./folds";
import { endingAt, pairOfSleeves, type SleevedArm } from "./pair-of-sleeves";
import { ON_SHOULDER, raisedArm, type SleeveCut } from "./sleeve";
import type { Kit, TailoredLayer, TailoredLayers, TailorView } from "./types";

/**
 * Sleeves for Sunbara, whose body is a loaf and whose paws rest folded on its
 * belly: they hang from the arms like two open bags, which no sleeve sewn along
 * an arm (sleeve.ts) can do. A raised arm wears an ordinary wide one.
 */
export interface Bag {
  shape: string;
  /** Its ink line, open at the shoulder. */
  outline: string;
  /** Where that line runs out into the robe. */
  ends: readonly (readonly Pt[])[];
  /** Down its open end, by the paw. */
  mouth: readonly Pt[];
  folds: readonly (readonly Pt[])[];
  /** What stays of the arm: the paw out of the open end. */
  paw: string;
}
/** The four a robe needs. */
export interface Bags {
  /** The one on the viewer's right from the front. */
  front: Bag;
  /** The near one in profile. */
  near: Bag;
  /** The far one, past the chest: its open end and the paw in it. */
  far: Bag;
  /** From behind, past the robe that covers its root. */
  behind: Bag;
}
export interface BagSleeves {
  bags: Bags;
  /** The ordinary wide one of a raised arm, and how far down it ends. */
  raised: SleeveCut;
  raisedWrist: number;
  /** How far down the head shades it. */
  shade: readonly [number, number];
  /** What is sewn along the open end. */
  openEnd: (mouth: readonly Pt[]) => string;
  /** Woven or dyed on the cloth, under its folds. */
  dyed?: (cut: Bag) => string;
}

/** Where the arms leave the robe, under the jaw. */
const SHOULDERS: readonly Pt[] = [
  [79, 122],
  [121, 122],
];
/** The robe's plain color there, on robe and sleeve alike, so the two are one cloth. */
export const loafShoulders = (k: Kit, fabric: Fabric) =>
  SHOULDERS.map((at, i) => plainCloth(k, `shoulder${i}`, fabric, at)).join("");

const bag = (
  k: Kit,
  name: string,
  dir: RedesignView,
  cut: Bag,
  { raised: { fabric }, shade, openEnd, dyed }: BagSleeves,
) =>
  k.form(
    cut.shape,
    clothFill(
      k,
      name,
      fabric,
      dir === "left" ? [96, 134, 130, 146] : [120, 130, 156, 146],
    ),
    (dyed?.(cut) ?? "") +
      cut.folds
        .map((points, i) =>
          fold(k, `${name}${i}`, points, 7, fabric, { depth: 0.75 }),
        )
        .join("") +
      (dir === "down" ? loafShoulders(k, fabric) : "") +
      (cut.mouth.length ? openEnd(cut.mouth) : "") +
      headShade(k, fabric, shade),
    { outline: "" },
  );
const inked = ({ outline, ends }: Bag, ink: string) =>
  line(outline, ink, 2.1) + ends.map((run) => fadedOut(run, ink)).join("");
const worn = (
  name: string,
  dir: RedesignView,
  cut: Bag,
  made: BagSleeves,
): TailoredLayer => ({
  keep: cut.paw,
  over: (k) => bag(k, name, dir, cut, made) + inked(cut, made.raised.ink),
});
/** The other of a pair: mirrored whole. */
const other = ({ keep, over }: TailoredLayer): TailoredLayer => ({
  keep: keep?.replace("M90 138H126V180H90Z", "M110 138H74V180H110Z"),
  over: (k) => mirrored(over!(k)),
});
const folded = (dir: RedesignView, made: BagSleeves): TailoredLayers => {
  const { front, near, far, behind } = made.bags;
  if (dir === "left")
    return {
      armR: {
        keep: near.paw,
        over: (k) =>
          outOfBodice(
            k,
            "near",
            bag(k, "near", dir, near, made),
            "across",
            (t) => [112, 122 + t * 42],
          ) + inked(near, made.raised.ink),
      },
      armL: worn("far", dir, far, made),
    };
  const cut = dir === "up" ? behind : front,
    right = worn("r", dir, cut, made);
  return { armR: right, armL: other(worn("l", dir, cut, made)) };
};

const { front: FRONT, side: SIDE, size, reach } = SUNBARA_ARMS.raised;
/** Both arms raised, down to the toes, for what is worn on them. */
export const UP = raisedArm(FRONT, 0, 1, reach, size),
  UP_NEAR = raisedArm(SIDE, 38, 1, 0, size);
/** The same across its belly: no longer under the jaw, its sleeve begins on
 *  the shoulder. */
const ACROSS = raisedArm(FRONT, 0, 1, ON_SHOULDER, size);
export const bagSleeves = (made: BagSleeves) => {
  const near = endingAt(UP_NEAR, made.raisedWrist),
    raisedFrom = (arm: SleevedArm) => {
      const front = endingAt(arm, made.raisedWrist);
      return pairOfSleeves(made.raised, {
        front,
        near,
        raised: { front, near },
      });
    },
    up = raisedFrom(UP),
    across = raisedFrom(ACROSS);
  return (view: TailorView): TailoredLayers => {
    if (view.arms !== "raised") return folded(view.dir, made);
    return view.across ? across(view) : up(view);
  };
};
