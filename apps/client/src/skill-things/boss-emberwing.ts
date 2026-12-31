/**
 * Lumiwick's attacks (boss-skills/lumiwick): lantern paper, wax and candle
 * flame, over a crater at night.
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
import {
  at,
  band,
  contact,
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
} from "./paint";

const PAPER: Matter = {
  tones: ["#fff0cc", "#ffbf78", "#e2733c"],
  edge: "#6b2611",
};
const WAX: Matter = {
  tones: ["#fffbe6", "#fbdc9c", "#d89c4e"],
  edge: "#6d3f16",
};
const SEAL: Matter = {
  tones: ["#ff8f92", "#dc3a52", "#8d1836"],
  edge: "#480a1c",
};
const BRASS: Matter = {
  tones: ["#fff0b4", "#d9a43e", "#7f5118"],
  edge: "#3f2408",
};
const FIRE = ["#ff6a2a", "#ffa52e", "#ffe27a"];
const FIRE_EDGE = "#7c1f0c";

/** The crater's rim behind, warm smoke over it. */
const crater = (line = 48, x = 48) =>
  sky(["#8a3450", "#55213f", "#270f24"], "#ffa45a", x, 34, 0.7) +
  far(
    `M-2 ${line - 6}L10 ${line - 20}L18 ${line - 12}L28 ${line - 26}H38L48 ${line - 10}L58 ${line - 18}L66 ${line - 8}V${line + 2}H-2Z`,
    "#64283f",
    "#401a30",
  ) +
  far(`M-2 ${line}H66V66H-2Z`, "#7c3844", "#351522");

/** A candle's flame, its foot at (0, 0), `tall` high. */
const flame = (tall: number, lean = 0) => {
  const tongue = (h: number, w: number) =>
    `M0 0C${-w} ${-h * 0.06} ${-w * 1.1} ${-h * 0.42} ${-w * 0.5 + lean * 0.4} ${-h * 0.64}C${-w * 0.2 + lean * 0.7} ${-h * 0.8} ${lean * 0.8} ${-h * 0.9} ${lean} ${-h}C${lean + w * 0.4} ${-h * 0.74} ${w * 1.1} ${-h * 0.42} ${w} ${-h * 0.24}C${w * 0.8} ${-h * 0.06} ${w * 0.4} 0 0 0Z`;
  return (
    solid(tongue(tall, tall * 0.36), lin(FIRE, [0, 0, 0, 1]), {
      edge: FIRE_EDGE,
      w: 1,
    }) + path(tongue(tall * 0.56, tall * 0.19), "#fffbe0")
  );
};
/** Wax with a wavy edge, seen a little from above, in units of its radius. */
const wavy = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  by = 0.1,
  waves = 9,
) =>
  `${Array.from({ length: 73 }, (_, i) => {
    const turn = i * 5,
      grow = 1 + Math.sin((turn * waves * Math.PI) / 180) * by,
      [px, py] = spot(0, 0, grow, turn);
    return `${i ? "L" : "M"}${(x + px * rx).toFixed(2)} ${(y + py * ry).toFixed(2)}`;
  }).join("")}Z`;

/** A dart folded from its own paper, flying down to the right; middle (0, 0). */
const dart = () =>
  cut(
    "M24 24L-24 -5L-13 -11L-5 -24Z",
    PAPER,
    [
      ["M24 24L-24 -5L-13 -11Z", "#fff0cc"],
      ["M24 24L-13 -11L-10 0Z", "#d9632f"],
      ["M24 24L-13 -11L-5 -24Z", "#ffb267"],
    ],
    1.3,
  ) +
  stroke("M24 24L-17 -6.5M24 24L-7.5 -18", "#c65f2c", 1.1) +
  stroke("M-24 -5L-13 -11L-5 -24", "#fff8e4", 1.6);

/** A paper streamer along `points`, its end alight. */
const streamer = (points: readonly Point[], lean: number) => {
  const [x, y] = points[points.length - 1]!;
  return (
    solid(band(points), lin(PAPER.tones, [0, 0, 1, 0]), {
      edge: PAPER.edge,
      w: 1.1,
      on: stroke(
        points.map(([px, py], i) => `${i ? "L" : "M"}${px} ${py}`).join(""),
        "#fff0cc",
        1.3,
        'opacity=".8"',
      ),
    }) + at(x - 1, y + 1, lean, 1, flame(13))
  );
};

