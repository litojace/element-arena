/**
 * Crabalot's attacks (its id is the old one: tidewyrm), each the thing its
 * fight draws (boss-skills/tidelotl): deep lagoon water with thick foam, pearls
 * in its bubbles, the sand of its castle and of the islands.
 *
 * A sample in two directions for the owner: `ALONE` shows the thing by itself,
 * `ANSWERED` the same thing with the danger or the way out in it.
 */
import type { RaidAttack } from "../../../../packages/shared/src/raid";
import { egg, pair, sign } from "./emblems";
import type { Thing } from "./kit";
import {
  at,
  band,
  far,
  glow,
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

type Tiles = Partial<Record<RaidAttack, Thing>>;

const WATER = ["#7fe3ea", "#2fa9c6", "#136c94"];
const DEEP = "#0a3a5c";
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

/** A ring of foam lying on the water, thicker toward us. */
const ripple = (x: number, y: number, rx: number, width: number, more = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.36}" fill="none" stroke="${FOAM}" stroke-width="${width}" ${more}/>`;

/** Its big claw raised, 26 wide and 44 tall, the wrist at (0, 0). */
const claw = () =>
  solid(
    "M-5.500 2C-7 -3 -7 -6 -5.500 -8.500C-13 -11 -18 -19 -16.500 -28C-15.500 -35 -10.500 -41 -3.500 -43.500C-1.300 -44.200 0 -42.500 -.8 -40.500C-3 -36 -5.500 -31.500 -3.500 -27C-2 -23.500 2 -22.500 4.500 -25C7.500 -28 7.500 -32.500 6.500 -37C6 -39.500 8.500 -40.500 10.200 -38.500C15 -33 17.500 -25 14.500 -18C12.500 -13 9 -10 5.500 -8.500C7 -5 7 -2 6 2Z",
    lin(CORAL),
    {
      edge: CORAL_EDGE,
      w: 1.3,
      on:
        path(
          "M15 -40C12 -30 12 -20 4 -14.500C0 -12 -4 -10.500 -6 -9L8 -7L19 -20Z",
          "#c94a41",
          'opacity=".55"',
        ) +
        stroke("M-13 -21C-13.500 -28 -11 -34 -6.500 -38", "#ffd9c6", 2.2) +
        path(
          "M-7.500 -27h.1M-8 -21h.1M-4 -16.500h.1",
          "none",
          `stroke="${CORAL_EDGE}" stroke-width="2.200" stroke-linecap="round" opacity=".4"`,
        ) +
        stroke("M-5 -8.500Q0 -6 5.500 -8.500", "#8f2a2c", 1.3),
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

/** An island: a low dome of sand, its wet rim and the foam that ends there. */
const island = (x: number, y: number, rx: number, on = "") => {
  const top = `M${x - rx} ${y}C${x - rx * 0.86} ${y - rx * 0.42} ${x - rx * 0.4} ${y - rx * 0.56} ${x} ${y - rx * 0.56}C${x + rx * 0.4} ${y - rx * 0.56} ${x + rx * 0.86} ${y - rx * 0.42} ${x + rx} ${y}C${x + rx * 0.7} ${y + rx * 0.27} ${x - rx * 0.7} ${y + rx * 0.27} ${x - rx} ${y}Z`;
  return (
    path(oval(x, y + rx * 0.05, rx * 1.2, rx * 0.36), DEEP, 'opacity=".5"') +
    solid(top, lin(SAND, [0.2, 0, 0.6, 1]), {
      edge: SAND_EDGE,
      w: 1.1,
      on:
        path(
          `M${x - rx * 1.1} ${y - 1}Q${x} ${y + rx * 0.24} ${x + rx * 1.1} ${y - 1}V${y + rx}H${x - rx * 1.1}Z`,
          "#a86f35",
          'opacity=".6"',
        ) + on,
    }) +
    stroke(
      `M${x - rx * 1.12} ${y}C${x - rx * 0.8} ${y + rx * 0.4} ${x + rx * 0.8} ${y + rx * 0.4} ${x + rx * 1.12} ${y}`,
      FOAM,
      2.6,
    )
  );
};
/** A raider's paw in the sand. */
const print = (x: number, y: number, turn: number, scale = 1) =>
  at(
    x,
    y,
    turn,
    scale,
    path(
      egg(0, 1.4, 2.7, 2.1) +
        pair(3, -1.4, 1, 1.3, 24) +
        pair(1.1, -2.7, 1, 1.35, 6),
      "#96602a",
    ),
  );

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

/** A bubble as it pops: its rim torn in arcs, drops flying from the tears. */
const burst = (x: number, y: number, r: number) =>
  [0, 1, 2, 3, 4]
    .map((n) => {
      const [from, to] = [n * 72 - 84, n * 72 - 84 + 42].map(
          (a) => (a * Math.PI) / 180,
        ),
        spot = (a: number, far: number) =>
          [x + Math.cos(a) * far, y + Math.sin(a) * far] as const,
        arc = `M${spot(from!, r).join(" ")}A${r} ${r} 0 0 1 ${spot(to!, r).join(" ")}`,
        [dx, dy] = spot(to! + 0.26, r * 1.22);
      return (
        stroke(arc, "#3d2470", 5) +
        stroke(arc, "#d3c5f4", 2.6) +
        drop(dx, dy, n % 2 ? 1.5 : 2.1)
      );
    })
    .join("");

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
      stroke("M14.500 30C14.500 21 20 14.500 27.500 12", "#ffffff", 3.4) +
        path(oval(13.8, 37, 1.8), "#ffffff") +
        stroke("M50 36C49 43 44 48.500 37.500 50.500", "#ffc2dd", 2.6),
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
    "M1 -51C6 -53 10 -48 17 -50L14.500 -45.500L17 -41C10 -39 6 -44 1 -42Z",
    lin(["#8be39a", "#3fb56a", "#22804a"]),
    {
      edge: "#0f4527",
      w: 1,
    },
  ) +
  solid(
    "M-14 0L-12 -25H-15.500V-37H-9V-33H-4V-37H4V-33H9V-37H15.500V-25H12L14 0Z",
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
          `stroke="${SAND_EDGE}" stroke-width="1.600" stroke-linecap="round" opacity=".6"`,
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

const alone = (
  scene: () => string,
  draw: () => string,
  size?: number,
): Thing => ({
  el: "water",
  scene,
  draw,
  size,
});

export const ALONE: Tiles = {
  // Its claw breaking out through a crown of water.
  dive: alone(() => lagoon(44), breach),
  // The high wave, as wide as the court.
  wave: alone(
    () => lagoon(30),
    () => wall() + whiteWater(60),
  ),
  // Three bubbles leaving its castle, a pearl in each.
  bubbles: alone(
    seabed,
    () => bubble(45, 16, 10) + bubble(19, 24, 13.5) + bubble(42, 43, 15.5),
  ),
  // The sea risen to the battlements of a sand tower.
  hightide: alone(
    () => lagoon(40, 14),
    () => at(30, 63, 0, 1.12, tower()) + flood(43),
  ),
  // A whirlpool from above.
  undertow: alone(seabed, () => at(32, 32, 0, 1, whirl())),
  // A thick bubble with a raider shut in it.
  prison: alone(seabed, () => {
    const { back, front } = film(SKIN);
    return back + cub(32, 33, -14, 1.02) + front;
  }),
};

export const ANSWERED: Tiles = {
  // It has come up where it was led: out of an island's sand.
  dive: alone(
    () => lagoon(30),
    () =>
      ripple(32, 48, 31, 1.6, 'opacity=".6"') +
      island(
        32,
        49,
        26,
        path(oval(32, 40, 11, 4), "#7a4a1c") +
          stroke("M21 41L13 45M43 41L51 46M27 44L24 50", "#7a4a1c", 1.6),
      ) +
      within("M0 0H64V42.500H0Z", at(32, 46, 6, 0.98, claw())) +
      path(
        "M21 40.500Q24 45.500 32 45.300T43 40.500Q44 47 32 48.500Q20 47 21 40.500Z",
        "#ffe9b4",
      ),
  ),
  // The same wave, and the dry island it parts round.
  wave: alone(
    () => lagoon(30),
    () =>
      wall() +
      whiteWater(48) +
      island(32, 57, 19, print(27, 51, -8, 0.95) + print(36, 53, 10, 0.95)),
  ),
  // Two still coming, and one popped: its skin in shreds, its pearl let go.
  bubbles: alone(
    seabed,
    () =>
      bubble(19, 18, 12.5) +
      bubble(49, 16, 9.5) +
      burst(39, 43, 14.5) +
      pearl(39, 45, 5.6),
  ),
  // The one dry place, with room for two.
  hightide: alone(
    () => lagoon(26, 14),
    () =>
      island(32, 38, 28, print(22.5, 31, -8, 1.6) + print(41.5, 31, 8, 1.6)) +
      flood(45),
  ),
  // The whirlpool, and a raider leaping clear of it.
  undertow: alone(
    seabed,
    () => at(27.5, 36.5, 0, 0.9, whirl()) + cub(46, 19, 40, 0.7),
  ),
  // The bubble torn by blows, the raider coming out.
  prison: alone(seabed, () => {
    const torn =
      "M40 7C37 5.600 34.500 5 32 5C17 5 5 17 5 32C5 47 17 59 32 59C45 59 55.500 50 58.300 38";
    const { back } = film(SKIN);
    return (
      back +
      stroke(torn, WATER_EDGE, 5) +
      stroke(torn, lin(["#ffffff", "#9fe9f2", "#ff9cc8"]), 3) +
      stroke("M14.500 30C14.500 21 20 14.500 27.500 12", "#ffffff", 3.4) +
      cub(37, 29, 28, 0.98) +
      drop(56, 30, 2.2) +
      drop(47, 6, 2) +
      drop(60, 20, 1.6)
    );
  }),
};
