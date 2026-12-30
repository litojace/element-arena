/**
 * The Spire's ordinary blessings as things. No figure stands in a picture: a
 * blessing's number may change.
 */
import type { SpireBlessingId } from "../../../../packages/shared/src/spire";
import type { Thing } from "./kit";
import { GOLD, GOLD_EDGE, clouds, floor, night } from "./blessing-night";
import {
  at,
  band,
  contact,
  glow,
  lin,
  oval,
  path,
  rad,
  solid,
  spark,
  stroke,
} from "./paint";

const STONE = lin(["#dcd8e6", "#a29db6@50", "#6b6585"]);
const STONE_EDGE = "#2b2542";
const WOOD = lin(["#d99a5c", "#a4653a@50", "#6d3d26"]);
const WOOD_EDGE = "#3a1c10";

/** An apple, its leaf up to the right. */
const apple = (x: number, y: number, r: number) =>
  at(
    x,
    y,
    0,
    r / 8,
    stroke("M0 -6Q.5 -9 2 -11", WOOD_EDGE, 1.8) +
      solid(
        "M0 -6C4 -9 9 -6.500 9 -.5C9 5 5 8.500 0 7.500C-5 8.500 -9 5 -9 -.5C-9 -6.500 -4 -9 0 -6Z",
        lin(["#ff9a86", "#ea4f55@45", "#a8243f"]),
        {
          edge: "#5a1024",
          on: stroke("M-5.500 -3Q-6 0 -5 2.500", "#ffd9cc", 1.8),
        },
      ) +
      solid("M2 -9Q6 -14 11 -11.500Q8 -7 2 -9Z", "#8fce62", {
        edge: "#2c5230",
        w: 0.8,
      }),
  );

const PAPER_EDGE = "#3c3672";

export type OrdinaryBlessing = Extract<
  SpireBlessingId,
  | "keen"
  | "stoneskin"
  | "harvest"
  | "surge"
  | "bastion"
  | "fleet"
  | "focus"
  | "wake"
  | "rally"
>;

