/**
 * Inkpurr's attacks (boss-skills/inkpurr): living ink that takes a cat's
 * shape, in a yard lit by paper lanterns and the moon on its tail.
 */
import {
  attack,
  type AttackTiles,
  type Matter,
  spot,
  starShape,
} from "./boss-parts";
import { egg, pair } from "./emblems";
import {
  at,
  contact,
  far,
  glow,
  lin,
  oval,
  path,
  rad,
  sky,
  solid,
  stroke,
} from "./paint";

const INK: Matter = {
  tones: ["#8a5ce0", "#4d2796", "#2a1260"],
  edge: "#12062b",
};
const SHEEN = "#c3a2ff";
const MOON = ["#fffbe0", "#ffe27a", "#e8a838"];
const MOON_EDGE = "#6e4210";
const PAPER = ["#ffe0a0", "#ff9d4a", "#d4552a"];

/** The yard at night: a wall, a round gate, a lantern's warmth from one side. */
const yard = (line = 46, warm = 58) =>
  sky(["#4a5390", "#2c2c62", "#171338"], "#ffb066", warm, 34, 0.6) +
  far(`M-2 26Q32 18 66 26V${line + 2}H-2Z`, "#3a3a74", "#262350") +
  far(`M-2 ${line}H66V66H-2Z`, "#5a5688", "#2a2550");
/** Its flagstones from above, every other one dark. */
const tiles = () =>
  sky(["#7f7fb4", "#5b5a92", "#3b3a6c"], "#dfe6ff", 14, 6, 0.4) +
  path(
    "M-2 -2H21V21H-2ZM43 -2H66V21H43ZM21 21H43V43H21ZM-2 43H21V66H-2ZM43 43H66V66H43Z",
    "#33305f",
  ) +
  stroke("M21 -2V66M43 -2V66M-2 21H66M-2 43H66", "#24204a", 1.2);

/** Wet ink: its shape, with light sliding over the top left. */
const ink = (shape: string, shine = "", w = 1.2, turn = 0) =>
  solid(shape, lin(INK.tones), {
    edge: INK.edge,
    w,
    turn,
    on: shine && stroke(shine, SHEEN, 2.2),
  });
/** Its crescent, `r` big, open to the right. */
const crescent = (x: number, y: number, r: number, turn = 0) =>
  at(
    x,
    y,
    turn,
    1,
    solid(
      `M${r * 0.3} ${-r}A${r} ${r} 0 1 0 ${r} ${r * 0.42}A${r * 0.8} ${r * 0.8} 0 1 1 ${r * 0.3} ${-r}Z`,
      lin(MOON),
      { edge: MOON_EDGE, w: 0.9 },
    ),
  );
/** A puddle of it lying on the ground. */
const puddle = (x: number, y: number, rx: number, ry: number) =>
  ink(
    `M${x - rx} ${y}C${x - rx} ${y - ry} ${x - rx * 0.4} ${y - ry * 0.8} ${x} ${y - ry}C${x + rx * 0.6} ${y - ry * 1.1} ${x + rx} ${y - ry * 0.5} ${x + rx} ${y + ry * 0.1}C${x + rx * 1.05} ${y + ry} ${x + rx * 0.3} ${y + ry * 0.8} ${x} ${y + ry}C${x - rx * 0.5} ${y + ry * 1.1} ${x - rx} ${y + ry * 0.8} ${x - rx} ${y}Z`,
  );
/** An arm of ink with a cat's paw, pads to us; its foot at (0, 0). */
const paw = (tall: number) =>
  ink(
    `M-6 2C-8 -6 -7 ${-tall + 20} -8 ${-tall + 16}C-14 ${-tall + 13} -14 ${-tall + 4} -9 ${-tall + 4}C-9 ${-tall - 2} -3 ${-tall - 3} -1.5 ${-tall}C1 ${-tall - 3.4} 8 ${-tall - 2.4} 8 ${-tall + 3}C13 ${-tall + 2} 14.5 ${-tall + 12} 9 ${-tall + 16}C7 ${-tall + 21} 8 -6 7 2Z`,
    `M-4 -4V${-tall + 24}`,
  ) +
  path(
    egg(0, -tall + 12.5, 4.6, 3.6) +
      egg(-8.6, -tall + 9, 1.9, 2.5, -20) +
      egg(-3.6, -tall + 4.6, 1.9, 2.5, -8) +
      egg(3, -tall + 4.4, 1.9, 2.5, 8) +
      egg(8.6, -tall + 8.4, 1.9, 2.5, 20),
    "#e6b3f0",
  );
