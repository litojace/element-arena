import {
  flat,
  group,
  inTheAir,
  line,
  mirrored,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import type { FlapOverTail } from "../../over-tail";
import { cutWhole } from "../../over-tail/cut-whole";
import {
  crystal,
  phoenix,
  SATIN,
  satinCloud,
  tigerFace,
} from "../../props/opera-applique";
import type { Kit, TailorView } from "../../types";

/**
 * A hát bội general's armor (giáp), which is cloth: quilted velvet hung front
 * and back from a square yoke of yellow satin, every edge bound in cord. A
 * wide red sash holds it in; below it hang a panel shaped like a gourd and a
 * flap on each hip, and a half-round flap lies on each shoulder.
 */
const VELVET = fabric("cotton", "#9c2236", {
    light: "#dc5a68",
    deep: "#4a0d20",
  }),
  GOLD = fabric("silk", SATIN.yellow, { light: "#fff0a8", deep: "#a8661a" }),
  SASH = fabric("silk", "#ee3f34", { light: "#ffa98a", deep: "#8c1226" }),
  TEAL = fabric("silk", "#1f8f6a", { light: "#8fe3bd", deep: "#0f4536" });
const CORD = "#ffe08a";

interface HipFlap {
  d: string;
  /** Where its cloud is sewn on. */
  cloud: number;
}
interface ArmorCut {
  coat: string;
  on: Drape;
  yoke: string;
  /** The middle of the front (or back) panel, and how it is foreshortened. */
  panel: { x: number; narrow: number };
  hips: readonly HipFlap[];
  /** Where its beast or bird sits round the body. */
  middle: number;
}
const FRONT: ArmorCut = {
  coat: "M85 107Q78 112 74 121Q70.6 132 70.8 143Q70.6 152 68.6 158.4Q84 164.6 100 164.6Q116 164.6 131.4 158.4Q129.4 152 129.2 143Q129.4 132 126 121Q122 112 115 107Z",
  on: drape([
    [108, 81, 119, 4],
    [121, 74, 126, 5],
    [143, 70.8, 129.2, 6],
    [158, 68.8, 131.2, 6],
  ]),
  yoke: "M84 105Q79 110 77 116L78.4 122.4Q100 128.6 121.6 122.4L123 116Q121 110 116 105Z",
  panel: { x: 100, narrow: 1 },
  hips: [
    {
      d: "M71 148Q67 158 66.4 166Q73 171.6 82.4 169.6Q85.4 158 85 150Z",
      cloud: 76,
    },
    {
      d: "M129 148Q133 158 133.6 166Q127 171.6 117.6 169.6Q114.6 158 115 150Z",
      cloud: 124,
    },
  ],
  middle: 0,
};
const SIDE: ArmorCut = {
  coat: "M88 107Q81 112 77 121.4Q73.4 132 73.6 143Q73.4 152 71.4 158.4Q86 164.6 101 164.6Q117 164.6 131 158.4Q129 152 128.4 143Q128.2 131 122.6 120.6Q119 112 112 107Z",
  on: drape([
    [108, 83, 117, 4],
    [121, 77, 123, 5],
    [143, 73.6, 128.4, 6],
    [158, 71.6, 130.6, 6],
  ]),
  yoke: "M87 105Q81.4 110 79.4 116L79 122.4Q100 128.6 122.4 121.4L121 116Q118 110 113 105Z",
  panel: { x: 82, narrow: 0.62 },
  hips: [
    {
      d: "M96 149Q92.6 159 93 167Q103 172.4 114.4 168.6Q116 158 114.4 149Z",
      cloud: 104,
    },
  ],
  middle: -0.52,
};
const CUT: Record<RedesignView, ArmorCut> = {
  down: FRONT,
  left: SIDE,
  up: FRONT,
};

/** A bound edge inside its cloth: the cord, and the thin shade it throws. */
const bound = (d: string, width = 3.6) =>
  line(d, VELVET.deep, width + 2, 0.5) +
  line(d, GOLD.base, width) +
  line(d, CORD, width * 0.34, 0.95);
/** Quilting: lozenges stitched all over the velvet. */
const quilting = (on: Drape) => {
  const rows = [118, 128, 138, 148, 158],
    turns = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9];
  const run = (way: 1 | -1) =>
    turns
      .map((u) =>
        smooth(
          rows.map((v, i) => {
            const { x, y } = on.spot(
              Math.max(-1, Math.min(1, u + way * (i - 2) * 0.3)),
              v,
            );
            return [x, y] as const;
          }),
          false,
        ),
      )
      .join("");
  return `<path d="${run(1)}${run(-1)}" fill="none" stroke="${VELVET.light}" stroke-width=".8" stroke-dasharray="1.8 1.5" opacity=".55"/>`;
};

/** The panel that hangs from the sash: narrow at the hip, round at the foot. */
const GOURD =
  "M-8.4 146Q-10 153 -8.6 156.4Q-15.4 160.4 -14.4 167.6Q-12 175.4 0 175.8Q12 175.4 14.4 167.6Q15.4 160.4 8.6 156.4Q10 153 8.4 146Z";
