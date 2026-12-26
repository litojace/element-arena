import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { bodice } from "../bodice";
import { collarBand } from "../collar-band";
import { drape, type Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fading, fold, hem, seam } from "../folds";
import type { Kit, TailorView } from "../types";

/**
 * A jeogori, the jacket of a hanbok: its front crosses left over right (the
 * wearer's), the collar band (git) wears a narrow white one (dongjeong) round
 * the neck, and at the band's end, on the wearer's right, two long ribbons
 * (goreum) tie it with a single loop.
 */
export type Side = "front" | "side";
export const sideOf = (dir: RedesignView): Side =>
  dir === "left" ? "side" : "front";
/** The plush body it is laid round, down to the feet. */
export const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 81, 119, 4],
    [121, 74.4, 125.6, 5],
    [146, 69.6, 130.4, 5.4],
    [169, 64.4, 135.6, 5],
  ]),
  side: drape([
    [108, 84, 116, 4],
    [121, 77, 123.4, 5],
    [146, 72.6, 130.4, 5.4],
    [169, 66, 136.4, 5],
  ]),
};
const n = (v: number) => v.toFixed(1);
/** Its outline, down to a hem that bows round the body. */
const cutTo = (side: Side, foot: number, hemmed?: string) => {
  const on = ROUND[side],
    [left, right] = [on.spot(-1, foot), on.spot(1, foot)],
    neck =
      side === "front"
        ? (["M85 105Q78 111 74.4 121", "125.6 121Q122 111 115 105Z"] as const)
        : (["M87 105Q81 111 77 121", "123.4 121Q119.6 111 113 105Z"] as const);
  if (hemmed) return `${neck[0]}${hemmed.replace("M", "L")}L${neck[1]}`;
  return `${neck[0]}L${n(left.x - 1)} ${foot}Q100 ${n(foot + 11)} ${n(right.x + 1)} ${foot}L${neck[1]}`;
};
/** Where each front runs: the bands, the white on them, and the way down to the hem. */
interface Crossing {
  neck: string;
  under?: { band: readonly Pt[]; white: readonly Pt[] };
  over: { band: readonly Pt[]; white: readonly Pt[] };
  /** Where it is tied, and how far round the hem its edge ends. */
  tied: Pt;
  foot: number;
  /** The way the loop points, and how wide it looks from here. */
  loop: number;
}
const CROSSING: Record<Exclude<TailorView["facing"], "up">, Crossing> = {
  down: {
    neck: "M85 105H115L97 129Z",
    under: {
      band: [
        [83.6, 111],
        [89.6, 120.6],
        [98, 128],
      ],
      white: [
        [86, 110],
        [91.8, 119],
        [99, 125.4],
      ],
    },
    over: {
      band: [
        [116.4, 111],
        [109.6, 121.4],
        [100, 129],
        [89.6, 133.4],
      ],
      white: [
        [114, 110],
        [107.6, 119.6],
        [98.8, 126.4],
      ],
    },
    tied: [89.4, 134.6],
    foot: -0.34,
    loop: 1,
  },
  left: {
    neck: "M80 105H101L82 131L77 124Z",
    over: {
      band: [
        [101.6, 111],
        [95.6, 121.4],
        [88, 129],
        [79.6, 133.4],
      ],
      white: [
        [99.2, 110],
        [93.4, 119.6],
        [86.4, 126.6],
      ],
    },
    tied: [80, 134.6],
    foot: -0.74,
    loop: 0.8,
  },
  right: {
    neck: "M78 105H101L88 129L78 118Z",
    under: {
      band: [
        [102, 111],
        [96, 120],
        [88, 127],
      ],
      white: [
        [99.6, 110],
        [93.8, 118.4],
        [86.8, 124.6],
      ],
    },
    over: {
      band: [
        [76.4, 111],
        [80.4, 120],
        [87, 128],
        [95.6, 133.4],
      ],
      white: [
        [78.8, 110],
        [82.6, 118.4],
        [88.6, 125.6],
      ],
    },
    tied: [95.8, 134.6],
    foot: -0.12,
    // It points to the wearer's left: away from the viewer here.
    loop: -0.62,
  },
};

const banded = (
  k: Kit,
  name: string,
  { band, white }: Crossing["over"],
  collar: Fabric,
  on: Fabric,
) =>
  collarBand(k, name, band, { cloth: collar, on, wide: 7 }) +
  line(smooth(white, false), collar.deep, 3.8, 0.55) +
  line(smooth(white, false), "#ffffff", 3);

