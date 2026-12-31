/**
 * Cragmuff's attacks (boss-skills/cragmuff), each a thing of its court: its own
 * golden horns and hooves, sandstone, and the amber heat under the floor.
 */
import {
  attack,
  type AttackTiles,
  cut,
  type Matter,
  run,
  spot,
  streaks,
} from "./boss-parts";
import { egg } from "./emblems";
import {
  at,
  band,
  contact,
  far,
  glow,
  lin,
  path,
  sky,
  solid,
  stroke,
} from "./paint";

const STONE: Matter = {
  tones: ["#f3dcae", "#cda572", "#8d6340"],
  edge: "#3f2413",
};
const [LIT, OWN, SHADE] = STONE.tones;
const DEEP = "#65432b";
const HOT = ["#fff3b0", "#ffb52e", "#f0681a"];
const GOLD = ["#ffe39a", "#f2a734", "#b9661a"];

/** Its court in the afternoon: a low wall and broken pillars far behind. */
const court = (line = 46, x = 14) =>
  sky(["#7ba3b0", "#7d7a72", "#4c382f"], "#ffe7b4", x, 4, 0.7) +
  far(
    `M-2 ${line - 10}H7V${line - 17}H13V${line - 8}H50V${line - 20}H57V${line - 12}H66V66H-2Z`,
    "#8c7a68",
    "#5a4538",
  ) +
  far(`M-2 ${line}H66V66H-2Z`, "#a5825c", "#4f3626");
/** Its floor seen from above. */
const floor = () =>
  sky(["#a98660", "#7c5b40", "#48301f"], "#ffe7b4", 14, 6, 0.45) +
  stroke(
    "M-2 15H66M-2 34H66M-2 52H66M14 -2V15M40 -2V15M26 15V34M54 15V34M10 34V52M44 34V52M28 52V66",
    "#4a3122",
    1.2,
    'opacity=".5"',
  );

/** One of its horns, from its brow out, round and forward, the tip outward. */
const HORN = run(36, (t) => {
  const [x, y] = spot(14.5, 0, 15.5 - 5.5 * t, -165 + t * 395);
  return [x + 6 * t ** 3, y + 3 * t, 14.5 - 11.5 * t ** 1.1];
});
const horn = () =>
  solid(band(HORN), lin(GOLD, [0.1, 0, 0.8, 1]), {
    edge: "#5a2a08",
    w: 1.3,
    on: HORN.flatMap(([x, y, wide], i) => {
      const next = HORN[i + 1];
      if (i % 4 !== 2 || !next) return [];
      const [dx, dy] = [next[0] - x, next[1] - y],
        half = wide * 0.56,
        long = Math.hypot(dx, dy) || 1,
        [nx, ny] = [(-dy / long) * half, (dx / long) * half];
      return stroke(
        `M${x + nx} ${y + ny}Q${x + dx * 1.4} ${y + dy * 1.4} ${x - nx} ${y - ny}`,
        "#8a4710",
        1.4,
      );
    }).join(""),
  });
/** The wool between them. */
const tuft = () =>
  solid(
    "M-9 4C-14 3 -15 -4 -11 -7C-12 -13 -5 -16 -2 -13C1 -17 8 -15 9 -10C14 -9 14 -2 10 0C11 5 6 8 3 6C0 10 -7 9 -9 4Z",
    lin(["#fff6de", "#ecd6ad", "#bf9b6e"]),
    {
      edge: "#5b3d24",
      w: 1.3,
      on: stroke(
        "M-6 -7C-3 -10 1 -8 0 -4M4 -8C8 -8 8 -3 5 -2M-6 1C-3 -1 1 1 0 4",
        "#bf9b6e",
        1.4,
      ),
    },
  );

/** Its lowered head: a broad brow, a blunt nose, its own stern eyes. */
const brow = () =>
  solid(
    "M18 22C24 16 40 16 46 22C48 31 45 39 42.5 46C41 54 37 59 32 59C27 59 23 54 21.5 46C19 39 16 31 18 22Z",
    lin(["#8f6a5c", "#6b4a42", "#452c2a"]),
    { edge: "#22110d", w: 1.3 },
  ) +
  eye() +
  `<g transform="translate(64 0) scale(-1 1)">${eye()}</g>`;
