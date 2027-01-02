import { flat, line, type Pt } from "../../champion-redesign/kit";
import { ARMPIT, drawn, parted, piecesOf, type Piece } from "../garment-line";
import { fadedOut } from "./armhole";
import type { Fabric } from "./fabric";
import { headShade } from "./folds";
import type { Kit } from "./types";

/**
 * A garment's front or back whose sleeves come out from under it (armhole.ts):
 * no ink crosses a shoulder. The outline starts at the armpit, from nothing;
 * above it only a seam in the cloth's own shade goes on up the armhole, and
 * bodice and sleeve are one color there.
 */
type Shoulders =
  /** From one armpit round the hem to the other. */
  | "both"
  /** One panel of an open front, its cut begun at the neck, outer edge first. */
  | "first";

const STEPS = 12;
const placed = ({ from, by, to }: Piece, t: number): Pt => {
  const mid = by ?? [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const axis = (i: 0 | 1) =>
    from[i] * (1 - t) ** 2 + 2 * mid[i] * t * (1 - t) + to[i] * t ** 2;
  return [axis(0), axis(1)];
};
/** The places along some pieces, in the order they are drawn. */
const run = (pieces: readonly Piece[]) =>
  pieces.flatMap((piece) =>
    Array.from({ length: STEPS + 1 }, (_, i) => placed(piece, i / STEPS)),
  );

/** Where a garment's side line begins. */
interface SideLine {
  /** The height it has its full width from. */
  armpit: number;
  /** How long it takes to swell to that; left out, as any line's soft end. */
  swells?: number;
}
const SOFTLY: SideLine = { armpit: ARMPIT };
/** Under Halcyra's wings, but for a profile: at rest they cover it, and raised
 *  their sleeve's line runs into it higher up, where it has to be whole
 *  (raised-wing-sleeves.ts). */
const UNDER_WINGS: SideLine = { armpit: 129.5, swells: 3.5 };

/** A cut's outline as it is inked, the ends of that line, and its armholes. */
export function openShoulders(
  cut: string,
  ink: string,
  shoulders: Shoulders = "both",
  { armpit, swells }: SideLine = SOFTLY,
) {
  const pieces = piecesOf(cut),
    crosses = ({ from, to }: Piece) => from[1] < armpit !== to[1] < armpit,
    first = pieces.findIndex(crosses);
  if (first < 0) throw new Error(`bodice.ts: no armpit in the cut ${cut}`);
  const [above, below] = parted(pieces[first], armpit),
    left = [...pieces.slice(0, first), above];
  if (shoulders === "first")
    return {
      outline: drawn([below, ...pieces.slice(first + 1)]),
      ends: fadedOut(run(left).reverse(), ink, swells),
      armholes: drawn(left),
    };
  const last = pieces.map(crosses).lastIndexOf(true),
    [under, over] = parted(pieces[last], armpit),
    right = [over, ...pieces.slice(last + 1)];
  return {
    outline: drawn([below, ...pieces.slice(first + 1, last), under]),
    ends:
      fadedOut(run(left).reverse(), ink, swells) +
      fadedOut(run(right), ink, swells),
    armholes: drawn(left) + drawn(right),
  };
}

/** The two shoulders, where an arm comes out from under the bodice. */
const SHOULDERS: readonly Pt[] = [
  [79, 124],
  [121, 124],
];
/** The cloth's plain color round one place, with no fold or shade in it. */
export const plainCloth = (
  k: Kit,
  name: string,
  { base }: Fabric,
  [x, y]: Pt,
) =>
  flat(
    `M${x - 24} ${y - 24}h48v48h-48Z`,
    k.radial(
      name,
      [x, y, 20],
      [
        [0, base, 1],
        [0.5, base, 0.92],
        [1, base, 0],
      ],
    ),
  );
/**
 * That color round both shoulders: drawn on the bodice and on the sleeve
 * alike, so that the one runs into the other.
 */
export const shoulderCloth = (k: Kit, fabric: Fabric) =>
  SHOULDERS.map((at, i) => plainCloth(k, `shoulder${i}`, fabric, at)).join("");

interface BodiceCut {
  fabric: Fabric;
  ink: string;
  shoulders?: Shoulders;
  /** Sewn on the cloth: buttons, pockets, stitching. */
  sewnOn?: string;
  /** A seam round the armhole; a raglan sleeve has none there. */
  seam?: boolean;
  shade?: Parameters<typeof headShade>[2];
  /** The cloth that shade falls on, where another lies over the bodice's own. */
  shadeOn?: Fabric;
}
/** That piece: `folds` are the cloth's own, all of it under the head's shade. */
export function bodice(
  k: Kit,
  cut: string,
  fill: string,
  folds: string,
  {
    fabric,
    ink,
    shoulders,
    sewnOn = "",
    seam = true,
    shade,
    shadeOn = fabric,
  }: BodiceCut,
) {
  const { outline, ends, armholes } = openShoulders(
    cut,
    ink,
    shoulders,
    k.wearer.id === "halcyra" && k.view !== "left" ? UNDER_WINGS : SOFTLY,
  );
  return (
    k.form(
      cut,
      fill,
      folds +
        shoulderCloth(k, fabric) +
        sewnOn +
        headShade(k, shadeOn, shade) +
        (seam ? line(armholes, fabric.deep, 2.4, 0.5) : ""),
      { outline },
    ) + ends
  );
}