/** A thick braided wick from (9, 42) to (55, 42), sagging in the middle. */
const wick = () => {
  const sag = (x: number) => 42 + 5 * Math.sin(((x - 9) / 46) * Math.PI);
  const line = run(20, (t) => [9 + t * 46, sag(9 + t * 46), 11]);
  const lay = [14, 20, 26, 38, 44, 50]
    .map((x) => {
      const y = sag(x);
      return `M${x - 3.5} ${y + 7}C${x - 2.5} ${y + 1} ${x + 2.5} ${y - 1} ${x + 3.5} ${y - 7}`;
    })
    .join("");
  return solid(band(line), lin(["#fffaf0", "#efd2a0", "#b98448"]), {
    edge: "#5e3a18",
    w: 1.2,
    on: stroke(lay, "#8a5a28", 1.6),
  });
};

export const LUMIWICK: AttackTiles = {
  // Folded into a dart, down into its own hot wax.
  "dive-bomb": attack(
    "fire",
    () => crater(50, 20),
    () => {
      const crown =
        "M7 54C5 47 6 43 9.5 42C12.5 42 12 47 15 47C18 47 17 39 21 39C25 39 24 47 28 47C31.5 47 31 41 34 41C37 41 36.5 47 40 47C43.5 47 43 39 46.5 39C50 39 49.5 47 52 47C54.5 47 53 42 56 43C59 44 59 49 57 54C46 63 18 63 7 54Z";
      return (
        streaks("M3 17L9 22M20 1L25 7M36 4L38 10", "#ffd9a0", 2.2) +
        solid(oval(32, 48, 22, 6.5), "#e98a34", { edge: WAX.edge, w: 1.1 }) +
        at(29.5, 26, 6, 0.86, dart()) +
        solid(crown, lin(WAX.tones), {
          edge: WAX.edge,
          w: 1.3,
          on: stroke("M13 53Q32 60 51 53", "#fffdf2", 2),
        })
      );
    },
  ),
  // Flakes of burning paper coming down.
  "ember-rain": attack(
    "fire",
    () => crater(54, 32),
    () => {
      const flake = (x: number, y: number, size: number, turn: number) =>
        at(
          x,
          y,
          turn,
          size,
          flame(27, -3) +
            cut(
              "M-9 0L-7 -7L1 -5L8 -8L9 3L2 8L-7 6Z",
              PAPER,
              [
                ["M-9 0L-7 -7L1 -5L-1 1Z", "#fff0cc"],
                ["M-1 1L9 3L2 8L-7 6Z", "#3f1a14"],
              ],
              1,
            ),
        );
      return (
        flake(16, 25, 0.82, 16) +
        flake(50, 23, 0.72, 20) +
        flake(34, 50, 1.22, 14)
      );
    },
  ),
  // Paper streamers whipped out, their ends alight.
  "wing-gust": attack(
    "fire",
    () => crater(56, 8),
    () =>
      streamer(
        run(16, (t) => [
          -3 + t * 48,
          40 - t * 26 + Math.sin(t * 6) * 3.5,
          9 - t * 3,
        ]),
        62,
      ) +
      streamer(
        run(16, (t) => [
          -3 + t * 40,
          56 - t * 4 + Math.sin(t * 6 + 1) * 3.5,
          9 - t * 3,
        ]),
        88,
      ) +
      streamer(
        run(16, (t) => [
          -3 + t * 52,
          47 - t * 13 + Math.sin(t * 6.5 + 3) * 3.5,
          10 - t * 3,
        ]),
        76,
      ),
  ),
  // An unbroken wreath of candle fire.
  "flame-ring": attack(
    "fire",
    () => sky(["#7a3046", "#4c1c36", "#250e22"], "#ffa45a", 32, 32, 0.8),
    () => {
      const licks = Array.from({ length: 12 }, (_, i) => i * 30);
      return (
        licks
          .map((turn, i) =>
            at(
              ...spot(32, 32, 16.5, turn - 90),
              turn + 14,
              1,
              flame(i % 2 ? 11.5 : 15, 2),
            ),
          )
          .join("") +
        path(
          oval(32, 32, 19.5) + "M18 32a14 14 0 1 1 28 0a14 14 0 1 1 -28 0Z",
          FIRE_EDGE,
          'fill-rule="evenodd"',
        ) +
        stroke(oval(32, 32, 16.7), "#ffa52e", 3.8) +
        stroke(oval(32, 32, 16), "#fff3b0", 1.7)
      );
    },
  ),
  // Wax still burning where it fell.
  "scorched-earth": attack(
    "fire",
    () => crater(28, 32),
    () =>
      solid(wavy(32, 47, 27, 13, 0.07, 7), "#2c100f", {
        edge: "#160606",
        w: 1.2,
      }) +
      solid(
        wavy(32, 46.5, 22.5, 10, 0.08, 8),
        rad(["#fff0a0", "#ffb03a", "#e2551c"], 0.5, 0.45, 0.55),
        {
          edge: "#7c1f0c",
          w: 1,
        },
      ) +
      at(23, 43, 0, 1, flame(17)) +
      at(42, 42, 0, 1, flame(20)) +
      at(13.5, 49, 0, 1, flame(12)) +
      at(33, 52, 0, 1, flame(27)) +
      at(51, 50, 0, 1, flame(14)),
  ),
  // Its seal, stamped in wax that is still running.
  "heat-mark": attack(
    "fire",
    () => crater(66, 32),
    () => {
      const stamp =
        "M32 14.5C34 22 43 27 43 36C43 43.5 38 48 32 48C26 48 21 43.5 21 36.5C21 31 25 29 26.5 24.5C28 26 29 27.5 29.5 29C31.5 25 32.5 20 32 14.5Z";
      return (
        solid(
          wavy(33, 34.5, 29, 27.5, 0.05, 7),
          lin(["#ffe9a0", "#ffb03a", "#d8661e"]),
          {
            edge: "#7c2f0c",
            w: 1.2,
          },
        ) +
        solid(wavy(32, 32, 24.5, 24.5, 0.055, 9), lin(SEAL.tones), {
          edge: SEAL.edge,
          w: 1.4,
          on: stroke("M12 28C14 19 20 13 28 11.5", "#ffd2cf", 2.6),
        }) +
        solid(oval(32, 32, 18.5), lin(["#9c1b3a", "#c92f49", "#e2475a"]), {
          edge: "#6a1028",
          w: 1,
        }) +
        solid(stamp, lin(["#ffb0ae", "#ec5264", "#b92443"]), {
          edge: "#6a1028",
          w: 1.1,
        }) +
        path(
          "M32 32C33 36 37 37.5 37 41.5C37 44.5 35 46 32 46C29 46 27 44.5 27 41.5C27 38 31 36.5 32 32Z",
          "#8d1836",
        )
      );
    },
  ),
  // A great brass snuffer over a bowing flame.
  "snuff-gale": attack(
    "fire",
    () => crater(52, 30),
    () =>
      contact(27, 58, 14, 3) +
      stroke("M34 15C40 5 49 7 62 -2", BRASS.edge, 6) +
      stroke("M34 15C40 5 49 7 62 -2", "#e8b84e", 3.6) +
      at(12, 58, 0, 1, flame(23, -7)) +
      at(
        29,
        14,
        -10,
        1,
        solid(
          "M-4 0C-7 14 -12 24 -18 34H18C12 24 7 14 4 0Z",
          lin(BRASS.tones, [0, 0, 1, 0]),
          {
            edge: BRASS.edge,
            w: 1.3,
            on:
              stroke("M-4 4C-6 14 -9 22 -13 31", "#fffbe0", 2.4) +
              stroke("M-9 17Q0 20 9 17", BRASS.edge, 1.3),
          },
        ) +
          solid(oval(0, 34, 18, 5), "#4a2a0c", { edge: BRASS.edge, w: 1.3 }) +
          stroke("M-18 34a18 5 0 0 0 36 0", "#ffe08a", 2) +
          solid(oval(0, -1.5, 5.4), lin(BRASS.tones), {
            edge: BRASS.edge,
            w: 1.2,
          }),
      ),
  ),
  // One braided wick, burning from both ends.
  "bound-wicks": attack(
    "fire",
    () => crater(52, 32),
    () => {
      return (
        contact(32, 56, 24, 3) +
        glow(10, 31, 13, "#ffb03a", 0.9) +
        glow(54, 31, 13, "#ffb03a", 0.9) +
        wick() +
        solid(
          "M28 39.5H36V54.5H28Z",
          lin(["#ff9a7a", "#dc3a52", "#8d1836"]),
          { edge: SEAL.edge, w: 1.1 },
        ) +
        at(10, 43, 0, 1, flame(27, 2)) +
        at(54, 43, 0, 1, flame(27, -2))
      );
    },
  ),
};
