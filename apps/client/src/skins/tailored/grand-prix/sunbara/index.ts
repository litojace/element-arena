import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { bagSleeves, loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import { capBill } from "../../stars-stripes/props/cap-bill";
import type { Kit, TailoredCostume } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { bandOf, fullCap, placesOf, type FullCap } from "../props/full-cap";

const INK = "#66361b";
const YELLOW = fabric("cotton", "#ffb21f", {
    light: "#ffe890",
    deep: "#c9700e",
  }),
  RED = fabric("cotton", "#d8262a", { light: "#ff8f74", deep: "#86121f" }),
  CREAM = fabric("cotton", "#fff6e2", { light: "#ffffff", deep: "#cbb091" });
/** How far down the head shades coat and sleeves. */
const SHADE = [114, 132] as const;
const HEM = 164;

type Side = "front" | "side";
/** Round the loaf of its body, as CUT is. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [165, 47.4, 152.6, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [165, 61.8, 156, 6],
  ]),
};
const button =
  dot(0, 0, 2.6, 2.6, INK) +
  dot(0, -0.2, 1.8, 1.8, RED.base) +
  dot(-0.6, -0.8, 0.6, 0.6, "#ffd8c8");
/** Buttoned over in front; below, both corners turn back on the red lining. */
const fronts = (k: Kit, on: Drape, side: Side) => {
  const c = side === "front" ? 0 : -0.62,
    reach = side === "front" ? 0.34 : 0.3;
  const at = (u: number, v: number): Pt => {
    const { x, y } = on.spot(Math.max(-1, u), v);
    return [x, y];
  };
  const join = (pts: readonly Pt[]) =>
    `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}`;
  const corner = (way: 1 | -1) => {
    const turned = `${join([at(c, 153), at(c + way * reach, HEM + 2), at(c, HEM + 4)])}Z`;
    return flat(turned, RED.base) + line(turned, INK, 1.6);
  };
  const { x } = on.spot(c, 118),
    half = side === "front" ? 1 : 0.72;
  const lapel = (way: 1 | -1) => {
    const X = (dx: number) => (x + way * half * dx).toFixed(1);
    return path(
      `M${X(9)} 106L${X(16)} 108Q${X(17.6)} 122 ${X(10)} 131Q${X(6)} 136 ${X(0)} 139L${X(2.6)} 126Z`,
      clothFill(k, way < 0 ? "lapell" : "lapelr", RED, [
        x - 24,
        110,
        x + 24,
        136,
      ]),
      ' stroke-width="1.8"',
    );
  };
  return (
    // Its shirt at the neck.
    path(
      `M${x - 15 * half} 104L${x} 138L${x + 15 * half} 104Z`,
      CREAM.base,
      ' stroke-width="1.6"',
    ) +
    seam(
      [
        [x, 116],
        [x, 136],
      ],
      CREAM,
      1.1,
    ) +
    corner(-1) +
    corner(1) +
    seam(on.down(c, 138, 153), YELLOW, 1.6) +
    [143, 150].map((v) => sewn(button, on.spot(c + 0.045, v))).join("") +
    lapel(-1) +
    lapel(1)
  );
};
const coat = (k: Kit, dir: RedesignView) => {
  const side: Side = dir === "left" ? "side" : "front",
    cut = CUT[side],
    on = ROUND[side];
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  const behind = () =>
    // A half belt with a button at each end, and the vent under it.
    line(on.level(144, -0.42, 0.42), INK, 8) +
    line(on.level(144, -0.42, 0.42), YELLOW.base, 5.4) +
    [-0.36, 0.36].map((u) => sewn(button, on.spot(u, 144))).join("") +
    flat(`M100 151L93 ${HEM + 8}H107Z`, RED.base) +
    line(`M93 ${HEM + 6}L100 151L107 ${HEM + 6}`, INK, 1.7);
  return (
    k.form(
      cut,
      clothFill(k, "coat", YELLOW, [48, 128, 152, 152]),
      (side === "front" ? [-0.8, 0.8] : [0.42, 0.72])
        .map((u, i) =>
          fold(k, `c${i}`, on.down(u, 142, 172), 8, YELLOW, { depth: 0.6 }),
        )
        .join("") +
        (dir === "down" ? loafShoulders(k, YELLOW) : "") +
        fading(k, "far", on.down(0.99, 120, 170), 14, YELLOW.deep, 0.5, true) +
        `<path d="${on.level(HEM - 2)}" fill="none" stroke="${YELLOW.deep}" stroke-width="1.1" stroke-dasharray="2.4 1.8"/>` +
        headShade(k, YELLOW, SHADE) +
        (dir === "up" ? behind() : fronts(k, on, side)),
      { outline },
    ) +
    ends +
    (dir === "up"
      ? k.form(
          "M70 111Q100 121 130 111L132 121Q100 134 68 121Z",
          clothFill(k, "collar", RED, [70, 112, 130, 128]),
          flat("M60 100H140V115H60Z", RED.deep, 0.45),
        )
      : "")
  );
};
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return line(d, INK, 9.6) + line(d, RED.base, 7.4) + line(d, RED.light, 1.2);
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: YELLOW,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: RED, share: 0.16, line: RED.light },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});

