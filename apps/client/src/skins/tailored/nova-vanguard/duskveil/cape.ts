import { DRESS_SLEEVES } from "../../../../champion-redesign/duskveil-dress";
import {
  dot,
  flat,
  group,
  line,
  mirrored,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { fadedOut } from "../../armhole";
import { shoulderCloth } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade, seam } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import { CHANNEL, DUSK, ECHO, INK, LILAC, SILVER } from "./cloth";

/** As wide as the wraith's own skirts, and wider at the floor. */
const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [106, 80, 120, 4],
    [121, 73, 127, 5],
    [140, 67, 133, 5.6],
    [163, 52, 148, 6.4],
  ]),
  side: drape([
    [106, 83, 116, 4],
    [121, 77.6, 122.6, 5],
    [140, 71, 131, 5.6],
    [163, 60, 148, 6.4],
  ]),
};
const HEM = 162;
/** What it calls with: rings that widen from the clasp, as an echo does. */
const echo = (on: Drape, c: number, from: number) =>
  [10, 19, 28]
    .map((r) => {
      const run = Array.from({ length: 11 }, (_, i): Pt => {
        const a = Math.PI * (0.12 + (0.76 * i) / 10),
          { x, y } = on.spot(
            Math.max(-1, Math.min(1, c + (Math.cos(a) * r) / 36)),
            from + Math.sin(a) * r,
          );
        return [x, y];
      });
      return lightSeam(smooth(run, false), ECHO, CHANNEL, 2);
    })
    .join("");
const collar = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return k.form(
      "M66 101Q100 109 134 101L136 118Q100 131 64 118Z",
      clothFill(k, "collar", LILAC, [70, 104, 130, 122]),
      line("M65 116Q100 128.6 135 116", LILAC.deep, 1.4, 0.8) +
        flat("M60 90H140V110H60Z", LILAC.deep, 0.35),
    );
  const x = dir === "left" ? 84 : 100,
    half = dir === "left" ? 0.64 : 1;
  const wing = (side: 1 | -1) => {
    const way = side * half;
    return k.form(
      `M${x + way * 30} 101Q${x + way * 38} 112 ${x + way * 33} 122Q${x + way * 18} 130 ${x} 131L${x + way * 3} 121Q${x + way * 18} 118 ${x + way * 22} 104Z`,
      clothFill(k, side < 0 ? "cl" : "cr", LILAC, [x - 30, 106, x + 30, 130]),
      line(
        `M${x + way * 31.6} 120Q${x + way * 18} 127.6 ${x + way * 2} 128.6`,
        LILAC.deep,
        1.3,
        0.8,
      ),
    );
  };
  return (
    (dir === "left" ? "" : wing(-1)) +
    wing(1) +
    `<g transform="translate(${x} 129)">${
      dot(0, 0, 7.6, 7.6, INK) +
      dot(0, 0, 6, 6, SILVER.mid) +
      corpsStar(4.8, ECHO, CHANNEL)
    }</g>`
  );
};
export const cape = (k: Kit, dir: RedesignView) => {
  const on = ROUND[dir === "left" ? "side" : "front"],
    c = FRONT[dir];
  return (
    k.form(
      on.band(105, HEM),
      clothFill(k, "cape", DUSK, [60, 116, 140, 160]),
      [-0.78, -0.46, 0.46, 0.78]
        .map((u, i) =>
          fold(k, `c${i}`, on.down(u, 140, HEM + 4), 8, DUSK, { depth: 0.8 }),
        )
        .join("") +
        (dir === "up"
          ? echo(on, 0, 122)
          : seam(on.down(c, 130, HEM + 4), DUSK, 1.8) + echo(on, c, 126)) +
        line(on.level(HEM - 1.6), LILAC.deep, 6.4) +
        line(on.level(HEM - 1.6), LILAC.base, 4.4) +
        line(on.level(HEM - 2.6), LILAC.light, 1, 0.9) +
        headShade(k, DUSK, [110, 128]),
    ) + collar(k, dir)
  );
};
type Cut = (typeof DRESS_SLEEVES)[keyof typeof DRESS_SLEEVES];
/** On the wraith's own wide sleeves, lined in lilac. */
const sleeve = (
  k: Kit,
  name: string,
  { cloth, edge, ends, cuff, light }: Cut,
) =>
  group(
    k.form(
      cloth,
      clothFill(k, name, DUSK, light),
      shoulderCloth(k, DUSK) +
        line(cuff, LILAC.deep, 6.4) +
        line(cuff, LILAC.base, 4.2) +
        headShade(k, DUSK, [110, 126]),
      { outline: edge },
    ) + (ends?.map((run) => fadedOut(run, INK)).join("") ?? ""),
    "matrix(1 0 0 .95 0 5.9)",
  );
export const capeSleeves = ({ dir }: TailorView): TailoredLayers =>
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