/** The left one, under a heavy brow that slopes to the nose. */
const eye = () => {
  const lid =
    "M21 36C24 35.5 28 37 30.5 39.5C31 45 29 48 26 48C22.5 48 20.5 43 21 36Z";
  return (
    solid(lid, "#fff8e4", {
      edge: "#22110d",
      w: 1,
      on:
        path(egg(27, 42.5, 3, 4.3), "#f2a02c") +
        path(egg(27.3, 42.5, 1.7, 2.9), "#22110d") +
        path(egg(26.4, 41, 0.9, 1.1), "#fff"),
    }) + stroke("M20 34.5Q26 34.5 31 38.6", "#e6cda2", 3)
  );
};

/** A rough rock, 30 wide, about (0, 0). */
const rock = () =>
  cut("M-14 3L-11 -9L-1 -14L11 -10L15 2L8 12L-6 13Z", STONE, [
    ["M-14 3L-11 -9L-1 -14L2 -4L-7 4Z", LIT],
    ["M-1 -14L11 -10L15 2L2 -4Z", OWN],
    ["M2 -4L15 2L8 12L-1 13L-7 4Z", SHADE],
  ]);

/** A slab of the floor, tipped up; its foot at (0, 0). */
const slab = (wide: number, tall: number) =>
  cut(
    `M${-wide / 2} 0L${-wide * 0.42} ${-tall * 0.8}L${wide * 0.1} ${-tall}L${wide / 2} ${-tall * 0.66}L${wide * 0.42} 2Z`,
    { ...STONE, tones: [LIT, OWN, SHADE] },
    [
      [
        `M${wide * 0.1} ${-tall}L${wide / 2} ${-tall * 0.66}L${wide * 0.42} 2L${wide * 0.2} 1Z`,
        SHADE,
      ],
    ],
    1,
  );
/** Slabs thrown up in a ring: the far ones first, then `within`, then the near. */
function bowl(x: number, y: number, rx: number, tall: number, within = "") {
  const near: string[] = [],
    away: string[] = [];
  for (let i = 0; i < 9; i++) {
    const turn = -170 + i * 40,
      [sx, sy] = spot(x, y, rx, turn, 0.42),
      piece = at(
        sx,
        sy,
        Math.cos((turn * Math.PI) / 180) * 42,
        1,
        slab(rx * 0.56, tall * (i % 2 ? 0.82 : 1)),
      );
    (Math.sin((turn * Math.PI) / 180) > 0.1 ? near : away).push(piece);
  }
  return (
    path(
      `M${x - rx} ${y}a${rx} ${rx * 0.42} 0 1 0 ${rx * 2} 0a${rx} ${rx * 0.42} 0 1 0 ${-rx * 2} 0Z`,
      "#2e190e",
    ) +
    away.join("") +
    within +
    near.join("")
  );
}

/** The floor punched in, from above: a jagged hole, its rim in broken plates. */
const hole = (x: number, y: number, r: number) => {
  const ragged = (far: number, turn: number, points = 7) =>
    `M${Array.from({ length: points * 2 }, (_, i) =>
      spot(
        x,
        y,
        far * (i % 2 ? 0.7 + 0.09 * (i % 3) : 0.86 + 0.07 * (i % 5) * 0.5),
        turn + (i * 180) / points,
      ).join(" "),
    ).join("L")}Z`;
  return (
    solid(ragged(r, 8), lin(STONE.tones), { edge: STONE.edge, w: 1.2 }) +
    solid(
      ragged(r * 0.68, 20),
      lin(["#2e190e", "#5a2a10", "#a04a14"], [0, 0, 0, 1]),
      {
        edge: "#2e190e",
        w: 0.9,
      },
    ) +
    glow(x, y + 1, r * 0.5, "#ffb52e", 1)
  );
};