/** A cat's head of ink coming up out of a pool, its middle at (0, 0). */
const head = (eyes: string) =>
  ink(
    "M-13 14C-15 4 -14 -3 -12.5 -7C-14 -13 -14 -18 -12 -21C-8 -19 -5 -16 -3.5 -13.5C-1 -14 1 -14 3.5 -13.5C5 -16 8 -19 12 -21C14 -18 14 -13 12.5 -7C14 -3 15 4 13 14Z",
    "M-9 -5C-8 -8 -6 -9.5 -4 -10",
  ) + path(pair(5.4, -1, 2.5, 3.5, -8), eyes);

/** The cat in mid-leap to the right, its middle at (0, 0). */
const LEAP =
  egg(-2, 2, 14, 7.6, -20) +
  egg(-13, 8, 8, 6.4, -30) +
  egg(-20, 17, 8.4, 2.9, -46) +
  egg(-12.5, 18, 7.4, 2.8, -62) +
  egg(15, 1, 9.4, 2.9, 8) +
  egg(12, 7, 8.6, 2.8, 32) +
  egg(11, -8.5, 8.8, 7.6, -8) +
  "M4 -11L3.5 -22L11.5 -15.5Z" +
  "M12 -16L18.5 -21.5L19 -10Z";

/** A round splash of ink: fat arms of every length, beads flung off them. */
const blot = (x: number, y: number, r: number) => {
  const long = [1, 0.74, 0.92, 0.7, 1.02, 0.78, 0.9, 0.72, 0.98],
    step = 360 / long.length,
    p = (far: number, turn: number) => spot(x, y, r * far, turn).join(" ");
  const arms = long.map((l, i) => {
    const turn = i * step;
    return `C${p(0.56, turn - 13)} ${p(l * 0.8, turn - 7)} ${p(l * 0.92, turn - 9)}C${p(l * 1.14, turn - 9)} ${p(l * 1.14, turn + 9)} ${p(l * 0.92, turn + 9)}C${p(l * 0.8, turn + 7)} ${p(0.56, turn + 13)} ${p(0.58, turn + step / 2)}`;
  });
  return (
    ink(
      `M${p(0.58, -step / 2)}${arms.join("")}Z`,
      `M${p(0.44, 200)}Q${p(0.56, 222)} ${p(0.46, 248)}`,
    ) +
    ink(
      [40, 122, 200, 318]
        .map((turn, i) =>
          oval(...spot(x, y, r * 1.08, turn), i % 2 ? 1.5 : 2.1),
        )
        .join(""),
      "",
      0.9,
    )
  );
};

