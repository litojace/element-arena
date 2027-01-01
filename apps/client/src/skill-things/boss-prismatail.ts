/**
 * Prismell's attacks (boss-skills/prismell): clear cut glass on a gilt foot,
 * white light going in and every color coming out.
 */
import {
  attack,
  type AttackTiles,
  cut,
  type Matter,
  run,
  spot,
} from "./boss-parts";
import {
  at,
  band,
  contact,
  far,
  glow,
  lin,
  oval,
  path,
  sky,
  solid,
  stroke,
} from "./paint";

const GLASS: Matter = {
  tones: ["#ffffff", "#d3cbee", "#8c80ba"],
  edge: "#3f3270",
};
const SMOKE: Matter = {
  tones: ["#8d86b0", "#4c4670", "#211d3b"],
  edge: "#0f0c20",
};
const ROSE: Matter = {
  tones: ["#ffd3ea", "#f57ab6", "#a92f76"],
  edge: "#571541",
};
const GILT = ["#ffeaa6", "#eeb544", "#a8691e"];
const GILT_EDGE = "#583008";
/** The light's colors, in its own order. */
const COLORS = [
  "#ff5c6c",
  "#ff9f3e",
  "#ffe04e",
  "#58d87c",
  "#4aa6ff",
  "#a673f4",
];

/** Its hall: tall mirrors behind, a polished floor. */
const hall = (x = 14, line = 48) =>
  sky(["#73609e", "#483a78", "#251d49"], "#ffd7f3", x, 8, 0.6) +
  far(
    `M4 ${line}V10L9 5L14 10V${line}ZM50 ${line}V10L55 5L60 10V${line}Z`,
    "#7a68a8",
    "#4d3f80",
  ) +
  far(`M-2 ${line}H66V66H-2Z`, "#7c6cac", "#3a2f66");

/** A cut gem hanging by its point: `r` half as tall, its middle at (0, 0). */
const gem = (r: number, tone = GLASS) => {
  const p = (x: number, y: number) => `${x * r} ${y * r}`;
  return cut(
    `M${p(0, -1)}L${p(0.62, -0.42)}L${p(0.62, 0.1)}L${p(0, 1)}L${p(-0.62, 0.1)}L${p(-0.62, -0.42)}Z`,
    tone,
    [
      [
        `M${p(0, -1)}L${p(-0.62, -0.42)}L${p(-0.62, 0.1)}L${p(-0.2, 0)}Z`,
        tone.tones[0],
      ],
      [`M${p(0, -1)}L${p(-0.2, 0)}L${p(0, 1)}L${p(0.3, 0)}Z`, tone.tones[1]],
      [
        `M${p(0, -1)}L${p(0.62, -0.42)}L${p(0.62, 0.1)}L${p(0, 1)}L${p(0.3, 0)}Z`,
        tone.tones[2],
      ],
    ],
    1.1,
  );
};

/** Its mirror ball, `r` big: small panes in rows, a few in color. */
const ball = (x: number, y: number, r: number) => {
  const rows = [-0.72, -0.36, 0, 0.36, 0.72];
  const seams =
    rows
      .map(
        (h) =>
          `M${x - r} ${y + h * r}Q${x} ${y + (h + 0.16) * r} ${x + r} ${y + h * r}`,
      )
      .join("") +
    [-0.75, -0.4, 0, 0.4, 0.75]
      .map(
        (h) =>
          `M${x + h * r * 0.35} ${y - r}Q${x + h * r * 1.5} ${y} ${x + h * r * 0.35} ${y + r}`,
      )
      .join("");
  const pane = (px: number, py: number, color: string) =>
    path(
      `M${x + px * r} ${y + py * r}h${r * 0.3}v${r * 0.32}h${-r * 0.3}Z`,
      color,
    );
  return solid(oval(x, y, r), lin(["#ffffff", "#c3b5ea", "#6d5ca6"]), {
    edge: GLASS.edge,
    w: 1.3,
    on:
      pane(-0.62, -0.3, "#ffb3dc") +
      pane(0.06, -0.66, "#a8e4ff") +
      pane(0.42, -0.28, "#ffe48c") +
      pane(-0.26, 0.1, "#fff") +
      pane(0.14, 0.44, "#f59ad0") +
      pane(-0.56, 0.42, "#9ad0ff") +
      stroke(seams, "#5f4e96", 0.9),
  });
};

