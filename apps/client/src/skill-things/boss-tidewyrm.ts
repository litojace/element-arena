/**
 * Crabalot's attacks (its id is the old one: tidewyrm), each the thing its
 * fight draws (boss-skills/tidelotl): deep lagoon water with thick foam, pearls
 * in its bubbles, the sand of its castle.
 */
import { attack, type AttackTiles } from "./boss-parts";
import { egg, pair, sign } from "./emblems";
import {
  at,
  band,
  far,
  lin,
  oval,
  path,
  type Point,
  rad,
  sky,
  solid,
  stroke,
  within,
} from "./paint";
import { foam, WATER_EDGE } from "./tidefin";

const WATER = ["#7fe3ea", "#2fa9c6", "#136c94"];
const FOAM = "#f4feff";
const SAND = ["#ffe9b4", "#f0c878", "#c98f45"];
const SAND_EDGE = "#6e4214";
const CORAL = ["#ffb49a", "#f0745a", "#b93c37"];
const CORAL_EDGE = "#5e1420";

/** Its lagoon: a warm sky over a flat bright sea, `line` where they meet. */
const lagoon = (line: number, x = 50) =>
  sky(["#5fb4c4", "#2a7d98", "#0f4a69"], "#ffeec0", x, 4, 0.6) +
  far(`M-2 ${line}H66V66H-2Z`, "#2b8fac", "#0b3f60");
/** Seen from above, there is only water. */
const seabed = () =>
  sky(["#2f93ad", "#17648a", "#0a3a5c"], "#8ff0ea", 14, 6, 0.5);

/** Its big claw raised, 26 wide and 44 tall, the wrist at (0, 0). */
const claw = () =>
  solid(
    "M-5.5 2C-7 -3 -7 -6 -5.5 -8.5C-13 -11 -18 -19 -16.5 -28C-15.5 -35 -10.5 -41 -3.5 -43.5C-1.3 -44.2 0 -42.5 -.8 -40.5C-3 -36 -5.5 -31.5 -3.5 -27C-2 -23.5 2 -22.5 4.5 -25C7.5 -28 7.5 -32.5 6.5 -37C6 -39.5 8.5 -40.5 10.2 -38.5C15 -33 17.5 -25 14.5 -18C12.5 -13 9 -10 5.5 -8.5C7 -5 7 -2 6 2Z",
    lin(CORAL),
    {
      edge: CORAL_EDGE,
      w: 1.3,
      on:
        path(
          "M15 -40C12 -30 12 -20 4 -14.5C0 -12 -4 -10.5 -6 -9L8 -7L19 -20Z",
          "#c94a41",
          'opacity=".55"',
        ) +
        stroke("M-13 -21C-13.5 -28 -11 -34 -6.5 -38", "#ffd9c6", 2.2) +
        path(
          "M-7.5 -27h.1M-8 -21h.1M-4 -16.5h.1",
          "none",
          `stroke="${CORAL_EDGE}" stroke-width="2.2" stroke-linecap="round" opacity=".4"`,
        ) +
        stroke("M-5 -8.5Q0 -6 5.5 -8.5", "#8f2a2c", 1.3),
    },
  );
/** The splash it breaks out through: a crown of thick water, open in front. */
const crownBack =
  "M10 50C9 43 7 38 2 32C9 31 13 34 15 38C15 29 13 21 8 14C18 18 24 26 26 36H39C41 26 47 18 57 13C52 21 49 29 49 38C52 34 56 31 63 32C57 38 55 43 54 50Z";
const crownFront =
  "M9 47C13 49 16 47 18 42C20 47 24 49 27 45C29 42 32 42 35 45C39 49 43 48 46 42C48 47 51 49 55 47C54 53 53 56 50 58H14C11 56 10 53 9 47Z";
const drop = (x: number, y: number, r: number) =>
  solid(oval(x, y, r), lin(WATER), { edge: WATER_EDGE, w: 0.9 });
const breach = () =>
  solid(crownBack, lin(["#a5eff0", "#2a9dbd", "#0f5c86"]), {
    edge: WATER_EDGE,
    w: 1.2,
    on: stroke("M13 19Q20 27 20 40M52 18Q45 27 44 40", "#d6fbff", 1.7),
  }) +
  at(32, 48, 6, 1, claw()) +
  solid(crownFront, lin(WATER, [0.3, 0, 0.5, 1]), {
    edge: WATER_EDGE,
    w: 1.2,
    on: stroke("M14 52Q18 54 20 49M36 49Q41 55 46 49", "#d6fbff", 1.6),
  }) +
  foam([
    [7, 53.5, 2.8],
    [12, 55.5, 4.8],
    [19.5, 59, 3],
    [25.5, 57.6, 5.2],
    [33, 60, 3],
    [39, 58.6, 4.4],
    [45.5, 58.8, 3],
    [51, 55.8, 4.8],
    [57, 53, 2.6],
  ]) +
  drop(5, 22, 2.2) +
  drop(59.5, 23, 2) +
  drop(54, 6, 1.7);

