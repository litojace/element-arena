import {
  dot,
  group,
  line,
  path,
  type Pt,
  type SpinePoint,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { closedOn } from "../../closed-paw";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import { trousersOf, seatOf } from "../../trousers";
import type {
  Kit,
  TailoredCostume,
  TailoredLayer,
  TailorView,
} from "../../types";
import { garment, SHIRT, sideOf } from "../garment";
import { leanOf, stood, type Stick } from "../held";

const INK = "#4a1040";
const TEAL = fabric("cotton", "#1fb8ae", { light: "#a0fff0", deep: "#0c5a70" });
/** Papel de china, row under row. */
const PAPERS = [
  "#1fb8ae",
  "#ffd23c",
  "#8f55e6",
  "#ff8a24",
  "#1fb8ae",
  "#ffd23c",
];
const DEEP: Record<string, string> = {
  "#1fb8ae": "#0c6a78",
  "#ffd23c": "#c97a10",
  "#8f55e6": "#4d2496",
  "#ff8a24": "#b8440c",
  "#ff5fa8": "#a81c66",
};

/** One strip of tissue paper round it, its lower edge cut into a fringe. */
const fringe = (on: Drape, v: number, tall: number, color: string) => {
  const count = 22;
  const edge = Array.from({ length: count + 1 }, (_, i) => {
    const { x, y } = on.spot(-1 + (2 * i) / count, v + tall);
    return `${x.toFixed(1)} ${(y + (i % 2 ? 2.4 : -0.6)).toFixed(1)}`;
  });
  const cuts = Array.from({ length: count / 2 }, (_, i) => {
    const u = -1 + (2 * (i * 2)) / count,
      a = on.spot(u, v + tall * 0.45),
      b = on.spot(u, v + tall - 0.6);
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }).join("");
  const top = on.level(v);
  const shape = `${top}L${[...edge].reverse().join("L")}Z`;
  return (
    group(path(shape, DEEP[color], ' stroke="none"'), "translate(0 1.6)") +
    path(shape, color, ' stroke="none"') +
    line(cuts, DEEP[color], 1, 0.6) +
    line(on.level(v + 1.6, -0.95, 0.5), "#ffffff", 1, 0.45)
  );
};
const poncho = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    seatOf(k, dir, TEAL) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: TEAL,
      ink: INK,
      folds: [],
      // The lowest strip first: each lies on the one under it.
      sewnOn: () =>
        [...PAPERS]
          .map((color, i) => fringe(on, 108 + i * 8.4, 8.4, color))
          .reverse()
          .join(""),
    })
  );
};
/** The same strips round the arm. */
const strips = (spots: readonly SpinePoint[]) =>
  [2, 4, 6, 8]
    .map((i, n) => {
      const { x, y, half, dx, dy } = spots[i],
        w = half + 5;
      const color = PAPERS[(n + 1) % PAPERS.length];
      const d = `M${(x - dy * w).toFixed(1)} ${(y + dx * w).toFixed(1)}L${(x + dy * w).toFixed(1)} ${(y - dx * w).toFixed(1)}`;
      return (
        line(d, DEEP[color], 7.4) +
        line(d, color, 5.6) +
        `<path d="${d}" fill="none" stroke="${DEEP[color]}" stroke-width="5" stroke-dasharray=".8 2.4" opacity=".5"/>`
      );
    })
    .join("");
const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = pairOfSleeves(
  { fabric: TEAL, ink: INK, ease: [2.6, 3.4, 4.6], worn: strips },
  {
    front: endingAt(hold!, 0.58),
    left: endingAt(front, 0.64),
    near: endingAt(holdSide!, 0.64),
  },
);

// ---------------------------------------------------------------- The star
/**
 * The star itself, sitting on its brow band between the ears: a papered ball
 * with a cone each way, tassels at the tips. Five cones are seen, a number of
 * ours: the seven of tradition stand for sins.
 */
