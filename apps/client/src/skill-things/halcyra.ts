/** Halcyra's skills, each as her fight draws it (skill-fx/halcyra). */
import { CHARACTERS } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { PLUME } from "../fx-bits/feather";
import { hex } from "./fight-pen";
import type { Thing } from "./kit";
import {
  at,
  band,
  contact,
  far,
  glow,
  lin,
  path,
  rad,
  sky,
  stroke,
  within,
  type Point,
} from "./paint";

/** Her dawn over the water: deep blue, a pale light low down. */
const dawn = (x = 14, y = 6, strength = 0.6, light = "#8fd2ff") =>
  sky(["#3553a8", "#22357c", "#111b4a"], light, x, y, strength);
const water = (y: number, top: string, foot: string) =>
  far(`M-2 ${y}Q15 ${y - 2.5} 32 ${y}T66 ${y}V66H-2Z`, top, foot);
/** Reeds, their feet at (x, y). */
const reeds = (x: number, y: number, color: string) =>
  stroke(
    `M${x} ${y}Q${x - 1} ${y - 12} ${x - 4} ${y - 20}M${x + 3} ${y}V${y - 26}M${x + 6} ${y}Q${x + 7} ${y - 10} ${x + 11} ${y - 17}`,
    color,
    1.8,
  );

/** A kingfisher's colors, as her effects get them. */
const EDGE = hex(PLUME.ink),
  PALE = hex(PLUME.pale);
interface Tones {
  own: string;
  lit: string;
}
const tones = (color: number): Tones => ({
  own: hex(color),
  lit: hex(mixColour(color, 0xffffff, 0.55)),
});
const BLUE = tones(CHARACTERS.halcyra.color),
  SKY = tones(PLUME.sky),
  RUST = tones(PLUME.rust);
const outline = (d: string, width = 2) =>
  path(
    d,
    EDGE,
    `stroke="${EDGE}" stroke-width="${width}" stroke-linejoin="round"`,
  );

/** How wide a feather is along it, from its root to its round tip. */
const VANE = Array.from({ length: 25 }, (_, i) => {
  const u = i / 24;
  return 0.12 + 0.88 * Math.sin(Math.PI * u ** 0.85) ** 0.62;
});
/**
 * A small feather along `way` (0 to 1), `wide` across, the half on its left
 * in the light, its end dipped in orange if she has it so.
 */