/** The high wave coming at us, from edge to edge: its back, the lip thrown
 * over a dark hollow, the white water it pushes. `x` slides its crest. */
const LIP =
  "M-6 44C-2 30 6 17 19 12C31 7 44 9 52 6C58 4 64 5 70 9V33C65 30 61 29 57 32C52 36 48 32 43 33C37 34 35 39 29 38C24 37 21 38 17 42C12 47 4 46 -6 52Z";
const wall = () =>
  solid(
    "M-6 40C4 22 20 14 40 14C54 14 64 18 70 24V66H-6Z",
    lin(["#1a6f96", "#0f5078", "#0a3a5c"], [0, 0, 0, 1]),
    {
      edge: WATER_EDGE,
      w: 1.2,
      on: stroke(
        "M4 60C5 52 9 46 16 42M20 60C20 50 24 43 30 39M37 60C36 50 39 41 45 35M54 60C52 50 54 41 59 34",
        "#3f9fc0",
        1.8,
        'opacity=".75"',
      ),
    },
  ) +
  solid(LIP, lin(["#a9f2f1", "#43bfd6", "#1b86ad"], [0.4, 0, 0.5, 1]), {
    edge: WATER_EDGE,
    w: 1.2,
    on: stroke(
      "M2 36C8 25 15 19 24 17M20 32C26 25 34 21 43 20M44 28C49 22 56 19 64 18",
      "#dcfcff",
      1.8,
    ),
  }) +
  foam([
    [-1, 49, 5],
    [6, 48, 2.8],
    [11.5, 45, 5.2],
    [18.5, 42.5, 2.8],
    [23, 38.5, 4.6],
    [29, 39.5, 2.8],
    [34, 36.5, 4.8],
    [40.5, 35.6, 2.8],
    [46, 34.6, 5],
    [53, 34.6, 2.8],
    [58, 32, 4.8],
    [64, 30.5, 3.4],
  ]);
const whiteWater = (y: number) =>
  foam([
    [0, y + 1, 6.4],
    [8, y + 2.4, 3.6],
    [15, y + -0.6, 6.2],
    [23, y + 2, 3.8],
    [29, y + 0.4, 5],
    [36.5, y + -1.4, 6.8],
    [45, y + 2, 3.8],
    [51, y + 0.2, 5.6],
    [58.5, y + 2, 3.6],
    [64, y + -0.4, 5.6],
  ]);

/** A pearl, pink where it turns from the light. */
const pearl = (x: number, y: number, r: number) =>
  solid(oval(x, y, r), rad(["#ffffff", "#f4dcf2", "#b893cf"]), {
    edge: "#5b3a80",
    w: 0.8,
  });
/** One of its bubbles: a dark violet rim, a milky body, a pearl at the foot. */
const bubble = (x: number, y: number, r: number) =>
  solid(oval(x, y, r), rad(["#f8f3ff", "#d3c5f4", "#9a86d8"], 0.4, 0.34, 0.8), {
    edge: "#3d2470",
    w: 1.5,
    on:
      stroke(
        `M${x + r * 0.72} ${y + r * 0.1}A${r * 0.74} ${r * 0.74} 0 0 1 ${x + r * 0.05} ${y + r * 0.74}`,
        "#ffc2dd",
        r * 0.16,
      ) +
      path(egg(x - r * 0.42, y - r * 0.46, r * 0.32, r * 0.18, -40), "#ffffff"),
  }) + pearl(x + r * 0.12, y + r * 0.2, r * 0.36);

/** The thick bubble that closes round a raider; `shape` is its dented skin. */
const film = (shape: string) => ({
  back: path(
    shape,
    rad(["#e9ffff/.25", "#a9ecf4/.4", "#6cc7e0/.8"], 0.5, 0.5, 0.52),
  ),
  front:
    stroke(shape, WATER_EDGE, 5) +
    stroke(shape, lin(["#ffffff", "#9fe9f2", "#ff9cc8"]), 3) +
    within(
      shape,
      stroke("M14.5 30C14.5 21 20 14.5 27.5 12", "#ffffff", 3.4) +
        path(oval(13.8, 37, 1.8), "#ffffff") +
        stroke("M50 36C49 43 44 48.5 37.5 50.5", "#ffc2dd", 2.6),
    ),
});
const SKIN =
  "M32 5C47 5 59 17 59 32C59 47 47 59 32 59C17 59 5 47 5 32C5 17 17 5 32 5Z";