/** The ribbons: one loop to the wearer's left, and two ends of unlike length. */
export function goreum(
  k: Kit,
  [x, y]: Pt,
  loop: number,
  cloth: Fabric,
  long = 24,
) {
  const end = (name: string, lean: number, reach: number) => {
    const [fx, fy] = [x + lean, y + reach],
      d = `M${n(x - 1.8)} ${n(y)}Q${n(x + lean * 0.2 - 2.8)} ${n(y + reach * 0.5)} ${n(fx - 3.2)} ${n(fy)}L${n(fx + 3)} ${n(fy + 0.8)}Q${n(x + lean * 0.3 + 3.2)} ${n(y + reach * 0.5)} ${n(x + 1.8)} ${n(y)}Z`;
    return k.form(
      d,
      clothFill(k, name, cloth, [fx - 4, y + 4, fx + 4, y + 8]),
      line(
        `M${n(x)} ${n(y + 2)}Q${n(x + lean * 0.3)} ${n(y + reach * 0.5)} ${n(fx + 0.6)} ${n(fy)}`,
        cloth.deep,
        1,
        0.6,
      ),
      { kind: "seam" },
    );
  };
  const at = (dx: number, dy: number) => `${n(x + dx * loop)} ${n(y + dy)}`,
    way = Math.sign(loop);
  return (
    end("tieA", 4.6 * way, long) +
    end("tieB", -2.6 * way, long * 0.78) +
    k.form(
      `M${at(0, -2)}Q${at(8, -6.6)} ${at(15.4, -3.4)}Q${at(18, 0.6)} ${at(15, 4)}Q${at(8, 5.4)} ${at(0, 2)}Z`,
      clothFill(k, "loop", cloth, [x, y - 6, x + 6 * loop, y + 5]),
      flat(
        `M${at(3, -0.4)}Q${at(9, -3)} ${at(13.4, -1)}Q${at(9, 1.8)} ${at(3, 0.8)}Z`,
        cloth.deep,
        0.85,
      ),
      { kind: "seam" },
    ) +
    path(
      `M${n(x - 3)} ${n(y - 2.8)}Q${n(x)} ${n(y - 4)} ${n(x + 3)} ${n(y - 2.8)}Q${n(x + 3.8)} ${n(y)} ${n(x + 3)} ${n(y + 3)}Q${n(x)} ${n(y + 4)} ${n(x - 3)} ${n(y + 3)}Q${n(x - 3.8)} ${n(y)} ${n(x - 3)} ${n(y - 2.8)}Z`,
      clothFill(k, "knot", cloth, [x - 3, y - 3, x + 3, y + 3]),
      ' stroke-width="1.5"',
    )
  );
}

export interface Jeogori {
  cloth: Fabric;
  /** The collar band, and the ribbons; without them something else holds it. */
  collar: Fabric;
  ties?: Fabric;
  ink: string;
  shade: readonly [number, number];
  /** How far down it hangs at the sides. */
  foot: number;
  /** A hem of another shape: the way round it, from the left side to the right, as a path of M, L and Q. */
  hemmed?: Record<Side, string>;
  /** Woven or sewn on the cloth, under its folds. */
  woven?: (k: Kit, on: Drape, dir: RedesignView) => string;
  /** Worn over it, under the head's shade: a vest, sashes. */
  over?: (k: Kit, on: Drape, view: TailorView) => string;
  /** The cloth of what is worn over it, if it covers most of the front. */
  overOf?: Fabric;
}
/** The over front's edge, from the end of its band down to the hem. */
const frontEdge = (on: Drape, { tied, foot }: Crossing, down: number): Pt[] => {
  const { x, y } = on.spot(foot, down + 1);
  return [tied, [(tied[0] * 2 + x) / 3, (tied[1] + y) / 2], [x, y]];
};
export const jeogori =
  (made: Jeogori) =>
  (view: TailorView) =>
  (k: Kit): string => {
    const { cloth, collar, ties, ink, shade, foot, woven, over, hemmed } = made,
      { dir, facing } = view,
      side = sideOf(dir),
      on = ROUND[side],
      crossing = facing === "up" ? undefined : CROSSING[facing];
    const folds =
      fold(k, "j0", on.down(0.66, 126, foot + 6), 6, cloth, { depth: 0.5 }) +
      (dir === "left"
        ? ""
        : fold(k, "j1", on.down(-0.74, 124, foot + 6), -5, cloth, {
            depth: 0.45,
          }));
    const closed = crossing
      ? flat(crossing.neck, "#ffffff") +
        flat(crossing.neck, ink, 0.14) +
        fading(
          k,
          "overlap",
          frontEdge(on, crossing, foot),
          facing === "right" ? 7 : -7,
          cloth.deep,
          0.6,
          true,
        ) +
        seam(frontEdge(on, crossing, foot), cloth, 1.3) +
        (crossing.under
          ? banded(k, "underCollar", crossing.under, collar, cloth)
          : "") +
        banded(k, "over", crossing.over, collar, cloth)
      : seam(on.down(0, 108, foot + 4), cloth, 1.1) +
        // The band goes on round the nape.
        line(on.level(108.6), collar.deep, 8.4) +
        line(on.level(108.6), collar.base, 6.8) +
        line(on.level(106.6), "#ffffff", 3);
    const sewnOn =
      (woven?.(k, on, dir) ?? "") +
      hem(
        hemmed ? hemmed[side] : on.level(foot + 0.4),
        cloth,
        cloth.base,
        cloth.light,
        1.5,
      ) +
      closed +
      (over?.(k, on, view) ?? "") +
      fading(k, "jfar", on.down(1, 110, foot + 6), 12, cloth.deep, 0.5, true);
    return (
      bodice(
        k,
        cutTo(side, foot, hemmed?.[side]),
        clothFill(k, "jacket", cloth, [70, 118, 130, 142]),
        folds,
        {
          fabric: cloth,
          ink,
          shade,
          shadeOn: made.overOf,
          sewnOn,
          seam: dir !== "left",
        },
      ) +
      (ties && crossing ? goreum(k, crossing.tied, crossing.loop, ties) : "")
    );
  };