function feather(
  way: (along: number) => readonly [number, number],
  wide: number,
  { own, lit }: Tones,
  dipped = false,
) {
  const line = VANE.map((w, i): Point => {
      const [x, y] = way(i / (VANE.length - 1));
      return [x, y, w * wide];
    }),
    whole = band(line),
    shaft = line.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`),
    // The half toward the light: the vane, moved over by half of it.
    half = band(
      line.map(([x, y], i): Point => {
        const [ax, ay] = line[Math.max(0, i - 1)]!,
          [bx, by] = line[Math.min(line.length - 1, i + 1)]!,
          long = Math.hypot(bx - ax, by - ay) || 1;
        return [
          x + ((by - ay) / long) * wide * 0.5,
          y - ((bx - ax) / long) * wide * 0.5,
          wide,
        ];
      }),
    );
  return (
    outline(whole) +
    path(whole, own) +
    within(
      whole,
      path(half, lit) +
        (dipped ? path(band(line.slice(17), 1.3), RUST.own) : ""),
    ) +
    stroke(`M${shaft.slice(0, -4).join("L")}`, EDGE, 0.8, 'opacity=".75"')
  );
}
/** A straight one, `long` from (x, y) at `angle` degrees. */
const straight = (
  x: number,
  y: number,
  angle: number,
  long: number,
  wide: number,
  color: Tones,
  dipped = false,
) => {
  const a = (angle * Math.PI) / 180;
  return feather(
    (u) => [x + Math.cos(a) * long * u, y + Math.sin(a) * long * u],
    wide,
    color,
    dipped,
  );
};

/** One great flight feather standing on its quill at (0, 0), 54 high: narrow
 * on the edge that cuts the air, broad and split behind, its end orange. */
const GREAT =
  "M0 -14C-6 -17 -9 -24 -8.500 -33C-8 -43 -3 -51 4 -54C11 -51 14 -43 13 -35L8.500 -32.500L12.500 -30.500C12 -26 10 -21.500 8 -19L4.500 -19.500L6 -16.500C4 -15 2 -14 0 -14Z";
const SHAFT = "M0 -13Q-.5 -34 3.500 -50";
const greatFeather =
  outline(GREAT, 2.2) +
  path(GREAT, lin([BLUE.own, "#5a75ee"], [0, 0, 1, 1])) +
  within(
    GREAT,
    path("M0 -10Q-.5 -34 3.500 -56H-14V-10Z", BLUE.lit) +
      path("M-14 -41Q-4 -37 1.200 -40Q8 -38 18 -43V-60H-14Z", RUST.own) +
      path("M-14 -41Q-4 -37 1.200 -40Q2 -48 4 -56H-14Z", "#ffbe88"),
  ) +
  stroke(SHAFT, EDGE, 1.1, 'opacity=".7"');
/** Its bare quill, in the light. */
const bareQuill =
  stroke("M0 -1V-15", EDGE, 3.6) + stroke("M0 -1V-15", PALE, 1.7);

/** A crystal cut like her beak: its point at (0, 0), `long` back along -x. */
const beak = (long: number, half: number) => {
  const neck = long * 0.62,
    edge = `M0 0L${-neck} ${-half}L${-long} ${-half * 0.4}V${half * 0.4}L${-neck} ${half}Z`;
  return (
    outline(edge, 2.2) +
    path(edge, "#7db4f5") +
    path(
      `M0 0L${-neck} ${-half}L${-long} ${-half * 0.4}V0Z`,
      lin(["#ffffff", PALE], [0, 0, 1, 0]),
    )
  );
};
/** The leash: a cord of orange, a pale thread along it. */
const cord = (d: string) =>
  stroke(d, "#5c2a3a", 4) +
  stroke(d, RUST.own, 2.4) +
  stroke(d, "#ffe3c4", 0.8);
/** The air a thing draws behind it as it flies along +x. */
const thread = (y: number, from: number, long: number, half = 1.2) =>
  path(
    `M${-from} ${y - half}L${-from - long} ${y}L${-from} ${y + half}Z`,
    lin([`${PALE}/0`, `${PALE}/.95`], [0, 0, 1, 0]),
  );

/** A feather bent round the aim, `side` of it. */
const lid = (side: 1 | -1, color: Tones) =>
  feather(
    (u) => {
      const a = ((160 - 146 * u) * Math.PI) / 180;
      return [Math.cos(a) * 20.5, -Math.sin(a) * 20.5 * side];
    },
    9.5,
    side > 0 ? color : { own: color.lit, lit: color.own },
    true,
  );

export const HALCYRA: Record<string, Thing> = {
  // One of her own feathers, thrown quill first.
  "Aura Quill": {
    el: "aura",
    scene: () =>
      dawn(50, 8, 0.75) +
      water(48, "#3f63b4", "#1b2c6c") +
      water(56, "#28448e", "#111c4c"),
    draw: () =>
      at(53, 11, -45, 1, thread(-15, 26, 24) + thread(17, 24, 24)) +
      at(54, 10, -135, "-1.060 1.060", bareQuill + greatFeather),
  },
  // A heavy quill driven into the floor, the leash bound to it.
  "Pinning Quill": {
    el: "aura",
    scene: () =>
      dawn(14, 8, 0.7) +
      reeds(5, 48, "#3a5fae") +
      far("M-2 44Q32 38 66 44V66H-2Z", "#3f63b4", "#15235a"),
    draw: () =>
      contact(30, 52, 13, 3.6) +
      cord("M31.500 43C40 50 57 44 57 51C57 58 38 60 24 57C10 54 9 47 20 47") +
      at(
        30,
        53,
        13,
        0.92,
        bareQuill +
          greatFeather +
          at(0, 0, 90, 1, beak(12, 4.6)) +
          cord("M-2.600 -10.500L2.600 -11.500M-2.600 -13.500L2.600 -14.500"),
      ),
  },
  // Two feathers shut round the aim like a sight, a needle of crystal in it.
  "Focus Shot": {
    el: "aura",
    scene: () =>
      dawn(32, 32, 0.8) +
      far(
        "M-2 54L10 44L20 51L34 40L46 52L56 45L66 52V66H-2Z",
        "#3a5cac",
        "#15235a",
      ),
    draw: () =>
      glow(32, 32, 20, "#bfe8ff", 0.5) +
      at(
        32,
        32,
        -40,
        1,
        lid(1, SKY) + lid(-1, BLUE) + at(27, 0, 0, 1, beak(52, 5)),
      ),
  },
  // A clock laid out in her feathers, its hands running back.
  "Halcyon Rewind": {
    el: "aura",
    scene: () =>
      dawn(32, 30, 0.75) +
      water(44, "#3a5cac", "#1a2a68") +
      water(54, "#28448e", "#111c4c"),
    draw: () =>
      `<circle cx="32" cy="32" r="21" fill="${rad(["#2b3d8c", "#1a2560"], 0.4, 0.35, 0.8)}" opacity=".8"/>` +
      Array.from({ length: 12 }, (_, i) => {
        const angle = i * 30 - 90,
          a = (angle * Math.PI) / 180,
          main = i % 3 === 0,
          root = main ? 17 : 18.5;
        return straight(
          32 + Math.cos(a) * root,
          32 + Math.sin(a) * root,
          angle,
          main ? 11.5 : 9.5,
          main ? 7 : 5,
          main ? RUST : i % 2 ? SKY : BLUE,
        );
      }).join("") +
      straight(32, 32, 205, 11.5, 5, SKY) +
      straight(32, 32, -90, 16, 5, SKY) +
      `<circle cx="32" cy="32" r="3" fill="${PALE}" stroke="${EDGE}" stroke-width="1.200"/>`,
  },
  // The lance: a great crystal point, its feathers laid back along the shaft.
  "Skyline Lance": {
    el: "aura",
    scene: () =>
      dawn(12, 6, 0.8) +
      far(
        "M-2 50V38H6V30H13V40H20V34H27V44H36V36H42V28H49V38H56V33H62V42H66V66H-2Z",
        "#3a5cac",
        "#15235a",
      ),
    draw: () =>
      at(
        51.5,
        51.5,
        45,
        0.88,
        stroke("M-22 0H-55", EDGE, 5) +
          stroke("M-22 0H-55", BLUE.own, 2.8) +
          stroke("M-22 -.7H-55", PALE, 0.9) +
          [2, 1, 0]
            .map(
              (i) =>
                straight(-37 - i * 6, -1, 205, 17, 6, i % 2 ? SKY : BLUE) +
                straight(-37 - i * 6, 1, 155, 17, 6, i % 2 ? SKY : BLUE),
            )
            .join("") +
          beak(25, 8.5) +
          path(
            "M-23 -5H-27.500V5H-23Z",
            RUST.own,
            `stroke="${EDGE}" stroke-width="1.200" stroke-linejoin="round"`,
          ),
      ),
  },
};