/** A raider as a sign: a round-eared cub adrift, all four paws out. */
const CUB =
  egg(0, -9, 10.5, 9) +
  pair(8, -16.4, 3.2, 3) +
  egg(0, 6, 8, 9.5) +
  pair(9.5, 0, 6, 3, -32) +
  pair(7, 14, 3.4, 5.4, -28);
const cub = (x: number, y: number, turn: number, scale: number) =>
  at(
    x,
    y,
    turn,
    scale,
    sign(CUB, lin(["#ffffff", "#d3eef4"], [0, 0, 0.6, 1]), "#123f5e"),
  );

/** The whirlpool's four arms of foam, winding into the dark. */
const arm = (turn: number, wide: number, color: string, more = "") =>
  path(
    band(
      Array.from({ length: 15 }, (_, i): Point => {
        const t = i / 14,
          a = turn + t * 3.5,
          r = 29.5 * (1 - t) ** 0.85 + 3.4;
        return [
          Math.cos(a) * r,
          Math.sin(a) * r,
          wide *
            Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.7 *
            (1 - t * 0.45),
        ];
      }),
    ),
    color,
    more,
  );
const whirl = () => {
  const turns = [0, 1, 2, 3].map((n) => (n * Math.PI) / 2 + 0.5);
  return (
    solid(
      oval(0, 0, 29.5),
      rad(["#07233f@0", "#0f5078@50", "#2a9dbd@100"], 0.5, 0.5, 0.5),
      {
        edge: WATER_EDGE,
        w: 1.2,
        on:
          turns
            .map((a) => arm(a + 0.62, 9, "#0b3f63", 'opacity=".75"'))
            .join("") +
          turns.map((a) => arm(a, 6.4, "#4fbcd2")).join("") +
          turns.map((a) => arm(a - 0.12, 2.9, FOAM)).join(""),
      },
    ) +
    path(
      oval(0, 0, 10.5),
      rad(["#020a18", "#041a33/.95@55", "#07233f/0"], 0.5, 0.5, 0.5),
    )
  );
};

/** A tower of its sand castle, its flag up, 26 wide, its foot at (0, 0). */
const tower = () =>
  stroke("M0 -36V-51", "#7a4a1c", 2.6) +
  solid(
    "M1 -51C6 -53 10 -48 17 -50L14.5 -45.5L17 -41C10 -39 6 -44 1 -42Z",
    lin(["#8be39a", "#3fb56a", "#22804a"]),
    {
      edge: "#0f4527",
      w: 1,
    },
  ) +
  solid(
    "M-14 0L-12 -25H-15.5V-37H-9V-33H-4V-37H4V-33H9V-37H15.5V-25H12L14 0Z",
    lin(SAND, [0, 0, 1, 0.4]),
    {
      edge: SAND_EDGE,
      w: 1.3,
      on:
        path("M-14 -25H14V-22H-14Z", "#a86f35", 'opacity=".55"') +
        path("M6 -22H15V2H8Z", "#a86f35", 'opacity=".35"') +
        path(
          "M-9 -9h.1M-7 -17h.1M7 -14h.1M-11 -30h.1M8 -29h.1",
          "none",
          `stroke="${SAND_EDGE}" stroke-width="1.6" stroke-linecap="round" opacity=".6"`,
        ),
    },
  ) +
  solid("M-4 -7V-14A4 4 0 0 1 4 -14V-7Z", "#6e4214", {
    edge: "#4a2a0a",
    w: 0.8,
  });
/** The flood standing in front of things, up to `y`. */
const flood = (y: number) => {
  const top = `M-4 ${y + 2}Q6 ${y - 2.5} 16 ${y}T36 ${y}T56 ${y}T76 ${y}V70H-4Z`;
  return (
    path(top, lin(["#4fc6d8/.9", "#1d86ab/.95", "#0d4f78"], [0, 0, 0, 1])) +
    stroke(
      `M-4 ${y + 2}Q6 ${y - 2.5} 16 ${y}T36 ${y}T56 ${y}T76 ${y}`,
      FOAM,
      2.8,
    ) +
    stroke(
      `M6 ${y + 8}H16M40 ${y + 7}H54M20 ${y + 14}H36`,
      "#a5eff0",
      1.7,
      'opacity=".8"',
    )
  );
};