export const BLESSING_THINGS: Record<OrdinaryBlessing, Thing> = {
  // A blade on its whetstone, sparks off the new edge.
  keen: {
    el: "psychic",
    size: 0.94,
    scene: () => night("#ffd98a", 46, 12, 0.6) + clouds(45) + floor(54),
    draw: () =>
      contact(33, 57, 25, 3.6) +
      solid("M8 46L16 41H56L60 46V56H8Z", STONE, {
        edge: STONE_EDGE,
        on:
          path("M8 46L16 41H56L60 46Z", "#eceaf4") +
          path("M8 51H60V57H8Z", "#6b6585", 'opacity=".6"'),
      }) +
      at(
        35,
        27,
        52,
        1,
        solid(
          "M-5.500 14V-17Q-5 -26 5 -31Q8 -14 5.500 14Z",
          lin(["#ffffff", "#c4d4ea@48", "#7288ad"], [0, 0, 1, 0]),
          {
            edge: "#27324d",
            turn: 52,
            on: stroke("M1 -20V13", "#8ea3c4", 1.4),
          },
        ) +
          solid("M-10 13H10V18H-10Z", GOLD, { edge: GOLD_EDGE, turn: 52 }) +
          solid("M-3 18H3V29H-3Z", WOOD, { edge: WOOD_EDGE, turn: 52 }) +
          solid(oval(0, 31, 3.6), GOLD, { edge: GOLD_EDGE, turn: 52 }),
      ) +
      stroke("M53 34L59 31M50 30L53 23M56 39H62", "#ffe28a", 2.2),
  },
  // A hide of cracked rock, moss grown over its shoulders.
  stoneskin: {
    el: "earth",
    size: 0.94,
    scene: () => night("#cfe8b8", 14, 6, 0.5) + clouds(42) + floor(54),
    draw: () => {
      const rock =
        "M9 15L17 7L25 8L32 13L40 7L49 8L56 16L57 26L50 31L51 43L46 53L36 57L22 56L14 50L14 34L7 27Z";
      const moss = (d: string) =>
        solid(d, lin(["#c6ee83", "#86c25a@50", "#4c8d42"]), {
          edge: "#234426",
        });
      return (
        contact(33, 58, 21, 3.4) +
        solid(rock, "#a69a88", {
          edge: "#2f2720",
          w: 1.3,
          on:
            // Hewn faces: lit above on the left, dark below on the right.
            path("M7 15L17 5L25 8L32 13L29 28L15 33L5 27Z", "#d6cbb7") +
            path("M32 13L40 7L49 6L58 16V26L50 31L38 29L29 28Z", "#b3a693") +
            path("M15 33L29 28L31 42L20 50L12 50Z", "#b8ab97") +
            path("M29 28L38 29L50 31L53 43L42 45L31 42Z", "#8b7e6e") +
            path("M20 50L31 42L42 45L53 43L46 55L36 59L20 58Z", "#685c50") +
            stroke("M12 16L18 10L24 11M17 36L27 31.500", "#f6efdf", 1.5) +
            // The cracks, a lit lip along each.
            stroke(
              "M33.200 13.500L30.200 21L34.200 26L30.200 34L36.200 41L33.200 48L36.200 57M34.200 26L43.200 29.500L46.200 36M30.200 34L22.200 38L20.200 45M36.200 41L43.200 46",
              "#efe6d4",
              1,
              'opacity=".6"',
            ) +
            stroke(
              "M32 13L29 21L33 26L29 34L35 41L32 48L35 57M33 26L42 29.500L45 36M29 34L21 38L19 45M35 41L42 46",
              "#2f2720",
              2,
            ),
        }) +
        moss(
          "M37.500 9L40 6L49.500 7L57 15.500L58 25C56 29.500 53 28 52.500 24C50.500 27.500 47 26 47.500 21.500C44.500 23 42 20.500 43 17C40 17.500 37.500 13.500 37.500 9Z",
        ) +
        moss(
          "M8 17L16.500 6.500L21 7C22 10.500 20 13 17.500 12.500C18 16 15.500 18 13 17C13 20.500 9 21.500 8 17Z",
        ) +
        moss(
          "M13 46C17 44.500 19 47.500 18.500 49.500C22 48.500 25 51.500 24 53.500C27 53 28.500 55 28 57L21.500 57L13 51Z",
        )
      );
    },
  },
  // A basket of apples, full: a little health from every field.
  harvest: {
    el: "nature",
    size: 0.92,
    scene: () => night("#ffc9a0", 48, 8, 0.6) + clouds(44) + floor(54),
    draw: () =>
      contact(33, 57, 23, 3.6) +
      stroke("M13 31Q13 5 32 5Q51 5 51 31", WOOD_EDGE, 5) +
      stroke("M13 31Q13 5 32 5Q51 5 51 31", "#c98a50", 2.6) +
      apple(22, 27, 8.6) +
      apple(43, 27, 8.6) +
      apple(32, 23, 9.6) +
      solid("M9 33H55L49 56Q32 60 15 56Z", WOOD, {
        edge: WOOD_EDGE,
        on:
          stroke("M10 40Q32 45 54 40M12 47Q32 52 52 47", "#5a301c", 1.7) +
          stroke("M20 34L23 57M32 34V58M44 34L41 57", "#5a301c", 1.7),
      }) +
      solid("M7 30H57V36H7Z", lin(["#f0bd7c", "#c08048"], [0, 0, 0, 1]), {
        edge: WOOD_EDGE,
      }),
  },
  // A ball of glass, the current in it reaching for the light.
  surge: {
    el: "electric",
    size: 0.92,
    scene: () => night("#ff9ae8", 32, 24, 0.75) + clouds(46) + floor(55),
    draw: () =>
      contact(33, 58, 18, 3.2) +
      glow(32, 26, 30, "#ff9ae8", 0.5) +
      solid(
        oval(32, 26, 21),
        rad(["#a86fe8", "#5a36a8", "#2b1766"], 0.5, 0.5, 0.55),
        { edge: "#1d0d47" },
      ) +
      [
        [
          [32, 26, 4],
          [26, 21, 3.4],
          [25, 15, 2.6],
          [18, 12.5, 0.8],
        ],
        [
          [32, 26, 4],
          [38, 20, 3.4],
          [37, 14, 2.6],
          [44, 11.5, 0.8],
        ],
        [
          [32, 26, 4],
          [40, 28, 3.4],
          [43, 33, 2.6],
          [50, 32, 0.8],
        ],
        [
          [32, 26, 4],
          [25, 30, 3.4],
          [20, 28, 2.6],
          [14.5, 33, 0.8],
        ],
      ]
        .map((bolt) => spark(bolt as [number, number, number][]))
        .join("") +
      `<circle cx="32" cy="26" r="5" fill="#fff8dc" stroke="#b35a08" stroke-width="1"/>` +
      stroke("M16 21Q18 13 25 9.500", "#ffffff", 2.2, 'opacity=".8"') +
      solid("M22 45H42L44 51H50V58H14V51H20Z", GOLD, { edge: GOLD_EDGE }) +
      stroke("M20 51.500H44", GOLD_EDGE, 1.2),
  },
  // A small keep, its gate shut.
  bastion: {
    el: "earth",
    size: 0.92,
    scene: () => night("#9fd0ff", 14, 8, 0.6) + clouds(42) + floor(54),
    draw: () => {
      const tower = (x: number, wide: number, top: number) =>
        solid(
          `M${x} ${top}H${x + wide * 0.26}V${top + 4}H${x + wide * 0.38}V${top}H${x + wide * 0.62}V${top + 4}H${x + wide * 0.74}V${top}H${x + wide}V${top + 11}L${x + wide - 2} ${top + 14}V57H${x + 2}V${top + 14}L${x} ${top + 11}Z`,
          STONE,
          {
            edge: STONE_EDGE,
            on:
              path(
                `M${x + wide * 0.62} ${top - 1}H${x + wide + 1}V58H${x + wide * 0.62}Z`,
                "#6b6585",
                'opacity=".55"',
              ) + stroke(`M${x} ${top + 12}H${x + wide}`, "#4b4566", 1.4),
          },
        );
      const slit = (x: number, y: number) =>
        stroke(`M${x} ${y}V${y + 5}`, "#ffd76a", 2.6);
      return (
        contact(33, 58, 27, 3.4) +
        stroke("M32 14V3", STONE_EDGE, 1.8) +
        solid("M32 3L44 6.500L32 10Z", "#5c9ce6", { edge: "#1c2f5c", w: 0.8 }) +
        tower(21, 22, 14) +
        tower(6, 17, 24) +
        tower(41, 17, 24) +
        slit(14.5, 42) +
        slit(49.5, 42) +
        slit(32, 31) +
        solid(
          "M24.500 57.500V48Q24.500 41 32 41Q39.500 41 39.500 48V57.500Z",
          WOOD,
          {
            edge: WOOD_EDGE,
            on: stroke("M29.500 42V58M34.500 42V58M24 50H40", "#4a2818", 1.4),
          },
        )
      );
    },
  },
  // A dart of folded paper, looping up and away.
  fleet: {
    el: "aura",
    size: 0.94,
    scene: () =>
      night("#b8f0ff", 48, 8, 0.7) +
      clouds(44) +
      clouds(55, "#45337f", "#160f38"),
    draw: () =>
      stroke(
        "M4 53C14 58 27 55 28 46C28.500 39 19 38 18 45C17 53 30 51 37 39",
        "#d9f6ff",
        2.4,
        'stroke-dasharray="4.500 4.500"',
      ) +
      // The far wing, the keel, the near wing.
      solid("M59 7L31 21L36 28Z", "#b7c3ea", { edge: PAPER_EDGE }) +
      solid("M59 7L36 28L39 44Z", "#8492cb", { edge: PAPER_EDGE }) +
      solid(
        "M59 7L9 21L25 28.500L31 21Z",
        lin(["#ffffff", "#f1f5ff@55", "#cbd6f6"], [0, 0, 0.6, 1]),
        { edge: PAPER_EDGE },
      ) +
      solid(
        "M59 7L31 27L50 41Z",
        lin(["#ffffff", "#e8eeff@55", "#bccaf2"], [0.4, 0, 0.6, 1]),
        { edge: PAPER_EDGE },
      ),
  },
  // An hourglass, its sand nearly down.
  focus: {
    el: "psychic",
    size: 0.92,
    scene: () => night("#9ff0e6", 32, 28, 0.55) + clouds(45) + floor(55),
    draw: () => {
      const glass =
        "M18 11H46Q47 23 36.500 31.500Q35 32.500 36.500 33.500Q47 42 46 54H18Q17 42 27.500 33.500Q29 32.500 27.500 31.500Q17 23 18 11Z";
      return (
        contact(33, 59, 20, 3) +
        solid(glass, lin(["#dffbff", "#8fd3e6@50", "#4a8fb8"]), {
          edge: "#1d3a5e",
          on:
            path(
              "M20 23Q32 26 44 23Q41 28 35 32.500H29Q23 28 20 23Z",
              "#ffcf57",
            ) +
            path("M16 55V52Q26 50 32 42Q38 50 48 52V55Z", "#ffcf57") +
            path("M32 42Q38 50 48 52V56H34Z", "#e39a2c") +
            stroke("M32 31V46", "#ffe59a", 1.8) +
            stroke(
              "M21.500 15Q21.500 21 25 25M21.500 49Q21.500 44 25 40",
              "#ffffff",
              2,
            ),
        }) +
        stroke("M14.500 10V55M49.500 10V55", GOLD_EDGE, 4.4) +
        stroke("M14.500 10V55M49.500 10V55", "#f3bd46", 2.2) +
        solid("M10 5H54V12H10Z", GOLD, { edge: GOLD_EDGE }) +
        solid("M10 53H54V60H10Z", GOLD, { edge: GOLD_EDGE })
      );
    },
  },
  // A top at full spin, the floor crackling where it has been.
  wake: {
    el: "electric",
    size: 0.94,
    scene: () => night("#ffe08a", 14, 46, 0.45) + clouds(38) + floor(47),
    draw: () =>
      glow(20, 55, 28, "#ffd24a", 0.55, 9) +
      spark([
        [2, 50, 1],
        [9, 55, 3.4],
        [13, 51, 3.8],
        [21, 57.5, 4.4],
        [26, 53, 4.6],
        [38, 57, 1.4],
      ]) +
      at(
        38,
        29,
        14,
        1,
        solid("M-2.200 -23H2.200V-13H-2.200Z", GOLD, { edge: GOLD_EDGE }) +
          solid(oval(0, -23.5, 4, 3.2), GOLD, { edge: GOLD_EDGE }) +
          solid(
            "M-20 -4Q-19 -13 0 -13Q19 -13 20 -4Q19 8 4 22L0 29L-4 22Q-19 8 -20 -4Z",
            lin(["#b98cff", "#7c4fe0@50", "#43249a"]),
            {
              edge: "#1f0f4d",
              turn: 14,
              on:
                path("M-21 -4Q0 5 21 -4L19 3Q0 12 -19 3Z", "#ffcf57") +
                path("M-10 13Q0 17 10 13L4 22L0 30L-4 22Z", "#f3bd46") +
                stroke("M-14 -8Q-9 -10.500 -3 -10.800", "#efe2ff", 2),
            },
          ),
      ) +
      stroke(
        "M12 13Q8 19 9 26M61 32Q61 39 57 44",
        "#e6dcff",
        2,
        'opacity=".8"',
      ),
  },
  // A horn with its pennant: up, everyone.
  rally: {
    el: "light",
    size: 0.94,
    scene: () =>
      night("#ffd98a", 50, 14, 0.7) +
      clouds(45) +
      clouds(56, "#45337f", "#160f38"),
    draw: () => {
      const cord = "M17 41V49M31 36.500V45";
      return (
        stroke(cord, GOLD_EDGE, 2.4) +
        solid(
          "M11 46H36V60L29.500 55.500L23.500 61L17.500 55.500L11 60Z",
          lin(["#ff8f8a", "#e2495c@45", "#9c2146"], [0.2, 0, 0.6, 1]),
          {
            edge: "#4d0f2a",
            on: stroke("M9 50H38", "#ffd65b", 2),
          },
        ) +
        solid(
          band([
            [5, 42, 4],
            [14, 41, 5.4],
            [24, 37.5, 7.4],
            [34, 31, 10.4],
            [42, 23.5, 15],
            [47, 18, 23],
          ]),
          GOLD,
          {
            edge: GOLD_EDGE,
            on: stroke("M8 40.500Q24 37 36 26", "#fffbe0", 1.6),
          },
        ) +
        at(
          47.5,
          17.5,
          -42,
          1,
          solid(oval(0, 0, 4.6, 12.4), "#fff0b4", { edge: GOLD_EDGE }) +
            path(oval(0.6, 0.4, 2.6, 9), "#7a4312"),
        ) +
        solid(oval(4.6, 42, 2.6, 3.4), "#fff0b4", { edge: GOLD_EDGE, w: 0.8 }) +
        stroke("M56 6L60 3M58.500 14.500H63M49 4.500V1", "#fff3c4", 2.4)
      );
    },
  },
};
