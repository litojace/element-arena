import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { GOWN, sideOf } from "../garment";
import { skirt } from "../skirt";

const INK = "#1d3328";
const BASALT = fabric("cotton", "#8d8a94", {
    light: "#d8d6de",
    deep: "#4a4754",
  }),
  OCHRE = fabric("cotton", "#e8a23a", { light: "#ffe29a", deep: "#9a4c14" }),
  JADE = fabric("silk", "#2fae7c", { light: "#c4ffdc", deep: "#0d5c4a" }),
  RED = "#c8372f";

// -------------------------------------------------------------- The helmet
/**
 * The close helmet of the great stone heads: a rounded cap, a carved band
 * across the brow, a flap down before each ear.
 */
const Y = 68;
const helmet = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("wombolder", dir, Y).map((x, i) => x + (i ? 1.8 : -1.8)),
    m = (a + b) / 2,
    sag = dir === "left" ? 2 : 3.4;
  const top = 51;
  const shape = `M${a} ${Y}C${a + 1} ${Y - 15} ${m - 26} ${top} ${m} ${top}C${m + 26} ${top} ${b - 1} ${Y - 15} ${b} ${Y}Q${m} ${Y + sag * 2} ${a} ${Y}Z`;
  const band = `M${a} ${Y - 4.6}Q${m} ${Y - 4.6 + sag * 2} ${b} ${Y - 4.6}`;
  /** A flap with its jade spool, before the ear. */
  const flap = (x: number, way: 1 | -1) =>
    k.form(
      `M${x - 6} ${Y - 7}H${x + 6}Q${x + 8} ${Y + 6} ${x + 5} ${Y + 12}Q${x + way} ${Y + 18} ${x - 5} ${Y + 12}Q${x - 8} ${Y + 6} ${x - 6} ${Y - 7}Z`,
      clothFill(k, `flap${way}`, BASALT, [x - 7, Y - 6, x + 7, Y + 12]),
      line(`M${x - 4} ${Y + 1}H${x + 4}`, BASALT.deep, 1.4, 0.8),
    ) +
    dot(x, Y + 7, 5.6, 5.6, INK) +
    dot(x, Y + 7, 4.3, 4.3, JADE.base) +
    dot(x, Y + 7, 1.7, 1.7, JADE.deep) +
    dot(x - 1.6, Y + 5.2, 1.1, 1.1, "#ffffff");
  // A stepped figure and paw prints, as carvers cut them.
  const u = (s: number): Pt => {
    const x = m + ((b - a) / 2) * s;
    return [x, Y - 4.6 + sag * (1 - s * s)];
  };
  const carved = [-0.76, -0.38, 0, 0.38, 0.76]
    .map((s, i) => {
      const [x, y] = u(s);
      return i % 2
        ? line(
            `M${x - 5} ${y + 2}V${y - 0.6}H${x - 2}V${y - 2.6}H${x + 2}V${y - 0.6}H${x + 5}V${y + 2}`,
            "#fff0cc",
            1.5,
          )
        : dot(x, y, 2.6, 2.6, "#fff0cc") + dot(x, y, 1, 1, RED);
    })
    .join("");
  return `<g data-hat="worn">${
    k.form(
      shape,
      clothFill(k, "helmet", BASALT, [a, 52, b, Y]),
      // Pecked stone, not polished.
      (
        [
          [-0.5, 58],
          [-0.3, 55],
          [0.12, 57],
          [0.46, 55.4],
          [0.6, 59],
        ] as const
      )
        .map(([s, y]) =>
          dot(m + (s * (b - a)) / 2, y, 1.3, 0.9, BASALT.deep, 0.6),
        )
        .join("") +
        line(band, BASALT.deep, 11.4) +
        line(band, RED, 9.4) +
        carved,
    ) +
    (dir === "left"
      ? flap(b - 25, 1)
      : dir === "down"
        ? flap(a - 3, 1) + flap(b + 3, -1)
        : "")
  }</g>`;
};