/** One breaker, seen from in front: its lip thrown over a dark barrel, both
 * ends dying in foam, so there is calm water to either side. */
const breaker = () =>
  solid(
    "M3 57C8 38 13 15 31 9C47 4 57 17 57 31C57 43 59 50 62 57Z",
    lin(["#a9f2f1", "#43bfd6", "#156a92"], [0.3, 0, 0.6, 1]),
    {
      edge: WATER_EDGE,
      w: 1.3,
      on: stroke(
        "M9 50C13 35 17 22 28 15M15 53C18 40 22 29 30 22M52 44C53 33 51 23 44 16",
        "#dcfcff",
        2,
      ),
    },
  ) +
  solid(
    "M20 57C20 43 26 30 38 27C48 25 52 34 49 42C47 48 48 53 51 57Z",
    lin(["#03142a", "#08304f", "#166489"], [0.8, 0, 0.2, 1]),
    {
      edge: WATER_EDGE,
      w: 1,
      on: stroke(
        "M27 60C26 48 31 38 40 35M34 60C33 51 36 45 42 42M41 60C40 55 42 51 45 49",
        "#3f9fc0",
        1.8,
      ),
    },
  ) +
  solid(
    "M19 47C18 35 25 24 37 22.5C50 21 56 31 53 42C52 46 48 46 48.5 42C50 34 46 28 38.5 29C36 32 34.5 29.5 32 32C30 35 28 33 26.5 37C25 41 24 40 23.5 46C23 50 19.5 51 19 47Z",
    FOAM,
    { edge: WATER_EDGE, w: 1.1 },
  ) +
  foam([
    [3.5, 58, 3],
    [9, 54.5, 5.6],
    [17, 57, 5],
    [25, 59.5, 3.4],
    [33, 60.5, 4],
    [41, 59.5, 3.4],
    [48.5, 57, 5],
    [56, 54.5, 5.6],
    [61, 58, 3],
  ]);

/** One spout, `tall` high, its foot at (0, 0): a stem and a mushroom top. */
const spout = (tall: number) =>
  solid(
    `M-7 0C-4 ${-tall * 0.25} -3.6 ${-tall * 0.55} -4.6 ${-tall + 2}H4.6C3.6 ${-tall * 0.55} 4 ${-tall * 0.25} 7 0Z`,
    lin(WATER, [0, 0, 1, 0]),
    {
      edge: WATER_EDGE,
      w: 1.2,
      on: stroke(
        `M-2 -2C-1.4 ${-tall * 0.4} -1.6 ${-tall * 0.7} -2 ${-tall}`,
        "#dcfcff",
        1.9,
      ),
    },
  ) +
  foam([
    [-8.6, -tall + 2, 3.6],
    [8.6, -tall + 2, 3.6],
    [-5, -tall - 3, 5],
    [5, -tall - 3, 5],
    [0, -tall - 6, 5.4],
  ]) +
  foam([
    [-8, 0.4, 3.2],
    [-2.8, 1.8, 3.8],
    [3.2, 1.8, 3.8],
    [8.2, 0.2, 3.2],
  ]);

export const CRABALOT: AttackTiles = {
  // Its claw breaking out through a crown of water.
  dive: attack("water", () => lagoon(44), breach),
  // The high wave, as wide as the court.
  wave: attack(
    "water",
    () => lagoon(30),
    () => wall() + whiteWater(60),
  ),
  // Three bubbles leaving its castle, a pearl in each.
  bubbles: attack(
    "water",
    seabed,
    () => bubble(45, 16, 10) + bubble(19, 24, 13.5) + bubble(42, 43, 15.5),
  ),
  // The sea risen to the battlements of a sand tower.
  hightide: attack(
    "water",
    () => lagoon(40, 14),
    () => at(30, 63, 0, 1.12, tower()) + flood(43),
  ),
  // A whirlpool from above.
  undertow: attack("water", seabed, () => at(32, 32, 0, 1, whirl())),
  // A thick bubble with a raider shut in it.
  prison: attack("water", seabed, () => {
    const { back, front } = film(SKIN);
    return back + cub(32, 33, -14, 1.02) + front;
  }),
  // One breaker, calm water at both its ends.
  breaker: attack("water", () => lagoon(44, 14), breaker),
  // Three thin spouts in a line.
  geyser: attack(
    "water",
    () => lagoon(40, 50),
    () =>
      at(13, 49, 0, 0.78, spout(32)) +
      at(51, 49, 0, 0.78, spout(32)) +
      at(32, 57, 0, 1.06, spout(38)),
  ),
};