/** One feather of glass, its quill at (0, 0), pointing up. */
const feather = (tall: number, color: string) =>
  solid(
    `M-1.5 0C-7 ${-tall * 0.4} -7.5 ${-tall * 0.82} 0 ${-tall}C7.5 ${-tall * 0.82} 7 ${-tall * 0.4} 1.5 0Z`,
    lin(["#ffffff", color], [0, 0, 1, 0.5]),
    {
      edge: GLASS.edge,
      w: 1,
      on:
        path(
          `M0 0V${-tall}C7.5 ${-tall * 0.82} 7 ${-tall * 0.4} 1.5 0Z`,
          GLASS.edge,
          'opacity=".2"',
        ) + stroke(`M0 -4V${-tall * 0.84}`, "#fff", 1.1),
    },
  );

/** An oval hand mirror's glass in a gilt frame. */
const mirror = () =>
  solid("M-10 -15L0 -21L10 -15V15L0 21L-10 15Z", lin(GILT), {
    edge: GILT_EDGE,
    w: 1.2,
  }) +
  solid(
    "M-6.5 -13L0 -16.8L6.5 -13V13L0 16.8L-6.5 13Z",
    lin(["#ffffff", "#c9d6f6", "#8f8ed0"]),
    {
      edge: "#5b4a94",
      w: 0.8,
      on: path("M-8 4L6 -16H12L-8 12Z", "#fff", 'opacity=".8"'),
    },
  );

/** A smoked pane, tall and pointed, its foot at (x, y). */
const pane = (x: number, y: number, wide: number, tall: number, lean: number) =>
  at(
    x,
    y,
    lean,
    1,
    cut(
      `M${-wide / 2} 0V${-tall * 0.82}L0 ${-tall}L${wide / 2} ${-tall * 0.82}V0L0 3Z`,
      SMOKE,
      [
        [
          `M${-wide / 2} 0V${-tall * 0.82}L0 ${-tall}L${-wide * 0.1} ${-tall * 0.7}V2Z`,
          "#7a7399",
        ],
        [
          `M${wide / 2} 0V${-tall * 0.82}L0 ${-tall}L${-wide * 0.1} ${-tall * 0.7}V2Z`,
          "#38325a",
        ],
      ],
      1.1,
    ),
  );