/** Its hoof coming down, dark and cloven, wool at the top; it lands on (0, 0). */
const hoof = () =>
  solid(
    "M-9 -20L-8 -44H9L10 -20Z",
    lin(["#a07a66", "#7a5546", "#52352c"], [0, 0, 1, 0]),
    {
      edge: "#2c1610",
      w: 1.2,
    },
  ) +
  solid(
    "M-9 -20C-12 -13 -14 -6 -13.5 0C-10 2 -4 2 -1 0L.5 -13L2 0C5 2 11 2 14 0C14 -7 13 -13 10 -20C4 -22 -4 -22 -9 -20Z",
    lin(["#7d5a52", "#4d3330", "#2b1a1c"]),
    {
      edge: "#1c0e0e",
      w: 1.2,
      on: stroke("M-8 -15C-9.5 -11 -10 -8 -10 -5", "#b08c80", 1.8),
    },
  ) +
  solid(
    "M-13 -38C-16 -42 -14 -47 -10 -47H11C15 -47 17 -42 14 -38C13 -34 9 -33 6.5 -35.5C4 -32 -1 -32 -3 -35.5C-6 -32.5 -12 -33.5 -13 -38Z",
    lin(["#fff3d6", "#e6cda2", "#b8946a"]),
    { edge: "#5b3d24", w: 1.2 },
  );

/** A dressed block of the roof, one corner down, moss on its top. */
const block = () =>
  cut(
    "M32 6L54 17L50 42L31 54L10 40L12 16Z",
    STONE,
    [
      ["M32 6L54 17L32 28L12 16Z", "#f7e3ba"],
      ["M12 16L32 28L31 54L10 40Z", "#d0a975"],
      ["M54 17L32 28L31 54L50 42Z", "#8d6340"],
    ],
    1.4,
  ) +
  stroke("M16.5 23L28 30L27.5 45.5L15 37Z", "#8d6340", 1.7) +
  stroke("M36.5 30.5L49 24L46.5 38.5L35.5 45.5Z", "#5b3b25", 1.7) +
  path(
    "M32 6L54 17L47 20.5C45 17 41 19 40 16C37 17 35 14 36 12C32 13 28 11 26 9.2Z",
    "#7fae4e",
  ) +
  stroke("M54 17L32 28L12 16M32 28L31 54", "#5b3b25", 1.1);

/** Six-sided basalt, its top at (x, y), the heat it stands in below it. */
const column = (x: number, y: number, r: number, foot: number) =>
  solid(
    `M${x - r} ${y}V${foot - r * 0.5}L${x - r / 2} ${foot}H${x + r / 2}L${x + r} ${foot - r * 0.5}V${y}Z`,
    lin(["#7d7585", "#5b5464", "#37313f"], [0, 0, 1, 0]),
    {
      edge: "#1d1721",
      w: 1.2,
      on:
        path(
          `M${x + r / 2} ${y}H${x + r + 1}V${foot}H${x + r / 2}Z`,
          "#37313f",
        ) +
        path(
          `M${x - r - 1} ${y}H${x - r / 2}V${foot}H${x - r - 1}Z`,
          "#8c8494",
        ) +
        path(
          `M${x - r} ${foot - 9}H${x + r}V${foot}H${x - r}Z`,
          lin(["#ff9a2e/0", "#ff9a2e/.75"], [0, 0, 0, 1]),
        ),
    },
  ) +
  solid(
    `M${x - r} ${y}L${x - r / 2} ${y - r * 0.48}H${x + r / 2}L${x + r} ${y}L${x + r / 2} ${y + r * 0.48}H${x - r / 2}Z`,
    lin(["#c0b8c6", "#9b92a3", "#7d7585"]),
    { edge: "#1d1721", w: 1 },
  );

/** Its hot seams run over a meteor's dark crust. */
const CRUST = lin(["#8d6a58", "#5d4036", "#38231f"]);
/** The half that lies open: its crust, and the molten heart in it. */
const open = () =>
  solid(
    "M-3 -22C10 -23 20 -12 19 2C18 15 9 22 -3 22C-15 21 -21 11 -20 -1C-19 -13 -13 -21 -3 -22Z",
    CRUST,
    {
      edge: "#22110d",
      w: 1.4,
    },
  ) +
  solid(
    "M-3 -16.5L4 -17L9 -12L14 -8L13 1L15 7L8 12L4 17L-4 16L-11 14L-14 7L-13.5 -2L-15 -8L-9 -12Z",
    lin(["#ff8a24", "#f0591a", "#c23a10"]),
    {
      edge: "#7a2408",
      w: 0.9,
      on:
        path("M-2 -12L5 -11L9 -4L10 4L4 11L-4 11L-10 5L-9 -4Z", "#ffb52e") +
        path("M-1 -7L4 -5L5 2L1 7L-5 4L-5 -3Z", "#fff3b0"),
    },
  );