const gourd = (
  k: Kit,
  { panel: { x, narrow } }: ArmorCut,
  back: boolean,
  small: boolean,
) =>
  group(
    k.form(
      GOURD,
      clothFill(k, "gourd", VELVET, [-14, 152, 14, 170]),
      bound(GOURD, 5) +
        (back
          ? satinCloud(SATIN.yellow, [-5.6, 165.6], 0, 0.9) +
            satinCloud(SATIN.blue, [5.6, 165.6], 0, 0.9)
          : group(tigerFace(k, "foot"), "translate(0 166) scale(.66)")) +
        (small ? "" : crystal(-6, 172.6, 1) + crystal(6, 172.6, 1)),
    ),
    `translate(${x} 0) scale(${narrow} 1)`,
  );
const hip = (k: Kit, name: string, { d, cloud }: HipFlap) =>
  k.form(
    d,
    clothFill(k, name, TEAL, [68, 156, 132, 166]),
    satinCloud(SATIN.white, [cloud, 161.6], 0, 0.86) + bound(d, 4.4),
  );
/** The sash, wound twice, and a tie hanging where it is knotted. */
const sash = (k: Kit, on: Drape) =>
  path(
    on.band(140.6, 149.4),
    clothFill(k, "sash", SASH, [72, 140, 128, 150]),
    ' stroke-width="1.8"',
  ) +
  line(on.level(145, -0.96, 0.96), SASH.deep, 1.3, 0.75) +
  line(
    on.level(142.2, -0.9, 0.2) + on.level(146.4, -0.9, 0.1),
    SASH.light,
    1,
    0.85,
  );

const yoke = (k: Kit, { yoke, on, middle }: ArmorCut, back: boolean) => {
  // The blue one, then the green: from behind they change sides.
  const clouds = back ? [0.52, -0.52] : [middle - 0.46, middle + 0.46];
  return k.form(
    yoke,
    clothFill(k, "yoke", GOLD, [78, 110, 122, 122]),
    clouds
      .map((u, i) =>
        Math.abs(u) > 0.95
          ? ""
          : sewn(
              satinCloud(i % 2 ? SATIN.green : SATIN.blue, [0, 0], 0, 0.8),
              on.spot(u, 116.4),
            ),
      )
      .join("") +
      line(yoke, GOLD.deep, 5.6, 0.5) +
      line(yoke, SATIN.red, 3.8) +
      headShade(k, GOLD, [108, 124]),
  );
};

export const armor =
  ({ dir, small }: TailorView) =>
  (k: Kit) => {
    const cut = CUT[dir],
      { coat, on, middle, hips } = cut,
      back = dir === "up";
    // The beast on the chest, the phoenix on the back.
    const emblem = back
      ? sewn(phoenix(), on.spot(0, 128.4), 0.86)
      : sewn(tigerFace(k, "chest"), on.spot(middle, 127.4), 0.82);
    return (
      k.form(
        coat,
        clothFill(k, "velvet", VELVET, [70, 122, 130, 146]),
        fold(k, "f0", on.down(-0.62, 126, 164), -6, VELVET, { depth: 0.5 }) +
          fold(k, "f1", on.down(0.62, 126, 164), 7, VELVET, { depth: 0.6 }) +
          fading(
            k,
            "far",
            on.down(0.99, 110, 162),
            12,
            VELVET.deep,
            0.6,
            true,
          ) +
          (small ? "" : quilting(on)) +
          bound(on.level(158.6), 3.6) +
          headShade(k, VELVET, [112, 130]),
      ) +
      yoke(k, cut, back) +
      hips.map((flap, i) => hip(k, `hip${i}`, flap)).join("") +
      // From behind it hangs over the tail (`PANEL_OVER_TAIL`).
      (back ? "" : gourd(k, cut, back, small)) +
      sash(k, on) +
      emblem
    );
  };

/**
 * From behind the gourd panel and the sash it hangs from lie over the tail: it
 * comes out from under them, over the hip's flap.
 */
export const PANEL_OVER_TAIL: FlapOverTail = {
  // Its root ends under the sash.
  clear: "M500 -300H118V149H-300V500H500Z",
  flap: (k) =>
    inTheAir(group(flat(GOURD, "#1c1020", 0.2), "translate(98.4 1.6)")) +
    gourd(k, FRONT, true, false) +
    cutWhole(k, sash(k, FRONT.on), "M60 143H140V160H60Z"),
};

/**
 * A half-round flap over an arm's root, with a plain satin cloud: a guardian's
 * face on each, as many real ones have, would drown out the one on the chest.
 */
const FLAP =
  "M-9.6 -9.4Q0 -13.4 9.6 -9.4Q14.4 0 11.4 7Q6.4 13.4 0 13.4Q-6.4 13.4 -11.4 7Q-14.4 0 -9.6 -9.4Z";
const flap = (k: Kit, name: string, transform: string) =>
  group(
    k.form(
      FLAP,
      clothFill(k, name, VELVET, [-12, -6, 12, 8]),
      bound(FLAP, 5.2) + satinCloud(SATIN.yellow, [0.4, 1], 0, 1.05),
    ) + flat("M-8 -9.4Q0 -12.6 8 -9.4Q0 -9 -8 -9.4Z", CORD, 0.5),
    transform,
  );
export const shoulderFlaps = (dir: RedesignView) => (k: Kit) => {
  if (dir === "left") return flap(k, "near", "translate(107 121.4)");
  const one = (name: string) =>
    flap(k, name, "translate(121.6 121.4) rotate(-24) scale(.94)");
  return one("flapR") + mirrored(one("flapL"));
};