export const PRISMELL: AttackTiles = {
  // White light in at a glass prism, six colors out.
  "prism-lance": attack(
    "light",
    () => hall(12, 52),
    () => {
      const beam = COLORS.map((color, i) => {
        const [top, foot] = [25 + i * 3, 12 + i * 8.4];
        return path(
          `M38 ${top}L68 ${foot}V${foot + 8.6}L38 ${top + 3.1}Z`,
          color,
        );
      }).join("");
      return (
        contact(28, 55, 19, 3.4) +
        stroke("M-3 47L20 36", "#8d7fc0", 6.4) +
        stroke("M-3 47L20 36", "#ffffff", 4) +
        beam +
        cut(
          "M28 8L49 50H7Z",
          GLASS,
          [
            ["M28 8L7 50L24 43Z", "#ffffff"],
            ["M28 8L24 43L49 50Z", "#c2b6e6"],
            ["M24 43L7 50H49Z", "#9486c4"],
          ],
          1.4,
        ) +
        stroke("M20 36L36 33", "#ffffff", 3.4, 'opacity=".85"') +
        solid("M4 49.5H52V55H4Z", lin(GILT), { edge: GILT_EDGE, w: 1.1 })
      );
    },
  ),
  // Six glass feathers, open.
  "fan-display": attack(
    "light",
    () => hall(50, 54),
    () =>
      contact(32, 58, 14, 3) +
      COLORS.map((color, i) =>
        at(32, 50, -72 + i * 28.8, 1, feather(i % 5 ? 39 : 30, color)),
      ).join("") +
      solid(oval(32, 50, 5), lin(GILT), { edge: GILT_EDGE, w: 1.1 }),
  ),
  // Light bursting off its mirror ball in six arms.
  glare: attack(
    "light",
    () => hall(32, 60),
    () => {
      const star = `M${Array.from({ length: 12 }, (_, i) => spot(32, 32, i % 2 ? 12 : 30, i * 30 - 90).join(" ")).join("L")}Z`;
      return (
        glow(32, 32, 30, "#fff3c0", 0.9) +
        solid(star, lin(["#ffffff", "#fff3b8", "#ffd35e"]), {
          edge: "#8a5a1c",
          w: 1.2,
        }) +
        ball(32, 32, 14)
      );
    },
  ),
  // One beam, turned by a mirror.
  refraction: attack(
    "light",
    () => hall(50, 52),
    () => {
      const way = "M-3 16L41 33L10 66";
      return (
        stroke(way, "#571541", 9.4) +
        stroke(way, "#f5559f", 7) +
        stroke(way, "#ffe3f1", 2.6) +
        at(46, 32, -8, 1.22, mirror()) +
        path(
          "M39 25L41 30.5L46.5 32.5L41 34.5L39 40L37 34.5L31.5 32.5L37 30.5Z",
          "#fff",
        )
      );
    },
  ),
  // A necklace of gems, let go.
  "halo-crush": attack(
    "light",
    () => hall(14, 54),
    () => {
      const string = "M3 -5C8 25 20 35 32 35S56 25 61 -5";
      return (
        stroke(string, GILT_EDGE, 4.2) +
        stroke(string, "#ffd768", 2.2) +
        at(8.5, 20, 14, 1, gem(8.4)) +
        at(55.5, 20, -14, 1, gem(8.4)) +
        at(18.5, 36, 8, 1, gem(10.4)) +
        at(45.5, 36, -8, 1, gem(10.4)) +
        at(32, 46, 0, 1, gem(15, ROSE))
      );
    },
  ),
  // A rainbow standing over its ball.
  "light-relay": attack(
    "light",
    () => hall(32, 50),
    () =>
      contact(32, 57, 26, 4) +
      path(
        band(run(24, (t) => [...spot(32, 50, 22, -180 + t * 180), 21])),
        GLASS.edge,
      ) +
      COLORS.map((color, i) =>
        path(
          band(
            run(24, (t) => [
              ...spot(32, 50, 30 - i * 3.2, -180 + t * 180),
              3.5,
            ]),
          ),
          color,
        ),
      ).join("") +
      ball(32, 46, 11),
  ),
  // A moon of black glass across the sun.
  eclipse: attack(
    "light",
    () => sky(["#5d3b78", "#33234f", "#150f2a"], "#ffb85c", 32, 32, 0.9),
    () => {
      const rays = `M${Array.from({ length: 24 }, (_, i) => spot(32, 32, i % 2 ? 22 : i % 4 ? 26 : 30, i * 15).join(" ")).join("L")}Z`;
      return (
        solid(rays, lin(["#fff6c0", "#ffc94a", "#f08a2c"]), {
          edge: "#7a3512",
          w: 1.2,
        }) +
        path(oval(32, 32, 20.5), "#fffbe4") +
        cut(
          oval(35, 34, 18),
          SMOKE,
          [
            ["M18 26L30 20L36 32L26 40L16 36Z", "#6a6390"],
            ["M30 20L44 15L54 24L36 32Z", "#4c4670"],
            ["M26 40L36 32L46 42L36 54L22 50Z", "#342e55"],
            ["M36 32L56 24V44L46 42Z", "#262143"],
            ["M46 42L56 40V56H36Z", "#17132c"],
          ],
          1.3,
        )
      );
    },
  ),
  // A cage of smoked glass; one pane has cleared.
  "umbral-prism": attack(
    "light",
    () => hall(32, 48),
    () =>
      contact(32, 57, 25, 4.4) +
      pane(24, 47, 11, 36, -4) +
      pane(40, 47, 11, 36, 4) +
      glow(32, 38, 15, "#ffb8ec", 1) +
      at(32, 39, 0, 1, gem(9.5, ROSE)) +
      pane(11.5, 53, 12, 41, -7) +
      pane(52.5, 53, 12, 41, 7) +
      pane(23, 58, 11.5, 21, -2) +
      pane(41, 58, 11.5, 21, 2),
  ),
};