const RING: TiltedRing = {
  head: "astrabun",
  brow: 65,
  nape: 70,
  tall: 5,
  thick: 1.2,
};
/** From (0, 0) at its foot, pointing up. */
const cone = (color: string, tip: string) => {
  const half = (y: number) => 7.6 * (1 + y / 25);
  const row = (y: number, c: string) =>
    path(
      `M${-half(y)} ${y}H${half(y)}L${half(y - 5)} ${y - 5}H${-half(y - 5)}Z`,
      c,
      ' stroke="none"',
    );
  const tassel = "M0 -24Q-5 -27 -8 -24M0 -24Q0 -30 -1 -33M0 -24Q5 -28 8 -25";
  return (
    line(tassel, INK, 4.2) +
    line(tassel, tip, 2.4) +
    path("M-7.6 2L0 -25L7.6 2Z", color) +
    row(-5, tip) +
    row(-14, "#ffffff") +
    line("M-4.8 -2L-1.6 -15", "#ffffff", 1.2, 0.6)
  );
};
const CONES = [
  [-84, "#ffd23c", "#ff5fa8"],
  [84, "#8f55e6", "#ffd23c"],
  [-42, "#1fb8ae", "#ffd23c"],
  [42, "#ff8a24", "#1fb8ae"],
  [0, "#ffd23c", "#ff5fa8"],
] as const;
const BALL = { y: 45, r: 15 };
const star = (k: Kit, dir: RedesignView) => {
  // From behind, each cone is on the other side of the picture.
  const way = dir === "up" ? -1 : 1;
  const x = dir === "left" ? 98 : 100,
    { y, r } = BALL;
  const d = `M${ringEdges(
    RING,
    dir,
  )(0.5)
    .map((at) => at.map((n) => n.toFixed(1)).join(" "))
    .join("L")}`;
  /** Fringed paper round the ball, a row lower each time. */
  const rows = [
    [-7, "#ffd23c"],
    [0, "#1fb8ae"],
    [7, "#8f55e6"],
  ] as const;
  return (
    line(d, INK, 8) +
    line(d, "#ff5fa8", 5.6) +
    `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="1 4"/>` +
    group(
      CONES.map(([turn, color, tip]) =>
        group(
          cone(color, tip),
          `translate(${x} ${y}) rotate(${turn * way}) translate(0 ${-r + 2})`,
        ),
      ).join("") +
        k.form(
          `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`,
          k.radial(
            "ball",
            [x - 5, y - 6, r * 1.7],
            [
              [0, "#ffb0d6"],
              [0.5, "#ff5fa8"],
              [1, "#a81c66"],
            ],
          ),
          rows
            .map(([dy, c]) => {
              const round = `M${x - r - 1} ${y + dy - 2}Q${x} ${y + dy + 5} ${x + r + 1} ${y + dy - 2}`;
              return (
                line(round, c, 4.4) +
                `<path d="${round}" fill="none" stroke="${DEEP[c]}" stroke-width="4" stroke-dasharray=".8 2.4" opacity=".55"/>`
              );
            })
            .join("") + dot(x - 6, y - 8, 3, 2.2, "#ffffff", 0.7),
        ),
      `translate(${x} 60) scale(.82) translate(${-x} -60)`,
    )
  );
};

// --------------------------------------------------------------- The stick
/** For the paw that held its mallet. */
const STICK: Record<RedesignView, Stick> = {
  down: { foot: [129.2, 165.5], top: [171.2, 84.5] },
  left: { foot: [111, 152], top: [33, 122] },
  // Its arm is mirrored from behind (REAR_ARMS_MIRRORED).
  up: { foot: [129.2, 165.5], top: [171.2, 84.5] },
};
const stick = (dir: RedesignView) =>
  stood(STICK[dir], (long) => {
    const pole = `M0 0V${-long}`;
    const wound = Array.from({ length: 9 }, (_, i) => {
      const y = -8 - i * ((long - 12) / 9);
      return `M-3 ${y.toFixed(1)}L3 ${(y - 5).toFixed(1)}`;
    });
    const streamer = (way: 1 | -1, color: string, far: number) =>
      line(
        `M0 ${-long + 2}Q${way * far} ${-long - 6} ${way * (far + 3)} ${-long + 9}Q${way * (far - 2)} ${-long + 15} ${way * (far + 2)} ${-long + 22}`,
        INK,
        4.6,
      ) +
      line(
        `M0 ${-long + 2}Q${way * far} ${-long - 6} ${way * (far + 3)} ${-long + 9}Q${way * (far - 2)} ${-long + 15} ${way * (far + 2)} ${-long + 22}`,
        color,
        2.8,
      );
    return (
      streamer(-1, "#1fb8ae", 9) +
      streamer(1, "#ffd23c", 9) +
      streamer(1, "#8f55e6", 14) +
      line(pole, INK, 8.6) +
      line(pole, "#ffffff", 6) +
      line(wound.join(""), "#ff5fa8", 3.6) +
      dot(0, -long, 6.6, 6.6, INK) +
      dot(0, -long, 5.2, 5.2, "#ff8a24") +
      dot(-1.6, -long - 1.6, 1.5, 1.5, "#ffffff", 0.85)
    );
  });

/** Its white mitt closed on the stick, at rest; a raised one swings it. */
const MITT = { lit: "#ffffff", mid: "#fdeefa", deep: "#e6bfe4", ink: INK };
const GRIP: Record<RedesignView, { at: Pt; wrist: Pt }> = {
  down: { at: [138.6, 147.5], wrist: [135, 137.5] },
  left: { at: [99.6, 147.6], wrist: [105, 137] },
  up: { at: [138.6, 147.5], wrist: [135, 137.5] },
};
const inMallet = (
  { dir, arms }: TailorView,
  sleeve: TailoredLayer | undefined,
): TailoredLayer => {
  if (arms === "raised") return { ...sleeve, under: () => stick(dir) };
  const paw = closedOn(
    { dir, arm: "armR" },
    {
      fur: MITT,
      ...GRIP[dir],
      lean: leanOf(STICK[dir]),
    },
    () => stick(dir),
  );
  return {
    ...paw,
    under: (k) => paw.under!(k) + (paw.over?.(k) ?? ""),
    over: sleeve?.over,
  };
};

/**
 * Astrabun "Piñata": a star piñata come to life, tissue paper in fringes from
 * the neck down, with the ribboned stick of the party in its paw.
 */
export const ASTRABUN: TailoredCostume = {
  heldOff: true,
  earThrough: false,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...trousersOf(dir, TEAL),
      ...worn,
      armR: inMallet(view, worn.armR),
      body: { over: (k) => poncho(k, dir) },
      flame: { keep: "", over: (k) => star(k, dir) },
    };
  },
};
