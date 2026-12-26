import { flat, line } from "../../../champion-redesign/kit";
import type { Kit, TailorView } from "../types";
import { petals, petalShape, type Petal } from "./petals";
import { goldwork, type Porcelain } from "./porcelain";

/**
 * The mantle over the shoulders: porcelain petals in one row, in two from
 * Stage II, each painted with a drop of the glaze.
 */
const LOWER: readonly Petal[] = [
  { at: [70, 122], turn: 40, half: 8, long: 21 },
  { at: [80, 126], turn: 22, half: 8.4, long: 21 },
  { at: [93, 128.6], turn: 7, half: 8.4, long: 20 },
  { at: [107, 128.6], turn: -7, half: 8.4, long: 20 },
  { at: [120, 126], turn: -22, half: 8.4, long: 21 },
  { at: [130, 122], turn: -40, half: 8, long: 21 },
];
const UPPER: readonly Petal[] = [
  { at: [69, 116], turn: 48, half: 8, long: 17 },
  { at: [76, 119], turn: 30, half: 8, long: 17 },
  { at: [87, 122], turn: 13, half: 8, long: 16.6 },
  { at: [100, 123], turn: 0, half: 8.4, long: 17.6 },
  { at: [113, 122], turn: -13, half: 8, long: 16.6 },
  { at: [124, 119], turn: -30, half: 8, long: 17 },
  { at: [131, 116], turn: -48, half: 8, long: 17 },
];
/** The same row seen from the side: a narrower chest, clear of the jaw. */
const inProfile = (row: readonly Petal[]) =>
  row.map(({ at: [x, y], ...petal }): Petal => ({
    ...petal,
    at: [99 + (x - 100) * 0.86, y + 2],
  }));
export const mantle = (k: Kit, { dir, stage }: TailorView, ware: Porcelain) => {
  const drop = ({ half, long }: Petal) =>
    flat(petalShape(half * 0.42, long * 0.62), ware.glaze, 0.9) +
    line(`M0 ${long * 0.1}V${long * 0.42}`, ware.light, 1, 0.8);
  const seen = dir === "left" ? inProfile : (row: readonly Petal[]) => row;
  return (
    (stage < 2 ? "" : petals(k, "lo", ware, seen(LOWER), drop)) +
    petals(k, "up", ware, seen(UPPER), drop)
  );
};

/** The gold collar the mantle hangs from, a band of enamel round it. */
const COLLAR = {
  front: "M71 112Q100 126 129 112L132 120Q117 130 100 130Q83 130 68 120Z",
  side: "M74 112.4Q99 124.4 125 112.4L127.6 120.2Q113 130 99 130Q85 130 71.4 121Z",
};
export const goldCollar = (
  k: Kit,
  dir: TailorView["dir"],
  { pool }: Porcelain,
) => {
  const side = dir === "left";
  return (
    goldwork(
      k,
      "collar",
      COLLAR[side ? "side" : "front"],
      [72, 112, 128, 130],
    ) +
    line(
      side ? "M76 119.2Q99 128.6 124 119.2" : "M75 118.6Q100 130 125 118.6",
      pool,
      2.2,
    )
  );
};
/** Where the stone of the collar sits. */
export const heartOf = (dir: TailorView["dir"]) =>
  dir === "left" ? ([85, 128] as const) : ([100, 128] as const);