/** An enamel badge off the grille of its old car: the sun coming up. */
const sunrise = (k: Kit) => {
  const rays = Array.from({ length: 5 }, (_, i) => {
    const a = Math.PI * (1.1 + i * 0.2);
    return `M${(Math.cos(a) * 4.6).toFixed(1)} ${(3 + Math.sin(a) * 4.6).toFixed(1)}L${(Math.cos(a) * 11).toFixed(1)} ${(3 + Math.sin(a) * 11).toFixed(1)}`;
  }).join("");
  return (
    dot(0, 0, 10.4, 10.4, INK) +
    dot(0, 0, 8.8, 8.8, "#ffe9a8") +
    k.cut(
      flat("M-9 -9H9V9H-9Z", RED.base) +
        line(rays, "#ffd23f", 2.4) +
        dot(0, 3, 4.6, 4.6, "#fff0a8") +
        flat("M-9 3H9V9H-9Z", "#8a3a12") +
        line("M-9 3H9", "#ffe9a8", 1.3),
      "M-7.2 0a7.2 7.2 0 1 0 14.4 0a7.2 7.2 0 1 0 -14.4 0Z",
    ) +
    line("M-5 -4.6Q-3 -6.6 0 -6.8", "#ffffff", 1.3, 0.9)
  );
};
/** A driver's flat cap, its cloth full over the band, its short bill in front. */
const CAP: FullCap = {
  head: "sunbara",
  cloth: YELLOW,
  brow: 66,
  nape: 70,
  top: 40,
  past: 2,
  out: 9,
  broad: 0.86,
  slope: 6,
  worn: (on) =>
    line(bandOf(on, 0), RED.base, 10) + line(bandOf(on, 5), INK, 1.5),
};
const cap = (k: Kit, dir: RedesignView) => {
  const places = placesOf(dir, CAP),
    { edge, middle } = places,
    { top } = CAP;
  return (
    fullCap(k, dir, CAP) +
    capBill(k, dir, places, { cloth: RED, long: 18 }) +
    dot(middle, top, 4, 2.8, INK) +
    dot(middle, top - 0.2, 2.6, 1.6, RED.base) +
    (dir === "up"
      ? ""
      : group(
          sunrise(k),
          dir === "left"
            ? `translate(${edge[0][0] + 9} 54) scale(.72 .94)`
            : `translate(${middle} 54)`,
        ))
  );
};

/**
 * Sunbara "Sunrise Rally": out before dawn in the old open car, in a long dust
 * coat lined in red.
 */
export const SUNBARA: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => coat(k, dir),
      },
      flame: { keep: "", over: (k) => cap(k, dir) },
    };
  },
};
