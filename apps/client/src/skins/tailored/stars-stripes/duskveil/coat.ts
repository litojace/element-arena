import { DRESS_SLEEVES } from "../../../../champion-redesign/duskveil-dress";
import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sideOf, type Side } from "../../alma-mexicana/garment";
import { fadedOut } from "../../armhole";
import { shoulderCloth } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade, seam } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { belt } from "../props/belt";
import { frontOf } from "../props/open-vest";
import { BRASS, INK, KHAKI, LINING } from "./cloth";

/** As wide as the wraith's own skirts, down to the floor of its hem. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [106, 80, 120, 4],
    [121, 73, 127, 5],
    [140, 69, 131, 5.6],
    [165, 56.4, 143.6, 5.6],
  ]),
  side: drape([
    [106, 83, 116, 4],
    [121, 77.6, 122.6, 5],
    [140, 73, 129.6, 5.6],
    [165, 66.6, 143, 5.6],
  ]),
};
const HEM = 164,
  WAIST = 140;
const button = (on: Drape, u: number, v: number) =>
  sewn(
    dot(0, 0, 2.7, 2.7, INK) +
      dot(0, -0.2, 1.8, 1.8, "#7a4a2c") +
      dot(-0.5, -0.8, 0.6, 0.6, "#ffd9a8"),
    on.spot(u, v),
  );
/** Double-breasted: one front laid over the other, two rows of buttons. */
const front = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir),
    over = c + 0.22;
  return (
    seam(on.down(over, 122, HEM + 4), KHAKI, 1.8) +
    [130, 150.6, 158]
      .map((v) => button(on, c + 0.06, v) + button(on, c - 0.3, v))
      .join("")
  );
};
/** From behind: the storm flap across the shoulders, and the vent. */
const back = (on: Drape) =>
  line(on.level(129), KHAKI.deep, 5, 0.45) +
  line(on.level(127), KHAKI.deep, 1.7) +
  line(on.level(125), KHAKI.light, 1, 0.7) +
  flat(
    `${smooth(on.down(-0.06, 148, HEM + 5), false)}${smooth(on.down(0.06, 148, HEM + 5).reverse(), false).replace("M", "L")}Z`,
    KHAKI.deep,
    0.8,
  ) +
  seam(on.down(0, 128, 150), KHAKI, 1.3);
const buckle =
  path("M-5.4 -5H5.4V5H-5.4Z", BRASS, ' stroke-width="1.7"') +
  path("M-2.8 -2.6H2.8V2.6H-2.8Z", KHAKI.deep, ' stroke="none"') +
  line("M-3 0H2.6", "#fff0a8", 1.3);
/** The belt's loose end, through the buckle and down. */
const beltEnd = (k: Kit, on: Drape, dir: RedesignView) => {
  const { x, y } = on.spot(frontOf(dir) + 0.1, WAIST);
  return k.form(
    `M${x} ${y - 2.6}L${x + 8} ${y + 1}L${x + 10} ${y + 13}L${x + 5} ${y + 12.4}L${x + 3.6} ${y + 4}L${x} ${y + 3}Z`,
    KHAKI.base,
    "",
  );
};
/** Its broad collar turned up against the rain, and the lapels under it. */
const collar = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return k.form(
      "M70 106Q100 114 130 106L133 118Q100 130 67 118Z",
      clothFill(k, "collar", KHAKI, [72, 108, 128, 122]),
      line("M68 116Q100 127.4 132 116", KHAKI.deep, 1.3, 0.8),
    );
  const x = dir === "left" ? 84 : 100;
  const half = dir === "left" ? 0.62 : 1;
  const lapel = (side: 1 | -1) => {
    const way = side * half;
    return k.form(
      `M${x + way * 24} 107L${x + way * 29} 117L${x + way * 20} 121.6L${x + way * 22} 126L${x} 139L${x + way * 5} 116Z`,
      clothFill(k, way < 0 ? "lapell" : "lapelr", KHAKI, [
        x - 26,
        108,
        x + 26,
        134,
      ]),
      line(
        `M${x + way * 20} 121.6L${x + way * 13} 118.4M${x + way * 20} 125.4L${x + way * 2} 136`,
        KHAKI.deep,
        1.3,
      ),
    );
  };
  return (
    flat(`M${x - 16} 104H${x + 16}L${x} 138Z`, LINING) +
    // A dark tie on a pale shirt.
    flat(`M${x - 8} 108H${x + 8}L${x} 136Z`, "#f4efe6") +
    path(
      `M${x - 3} 114H${x + 3}L${x + 4} 129L${x} 135L${x - 4} 129Z`,
      "#7c2238",
      ' stroke-width="1.5"',
    ) +
    (dir === "left" ? "" : lapel(-1)) +
    lapel(1)
  );
};
export const coat = (k: Kit, dir: RedesignView) => {
  const on = ROUND[sideOf(dir)];
  return (
    k.form(
      on.band(105, HEM),
      clothFill(k, "coat", KHAKI, [62, 116, 138, 160]),
      [-0.72, -0.4, 0.44, 0.74]
        .map((u, i) =>
          fold(k, `c${i}`, on.down(u, 142, HEM + 4), 7, KHAKI, { depth: 0.7 }),
        )
        .join("") +
        line(on.level(HEM - 3.4), KHAKI.deep, 1.1, 0.8) +
        (dir === "up" ? back(on) : front(on, dir)) +
        headShade(k, KHAKI, [110, 128]) +
        belt(on, dir, { v: WAIST, wide: 6, leather: KHAKI, ink: INK }),
    ) +
    (dir === "up"
      ? ""
      : beltEnd(k, on, dir) + sewn(buckle, on.spot(frontOf(dir), WAIST))) +
    collar(k, dir)
  );
};

/** On the wraith's own wide sleeves, a strap buckled round each end. */
type Cut = (typeof DRESS_SLEEVES)[keyof typeof DRESS_SLEEVES];
const sleeve = (
  k: Kit,
  name: string,
  { cloth, edge, ends, cuff, folds, light }: Cut,
) =>
  group(
    k.form(
      cloth,
      clothFill(k, name, KHAKI, light),
      shoulderCloth(k, KHAKI) +
        line(folds.split(/(?=M)/)[0], KHAKI.deep, 1.2, 0.6) +
        line(cuff, KHAKI.deep, 5.4) +
        line(cuff, KHAKI.light, 2.8) +
        headShade(k, KHAKI, [110, 126]),
      { outline: edge },
    ) + (ends?.map((run) => fadedOut(run, INK)).join("") ?? ""),
    "matrix(1 0 0 .95 0 5.9)",
  );
export const coatSleeves = ({ dir }: TailorView): TailoredLayers =>
  dir === "left"
    ? {
        armR: {
          keep: "M40 149H122V200H40Z",
          over: (k) => sleeve(k, "near", DRESS_SLEEVES.side),
        },
      }
    : {
        armR: {
          keep: "M100 149H180V200H100Z",
          over: (k) => sleeve(k, "r", DRESS_SLEEVES.front),
        },
        armL: {
          keep: "M100 149L20 149L20 200L100 200Z",
          over: (k) => mirrored(sleeve(k, "l", DRESS_SLEEVES.front)),
        },
      };