// ------------------------------------------------------------- The clothes
/** Jade beads in rows round the neck. */
const collar = (on: Drape, dir: RedesignView) =>
  [115, 121, 127]
    .map((v, row) => {
      const count = 11 + row * 2;
      return Array.from({ length: count }, (_, i) => {
        const { x, y, narrow } = on.spot(-0.94 + (1.88 * i) / (count - 1), v);
        const r = row === 2 ? 3.5 : 3;
        const tone = (i + row) % 3 ? JADE.base : "#8ce8bd";
        return (
          dot(x, y, (r + 1) * Math.max(0.5, narrow), r + 1, INK) +
          dot(x, y, r * Math.max(0.5, narrow), r, tone) +
          dot(x - 0.8, y - 1, 0.8, 0.8, "#ffffff", 0.9)
        );
      }).join("");
    })
    .join("") +
  (dir === "up"
    ? ""
    : sewn(
        path(
          "M-6 -5H6V3Q6 9 0 9Q-6 9 -6 3Z",
          JADE.base,
          ' stroke-width="1.8"',
        ) +
          line("M-3 0Q0 -3 3 0M-2.6 4H2.6", JADE.deep, 1.3) +
          dot(-3.4, -2.6, 0.9, 0.9, "#ffffff"),
        on.spot(dir === "left" ? -0.46 : 0, 134),
      ));
/** The player's yoke: a padded hoop at the hips, bound with cord. */
const yoke = (on: Drape) => {
  const V = 141;
  return (
    line(on.level(V), INK, 15) +
    line(on.level(V), "#9a5a2c", 12) +
    line(on.level(V - 2.6), "#e0a064", 4) +
    line(on.level(V - 4), "#ffe0b0", 1.1, 0.8) +
    [-0.8, -0.48, 0.48, 0.8]
      .map((s) => {
        const p = on.spot(s, V);
        const d = `M${p.x} ${p.y - 6.4}V${p.y + 6.4}`;
        return line(d, INK, 5.4) + line(d, "#fff0cc", 3.4);
      })
      .join("")
  );
};
const clothes = (k: Kit, dir: RedesignView) => {
  const on = GOWN.on[sideOf(dir)];
  return (
    skirt(k, dir, {
      cloth: OCHRE,
      waist: 140,
      hem: 163,
      flare: 7,
      sewnOn: (_, round) =>
        line(round.level(158), RED, 3.4) +
        line(round.level(154.4), "#fff0cc", 1.2),
    }) +
    yoke(on) +
    collar(on, dir)
  );
};
/** A solid ball of rubber, wound from strips. */
const ball = () =>
  dot(0, 0, 13, 13, INK) +
  dot(0, 0, 11.4, 11.4, "#4a3a44") +
  dot(-2.4, -3, 7.6, 7, "#75606c") +
  line(
    "M-10 -3Q0 -9 10 -3M-10.6 3Q0 -2 10.6 3M-4 -10Q2 0 -3 10.6",
    "#2c2029",
    1.6,
    0.8,
  ) +
  dot(-4.6, -6, 2.2, 1.7, "#ffffff", 0.8);
const BALL: Record<RedesignView, Pt> = {
  down: [52, 153],
  left: [57, 149],
  up: [148, 153],
};
const carried = ({ armsDir, arms }: TailorView) =>
  arms === "raised"
    ? {}
    : {
        [armsDir === "up" ? "armR" : "armL"]: {
          under: () =>
            heldUp(
              slungProp(
                "ball",
                group(ball(), `translate(${BALL[armsDir].join(" ")})`),
              ),
            ),
        },
      };
/**
 * Wombolder "Olmeca": a player of the oldest ball game, in a helmet like the
 * great stone heads', a hip yoke and beads of jade.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => ({
    ...carried(view),
    body: { over: (k) => clothes(k, view.dir) },
    // On the head, so the ears come out through it.
    head: { over: (k) => helmet(k, view.dir) },
    flame: { keep: "" },
  }),
};