/** The half that rolled off it, crust side to us. */
const shell = () =>
  solid(
    "M-9 -14L-3 -17C7 -17 14 -9 14 0C14 9 7 16 -2 16L-8 12L-5 5L-10 0L-6 -7Z",
    CRUST,
    {
      edge: "#22110d",
      w: 1.4,
      on:
        stroke("M-7 -13L-4 -7L-8 0L-3 5L-6 12", "#ffb52e", 3) +
        stroke("M4 -16L3 -8L9 -3L8 5L13 8M3 -8L-1 -5M8 5L3 11", "#ff9a2e", 1.8),
    },
  );

export const CRAGMUFF: AttackTiles = {
  // The horn it runs at you with.
  charge: attack(
    "earth",
    () => court(48),
    () =>
      contact(32, 59, 17, 3.4) +
      brow() +
      at(37.5, 25, 0, 0.7, horn()) +
      `<g transform="translate(26.5 25) scale(-.7 .7)">${horn()}</g>` +
      at(32.3, 17, 0, 0.94, tuft()),
  ),
  // Its hoof, and the court broken into a bowl round it.
  slam: attack(
    "earth",
    () => court(40),
    () => bowl(32, 45, 21, 13, at(32, 48, 0, 0.98, hoof())),
  ),
  // A handful of great rocks thrown at once.
  volley: attack(
    "earth",
    () => court(52, 50),
    () =>
      streaks("M2 60L15 49M2 38L10 33M22 62L30 54", "#fff0cf", 2.6) +
      at(45, 17, 14, 0.68, rock()) +
      at(20, 25, -22, 0.78, rock()) +
      at(40, 43, 40, 1, rock()),
  ),
  // A block of the roof on its way down.
  debris: attack(
    "earth",
    () => court(50),
    () =>
      streaks("M12 1V9M52 2V11", "#fff0cf", 2.2) +
      contact(32, 58, 20, 4) +
      at(4, 2, 0, 0.88, block()),
  ),
  // The lane it ran down, split open and glowing.
  avalanche: attack(
    "fire",
    () => court(20, 32),
    () => {
      const seam =
        "M33 19L37 25L31 31L40 39L30 48L43 66H22L14 51L25 41L20 32L29 25Z";
      return (
        solid("M22 20H44L70 68H-6Z", lin([LIT, OWN, SHADE], [0, 0, 0.2, 1]), {
          edge: STONE.edge,
          w: 1.2,
          on: stroke("M18 27H48M12 37H54M4 50H62M33 20V66", DEEP, 1.3),
        }) +
        stroke(seam, STONE.edge, 4.4) +
        path(seam, lin(HOT, [0, 1, 0, 0])) +
        stroke("M33 22L34 26L26 32L32 40L22 50L31 64", "#fffbe0", 2.6) +
        at(9, 42, -18, 0.44, rock()) +
        at(50, 31, 20, 0.36, rock()) +
        at(55, 54, -30, 0.5, rock())
      );
    },
  ),
  // Two bowls and the crack that runs from the first to the second.
  "twin-slam": attack("earth", floor, () => {
    const crack = "M22 22L31 27L28 34L39 37L36 43L45 47";
    return (
      stroke(crack, "#2e190e", 6.4) +
      stroke(crack, "#ffb52e", 2.6) +
      hole(20, 20, 16) +
      hole(44, 46, 16)
    );
  }),
  // Columns of basalt pushed up, the heat between them.
  eruption: attack(
    "fire",
    () => court(44),
    () =>
      glow(32, 50, 28, "#ff9a2e", 0.95, 14) +
      column(32, 13, 9.5, 50) +
      column(17, 27, 9.5, 54) +
      column(46.5, 23, 9.5, 54) +
      column(32, 37, 9.5, 58),
  ),
  // A meteor split in two, the heart still molten.
  share: attack(
    "fire",
    () => court(50, 50),
    () =>
      contact(32, 56, 25, 4.5) +
      glow(32, 32, 24, "#ffb52e", 0.95) +
      at(44.5, 28, 14, 0.96, shell()) +
      at(24, 35, -8, 0.96, open()),
  ),
};