export const INKPURR: AttackTiles = {
  // One wet brush stroke across the yard, a paw at its head.
  lunge: attack(
    "shadow",
    () => yard(50),
    () => {
      const dry = "M-3 45L14 32M4 66L24 50M-3 58L9 49";
      return (
        stroke(dry, INK.edge, 4) +
        stroke(dry, "#6b3fc0", 1.9) +
        at(5, 57, 50, 1.16, paw(45))
      );
    },
  ),
  // Paws reaching up out of the dark flagstones.
  hands: attack(
    "shadow",
    tiles,
    () =>
      puddle(16, 35, 11, 4.4) +
      at(16, 34, -8, 0.78, paw(33)) +
      puddle(41, 56, 14, 5.4) +
      at(41, 55, 6, 1.06, paw(41)),
  ),
  // A lantern with the ink closing over it.
  snuff: attack(
    "shadow",
    () => yard(52, 32),
    () => {
      const shade =
        "M32 16C46 16 53 25 53 35C53 46 45 54 32 54C19 54 11 46 11 35C11 25 18 16 32 16Z";
      return (
        contact(32, 59, 17, 3.4) +
        solid(shade, rad(PAPER, 0.5, 0.75, 0.75), {
          edge: "#5e1f0e",
          w: 1.3,
          on: stroke(
            "M10 27Q32 32 54 27M9 35.5Q32 41 55 35.5M11 44Q32 49 53 44",
            "#b8431e",
            1.3,
            'opacity=".7"',
          ),
        }) +
        solid("M23 53H41V57H23Z", "#3a2a52", { edge: "#171030", w: 1 }) +
        ink(
          "M22 12C24 8 40 8 42 12C52 15 57 24 56 33C56 38 51.5 38 51 33C50.5 29 46.5 29 46 33V42C46 47 40 47 40 42V35C40 31 35.5 31 35.5 35V38C35.5 42 30 42 30 38V33C30 29 25.5 29 25.5 33V46C25.5 51 19 51 19 46V34C18.5 30 14 30 13.5 34C13 38 8 38 8 33C7.5 24 12 15 22 12Z",
          "M14 24C16 19 20 16.5 25 15.5",
        ) +
        stroke("M32 8C27 5 37 2 32 -2", "#d9d4ec", 2.4, 'opacity=".8"')
      );
    },
  ),
  // Its wet print, running.
  curse: attack(
    "shadow",
    tiles,
    () =>
      glow(32, 32, 31, "#d79aff", 0.7) +
      ink(
        "M32 27C41 27 48 34 48 41C48 46 46 47 45.5 50V56C45.5 60 40.5 60 40.5 56V52C39 50 37 50 36 52V59C36 63 30.5 63 30.5 59V52C28 50 26 50 24.5 52C24 56 19.5 56 19 51C17 48 16 45 16 41C16 34 23 27 32 27Z",
        "M22 39C23 35 26 32.5 30 32",
      ) +
      ink(egg(12, 26, 5.4, 7.4, -24), "M9.5 26C9.5 24 10.5 22.5 11.5 22") +
      ink(egg(24, 13.5, 6, 8.2, -8), "M21 14C21 11.5 22 10 23 9") +
      ink(egg(40, 13.5, 6, 8.2, 8), "M37 14C37 11.5 38.5 10 39.5 9") +
      ink(egg(52, 26, 5.4, 7.4, 24), "M49.5 25C50 23 51.5 21.5 53 21"),
  ),
  // Three of them out of one pool; only one has the moon.
  split: attack(
    "shadow",
    () => yard(42, 32),
    () =>
      puddle(32, 52, 29, 8.4) +
      at(15, 36, -6, 0.76, head("#9f8bc8")) +
      at(49, 36, 6, 0.76, head("#9f8bc8")) +
      at(32, 40, 0, 1.16, head("#ffe27a")) +
      ink(
        "M4 53C8 49 13 51 17 50C22 48.5 25 53.5 32 53.5C39 53.5 42 48.5 47 50C51 51 56 49 60 53C62 58 50 61 32 61S2 58 4 53Z",
        "M10 54.5C13 53.5 15 54 17 53.5",
      ) +
      crescent(32, 9.5, 6.6, -20),
  ),
  // A blot bursting open, the ring it sends out lit by the moon.
  pulse: attack(
    "shadow",
    tiles,
    () =>
      path(
        oval(32, 32, 29.5) + "M8 32a24 24 0 1 1 48 0a24 24 0 1 1 -48 0Z",
        INK.edge,
        'fill-rule="evenodd"',
      ) +
      stroke(oval(32, 32, 26.8), "#5a30ac", 4.4) +
      stroke(oval(32, 32, 28), "#ffe9a0", 1.5) +
      blot(32, 32, 19.5) +
      crescent(31.5, 32, 6.6, -20),
  ),
  // Night let down like a curtain; a pool of moonlight stays.
  nightfall: attack(
    "shadow",
    () => yard(44, 32) + glow(32, 50, 34, "#fff3b8", 0.9, 18),
    () => {
      const curtain =
        "M-3 -3H67V44C64 47 60 45 60 40C60 34 54 33 53 38C52 44 46 43 46 37V27C46 21 40 21 39.5 26C39 31 33 32 32 26C31 20 25 21 25 27V36C25 42 18.5 43 18 37C17.5 32 11.5 33 11 40C10.5 47 4 49 -3 45Z";
      return (
        path(
          "M22 24L14 52H50L42 24Z",
          lin(["#fff8d0/.0", "#fff3b8/.6"], [0, 0, 0, 1]),
        ) +
        solid(oval(32, 53, 20, 6.4), rad(["#ffffff", "#fff3b8", "#ecc868"]), {
          edge: "#7a6030",
          w: 0.9,
        }) +
        solid(curtain, lin(["#1d1450", "#33207c", "#5a35b0"], [0, 0, 0, 1]), {
          edge: INK.edge,
          w: 1.3,
          on: [
            [10, 10, 3.4],
            [24, 13, 2.2],
            [38, 8, 3],
            [54, 15, 3.6],
            [51, 28, 2],
            [7, 27, 2.2],
            [20, 27, 1.7],
          ]
            .map(([x, y, r]) => path(starShape(x!, y!, r!, x! * 7), "#fff3b8"))
            .join(""),
        })
      );
    },
  ),
  // The cat itself in the air, the moon on its tail.
  pounce: attack(
    "shadow",
    () => yard(52, 8),
    () =>
      contact(36, 59, 18, 3) +
      stroke("M17 38C6 34 5 22 13 17", INK.edge, 6.4) +
      stroke("M17 38C6 34 5 22 13 17", "#5a30ac", 4) +
      crescent(16, 11.5, 7.4, -30) +
      at(
        35,
        32,
        12,
        1.06,
        path(
          LEAP,
          INK.edge,
          `stroke="${INK.edge}" stroke-width="2.6" stroke-linejoin="round"`,
        ) +
          path(LEAP, lin(INK.tones)) +
          stroke("M-10 -1C-5 -5 0 -5.5 3 -6", SHEEN, 2) +
          path(egg(12.5, -9, 1.9, 2.7) + egg(17.6, -9, 1.5, 2.5), "#ffe27a"),
      ),
  ),
};
