import {
  dot,
  flat,
  group,
  line,
  mirrored,
} from "../../../../champion-redesign/kit";
import { livingLight } from "../../glow";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import {
  beads,
  gloss,
  goldLine,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { constellation, spark, STARLIGHT } from "../../vestment/stars";
import { INK, SKY, WARE } from "./ware";

/**
 * A star chart for a hat: a round table of the sky, set flat on the head like
 * a brim, the ears through it, a small observatory's dome in the middle. The
 * moon from its brow stands on the dome and glows in place of a halo.
 */
const X = 100,
  Y = 57,
  RX = 57,
  RY = 16.5;
const ring = (rx: number, ry: number, y = Y) =>
  `M${X - rx} ${y}A${rx} ${ry} 0 1 1 ${X + rx} ${y}A${rx} ${ry} 0 1 1 ${X - rx} ${y}Z`;
/** A point of the disc: how far round from its near edge, how far out. */
const on = (degrees: number, share: number) => {
  const a = (degrees * Math.PI) / 180;
  return [
    +(X + Math.sin(a) * RX * share).toFixed(1),
    +(Y + Math.cos(a) * RY * share).toFixed(1),
  ] as const;
};
const TICKS = Array.from({ length: 24 }, (_, i) => {
  const [a, b] = on(i * 15, 0.99),
    [c, d] = on(i * 15, i % 3 ? 0.93 : 0.86);
  return `M${a} ${b}L${c} ${d}`;
}).join("");
const NEAR = [
  [-62, 0.52, 2.4],
  [-44, 0.64, 3.4],
  [-26, 0.52, 2.6],
  [-10, 0.66, 3.4],
  [12, 0.56, 2.6],
  [30, 0.64, 3.8],
  [50, 0.52, 2.6],
  [66, 0.62, 3],
] as const;
const disc = (k: Kit, name: string) =>
  // Its edge, a turned rim of white ware under the enamel.
  tile(
    k,
    `${name}e`,
    `M${X - RX} ${Y}V${Y + 4}A${RX} ${RY} 0 0 0 ${X + RX} ${Y + 4}V${Y}Z`,
    WARE,
    { span: [X - RX, Y, X + RX, Y + 10], rim: 1 },
  ) +
  tile(k, name, ring(RX, RY), WARE, {
    span: [56, 46, 146, 72],
    rim: 1.3,
    inner:
      line(TICKS, WARE.pool, 1.3, 0.8) +
      flat(
        ring(RX * 0.85, RY * 0.85),
        k.linear(
          `${name}s`,
          [56, 46, 144, 70],
          [
            [0, SKY.white],
            [1, SKY.shade],
          ],
        ),
      ) +
      goldLine(ring(RX * 0.85, RY * 0.85), 1.2) +
      constellation(
        NEAR.map(([a, share, r]) => {
          const [x, y] = on(a, share);
          return [x, y, r] as const;
        }),
      ),
  });
/** Where the ears come up: all that is nearer lies over them. */
const SLOT = 49;
const CLIP = `M30 ${SLOT}H170V90H30Z`;
const COLLARS = "M66 48Q79 57 95 48M106 48Q119 57 133 48";
const near = (k: Kit) => {
  return k.cut(disc(k, "near"), CLIP) + goldLine(COLLARS, 2);
};
const DOME = "M82 60Q80 34 100 30Q120 34 118 60Q100 67 82 60Z";
const dome = (k: Kit, dir: TailorView["dir"]) =>
  tile(k, "dome", DOME, WARE, {
    span: [84, 34, 116, 62],
    colored: true,
    rim: 1.3,
    inner:
      goldLine("M100 30Q90 42 90 63M100 30Q110 42 110 63", 1.2) +
      gloss("M86 48Q88 39 94 35.6", 2.2),
  }) +
  goldLine("M82 59Q100 66.4 118 59", 2.2) +
  goldwork(
    k,
    "knob",
    "M96.6 28A3.6 3.6 0 1 1 103.4 28A3.6 3.6 0 1 1 96.6 28Z",
    [96, 24, 104, 32],
  ) +
  (dir === "up"
    ? // The slit it looks at the sky through, a star just in it.
      flat("M95 60V44Q95 37 100 37Q105 37 105 44V60Q100 62 95 60Z", INK) +
      spark(100, 48, 4.4)
    : "");
/** Its own moon (plush/astrabun.ts), a size larger, on the dome. */
const MOON =
  "M4 -14.4Q-10.4 -12.6 -10.4 0Q-9.4 13 7.4 13Q-3.4 7.6 -3.4 -1Q-3.4 -9 4 -14.4Z";
const moon = (stage: number) =>
  livingLight(
    line(MOON, INK, 4.6) +
      line(MOON, "#ffd24a", 1.8) +
      flat(MOON, "#fff6cf") +
      (stage < 2 ? "" : spark(5.4, -1, 4.8, "#ffffff")),
    STARLIGHT,
  );
/** From Stage II, the planets on their own ring over the edge of the chart. */
const planets = (k: Kit) =>
  (
    [
      [-58, 5, "#ffb27a"],
      [-20, 3.8, "#bfe6ff"],
      [24, 4.4, WARE.glaze],
      [62, 5.4, "#ffe08a"],
    ] as const
  )
    .map(([a, r, color], i) => {
      const [x, y] = on(a, 1.02);
      return group(
        k.form(
          `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`,
          k.radial(
            `pl${i}`,
            [-r * 0.4, -r * 0.4, r * 1.7],
            [
              [0, "#ffffff"],
              [0.45, color],
              [1, INK],
            ],
          ),
          i === 3 ? "" : dot(-r * 0.3, -r * 0.4, r * 0.24, r * 0.24, "#ffffff"),
        ) +
          (i === 3
            ? goldLine(`M${-r - 3.4} 1.6Q0 4.6 ${r + 3.4} -1.6`, 1.4)
            : ""),
        `translate(${x} ${y + 2})`,
      );
    })
    .join("");
/** From Stage III, a cord of beads hangs from each end of the chart. */
const cords = () => {
  const one =
    goldLine("M154 62V86", 1.2) +
    beads(
      [
        [154, 68],
        [154, 75],
        [154, 82],
      ],
      2,
    ) +
    group(spark(0, 0, 8.4, INK) + spark(0, 0, 6.2), "translate(154 93)");
  return one + mirrored(one);
};
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => ({
  earFar: { under: (k) => disc(k, "far") },
  head: {
    over: (k) =>
      near(k) +
      dome(k, dir) +
      (dir === "up"
        ? ""
        : group(
            moon(stage),
            `translate(${dir === "left" ? 96 : 100} 50) scale(.92)`,
          )) +
      (stage < 2 ? "" : planets(k)) +
      (stage < 3 ? "" : cords()),
  },
  flame: { keep: "" },
});
