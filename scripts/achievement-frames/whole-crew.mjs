// The Whole Crew frame (the Champions section, Legendary): all eighteen
// champions shoulder to shoulder round a gold hoop, the way friends crowd
// into a photo. Each is known by its own ears, horns or crest and its colors.
import {
  at,
  both,
  crystal,
  flame,
  GOLD,
  hoop,
  pt,
  star,
} from "../boss-frames/kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";
import { svg } from "../story-frames/kit.mjs";
import { ellipse, fill, front, inked, line } from "./kit.mjs";

const INK = "#1d1524";
const W = 1.25;
/** Every face has the same make: a round head, a lit crown, two bright eyes. */
const skull = (color, light, rx = 7.8, ry = 7) =>
  ellipse(0, 0, rx, ry, color, `stroke='${INK}' stroke-width='${W}'`) +
  ellipse(-0.8, -ry * 0.5, rx * 0.62, ry * 0.3, light, "opacity='.75'");
const eyes = (x = 3.1, y = 0.6, r = 1.75) =>
  [-x, x]
    .map(
      (e) =>
        ellipse(e, y, r, r * 1.15, INK) +
        `<circle cx='${e - 0.5}' cy='${y - 0.7}' r='.65' fill='#fff'/>`,
    )
    .join("");
const nose = (y = 3, color = INK) => ellipse(0, y, 1.1, 0.8, color);
const muzzle = (color, y = 3.2, rx = 3.6, ry = 2.5) =>
  ellipse(0, y, rx, ry, color);
const ear = (d, color) => both(inked(d, color, INK, W));
const inner = (d, color) => both(fill(d, color));

const ROUND_EAR =
  "M-7.800 -2C-10.800 -5 -9.400 -9.600 -6 -9.200C-3.600 -9 -2.400 -7 -3 -5.400Z";
const ROUND_INNER =
  "M-7 -4.200C-8.400 -6 -7.600 -8 -6 -7.800C-5 -7.600 -4.400 -6.800 -4.800 -5.800Z";
const POINT_EAR = "M-7.600 -1.600L-8.600 -11L-1.800 -6Z";
const POINT_INNER = "M-6.800 -4L-7.300 -8.800L-3.800 -6.200Z";

/** In the order they stand, clockwise from the top. */
const CREW = {
  voltkit: () =>
    ear(
      "M-6.600 -3C-11 -6.600 -11.600 -11.600 -9 -12C-6 -12.200 -3 -9 -2.400 -6Z",
      "#ffd23c",
    ) +
    inner(
      "M-7.200 -6C-9.200 -8.400 -9.200 -10.600 -8.400 -10.600C-7 -10.400 -5.400 -8.600 -4.800 -7Z",
      "#7a4a1c",
    ) +
    skull("#ffd23c", "#fff3a8") +
    inked(
      "M-7.800 -3.600C-4 -6.200 4 -6.200 7.800 -3.600V-1.800C4 -4 -4 -4 -7.800 -1.800Z",
      "#5a3b22",
      INK,
      0.8,
    ) +
    both(
      `<circle cx='-2.700' cy='-4.600' r='2' fill='#8fe4ff' stroke='${INK}' stroke-width='1'/>`,
    ) +
    eyes(3.2, 1) +
    both(ellipse(-5.3, 3.1, 1.3, 1, "#ff8a4c")) +
    nose(3),
  cindrake: () =>
    at(0, -5, 0, flame(8, 3)) +
    ear(
      "M-4.600 -5C-5 -8.400 -7.400 -9.800 -9.600 -9.800C-9.400 -7 -8.800 -4.800 -6.800 -2.800Z",
      "#ffdf9c",
    ) +
    skull("#e8452f", "#ff9a6a") +
    muzzle("#ffd9a0", 3.2, 4.4, 2.7) +
    eyes() +
    both(ellipse(-1.2, 2.6, 0.5, 0.5, INK)),
  tidefin: () =>
    both(
      [-34, -66, -98]
        .map((t, i) =>
          at(
            -6,
            -1.4 + i * 1.1,
            t,
            inked(
              "M-1.300 0C-2 -3 -1.600 -5 0 -6.200C1.600 -5 2 -3 1.300 0Z",
              "#ff86ae",
              INK,
              1,
            ),
          ),
        )
        .join(""),
    ) +
    skull("#38c6c4", "#aef4ea") +
    muzzle("#c9fbf1", 3.4, 4.2, 2.4) +
    eyes(3.6, 0.4) +
    line("M-1.600 3C-.8 4 .8 4 1.600 3", INK, 0.9),
  auralynx: () =>
    ear(POINT_EAR, "#8f9cf0") +
    inner(POINT_INNER, "#e5d9ff") +
    both(
      at(
        -7.9,
        -9,
        -4,
        crystal(
          { light: "#ffffff", mid: "#8ff0ff", dark: "#3f9fe0", ink: INK },
          3.4,
          1.5,
        ),
      ),
    ) +
    skull("#8f9cf0", "#dfe3ff") +
    ear("M-7 1.400L-10.400 5.600L-5 5.400Z", "#e8ecff") +
    muzzle("#f3f4ff") +
    eyes() +
    nose(2.6, "#ff8fb4"),
  lumoth: () =>
    both(
      line("M-2 -6C-2.600 -9 -5 -11 -8 -10.400", INK, 2.2) +
        line("M-2 -6C-2.600 -9 -5 -11 -8 -10.400", "#fff0b4", 1) +
        `<circle cx='-8.200' cy='-10.200' r='1.900' fill='#ffe36b' stroke='${INK}' stroke-width='1'/>`,
    ) +
    skull("#9be8c0", "#effff0") +
    both(ellipse(-7, 4.6, 2.8, 2, "#fff", `stroke='${INK}' stroke-width='1'`)) +
    ellipse(0, 5.8, 4.6, 2, "#fff", `stroke='${INK}' stroke-width='1'`) +
    eyes(3.3, 0.4, 2),
  mystowl: () =>
    ear(
      "M-7.400 -2C-9 -5.600 -9.800 -8.600 -9.600 -11C-6.400 -10 -3.400 -8.400 -1.600 -5.600Z",
      "#a63a98",
    ) +
    skull("#c94fb4", "#ffb3ea", 8, 7.2) +
    both(
      ellipse(
        -3.3,
        0.4,
        3.5,
        3.6,
        "#ffe9f8",
        `stroke='${INK}' stroke-width='.9'`,
      ),
    ) +
    eyes(3.2, 0.5, 1.9) +
    inked("M-1.300 2L0 4.800L1.300 2Z", "#ffb52e", INK, 0.9),
  terradon: () =>
    line("M0 -6V-9", INK, 2.2) +
    line("M0 -6V-9", "#5fae3c", 1.1) +
    [0, 72, 144, 216, 288]
      .map((t) =>
        at(
          0,
          -10.4,
          t,
          ellipse(
            0,
            -1.7,
            1.3,
            1.7,
            "#ff9cc0",
            `stroke='${INK}' stroke-width='.700'`,
          ),
        ),
      )
      .join("") +
    `<circle cy='-10.400' r='1.200' fill='#ffe066'/>` +
    skull("#c9a860", "#f4dfa4", 8, 6.8) +
    inked(
      "M-7.600 -2.200C-6.400 -7.600 6.400 -7.600 7.600 -2.200C4 -4.400 -4 -4.400 -7.600 -2.200Z",
      "#6f9a44",
      INK,
      1,
    ) +
    eyes(3.4, 0.8) +
    line("M-1.800 3.600C-.8 4.400 .8 4.400 1.800 3.600", INK, 0.9),
  duskveil: () =>
    inked(
      "M0 -11.600C-5 -9.600 -9 -5 -8.800 1.600C-8.600 6 -5 7.400 0 7.400C5 7.400 8.600 6 8.800 1.600C9 -5 5 -9.600 0 -11.600Z",
      "#6a3fb4",
      INK,
      W,
    ) +
    line("M-6.800 -2C-6 -5.600 -3.400 -8 -.6 -9.400", "#b794f0", 1.5) +
    ellipse(0, 1.2, 6, 4.8, "#1c1230") +
    [-2.6, 2.6].map((x) => ellipse(x, 1, 1.5, 1.9, "#ffe36b")).join("") +
    star(0, -6.4, 1.9, "fill='#ffe36b'"),
  coilemur: () =>
    line(
      "M5 -3C12 -3 12 -11.600 6.400 -11.400C2.800 -11 3.200 -7 6 -7.400",
      INK,
      3.6,
    ) +
    line(
      "M5 -3C12 -3 12 -11.600 6.400 -11.400C2.800 -11 3.200 -7 6 -7.400",
      "#eceff6",
      2.1,
      "stroke-dasharray='2.400 2.400'",
    ) +
    ear(ROUND_EAR, "#c7ccd8") +
    inner(ROUND_INNER, "#6b7284") +
    skull("#dfe3ec", "#ffffff") +
    both(ellipse(-3.2, 0.6, 2.9, 2.9, "#4a4f60")) +
    both(
      ellipse(-3.1, 0.6, 1.6, 1.9, "#ffbe3c") + ellipse(-3, 0.7, 0.7, 1.1, INK),
    ) +
    nose(3.6),
  pyranda: () =>
    ear(ROUND_EAR, "#c9502a") +
    inner(ROUND_INNER, "#fff0dc") +
    skull("#dd6330", "#ffb07a") +
    both(
      ellipse(-5.2, 2, 2.3, 2.7, "#fff3e2") +
        ellipse(-3.2, -2.7, 1.5, 0.9, "#fff3e2"),
    ) +
    muzzle("#fff3e2", 3.6, 2.9, 2.2) +
    eyes() +
    nose(2.7),
  glacelle: () =>
    [-38, 0, 38]
      .map((t) =>
        at(
          0,
          -4.6,
          t,
          crystal(
            { light: "#ffffff", mid: "#9fe6ff", dark: "#4aa4dc", ink: INK },
            7.6,
            1.9,
          ),
        ),
      )
      .join("") +
    skull("#bfeaff", "#ffffff") +
    inked(
      "M-7.800 -.8C-7 -5.800 -3 -7 0 -7C3 -7 7 -5.800 7.800 -.8C5 -3.800 2 -3.600 0 -2.400C-2 -3.600 -5 -3.800 -7.800 -.8Z",
      "#f4fdff",
      INK,
      0.9,
    ) +
    eyes(3.1, 1) +
    both(ellipse(-5.2, 3.2, 1.4, 0.9, "#ffa9c8")),
  halcyra: () =>
    [-30, -6, 18]
      .map((t, i) =>
        at(
          0.6,
          -4.6,
          t,
          inked(
            "M-1.500 0C-2 -4 -1 -6.600 .6 -7.800C1.800 -5.600 2 -3 1.400 0Z",
            ["#1f63c4", "#2f8be8", "#1f63c4"][i],
            INK,
            1,
          ),
        ),
      )
      .join("") +
    skull("#2f8be8", "#a4dcff") +
    fill(
      "M-7 2.200C-5 6.800 5 6.800 7 2.200C4 3.800 -4 3.800 -7 2.200Z",
      "#ffa04a",
    ) +
    eyes(3.3, -0.2) +
    `<circle cx='3.300' cy='-.2' r='2.800' fill='none' stroke='#ffd24a' stroke-width='1.100'/>` +
    inked("M-1.600 1.800L0 6.200L1.600 1.800Z", "#3a3346", INK, 0.8),
  sunbara: () =>
    ear(
      "M-7 -3.600C-8.800 -5.600 -7.600 -7.800 -5.600 -7.200C-4.400 -6.800 -4 -5.800 -4.400 -4.800Z",
      "#8f5f38",
    ) +
    `<circle cy='-8.200' r='3.100' fill='#ffb52e' stroke='${INK}' stroke-width='1.100'/>` +
    fill(
      "M.2 -11C1.600 -13 3.600 -12.600 4 -11.400C2.600 -10.600 1.200 -10.400 .2 -11Z",
      "#5fae3c",
    ) +
    skull("#b98250", "#e6b985", 8, 6.8) +
    inked(
      "M-4.600 1.600C-4.600 -.4 4.600 -.4 4.600 1.600V4.400C4.600 6.600 -4.600 6.600 -4.600 4.400Z",
      "#9a683c",
      INK,
      0.9,
    ) +
    both(
      line("M-5.600 -.800C-4.800 -1.600 -3.600 -1.600 -2.900 -.8", INK, 1.2) +
        ellipse(-1.4, 2.2, 0.7, 0.5, INK),
    ),
  astrabun: () =>
    ear(
      "M-5.400 -4C-8 -9 -7 -13.600 -4.800 -13.600C-2.400 -13.600 -1 -9.600 -1.400 -5.600Z",
      "#c9b2f4",
    ) +
    inner(
      "M-4.400 -6C-5.800 -9 -5.400 -11.800 -4.600 -11.800C-3.400 -11.600 -2.600 -9 -2.800 -6.600Z",
      "#ffc4e2",
    ) +
    skull("#c9b2f4", "#f6ecff") +
    fill(
      "M.8 -5.800A2.200 2.200 0 1 0 2 -2.800A1.800 1.800 0 0 1 .8 -5.800Z",
      "#ffe36b",
    ) +
    muzzle("#f8f0ff", 3.4, 3, 2.1) +
    eyes() +
    nose(2.7, "#ff7fb0"),
  wombolder: () =>
    ear(ROUND_EAR, "#7d5b45") +
    inner(ROUND_INNER, "#c79a80") +
    skull("#94705a", "#cfa88c", 8.2, 7) +
    inked("M-5 -6C-3 -8.600 3 -8.600 5 -6L3 -4.400H-3Z", "#a9adb8", INK, 1) +
    line("M-3 -6.400C-1.400 -7.200 .6 -7.200 2 -6.800", "#eef0f5", 1) +
    eyes(3.5, 0.2) +
    ellipse(0, 2.7, 2.3, 1.6, "#3c2a26"),
  shadopus: () =>
    both(
      inked(
        "M-4 4C-6 8.400 -10 7.400 -9.400 4.400C-9 3 -7.400 3.400 -7.600 4.600",
        "#5b3a9a",
        INK,
        1,
      ),
    ) +
    ellipse(0, -1.8, 7.6, 8, "#6f49b8", `stroke='${INK}' stroke-width='${W}'`) +
    ellipse(-2, -6.2, 3.4, 2.2, "#b79cf0", "opacity='.8'") +
    inked(
      "M-7.800 -1.800C-3 -.6 3 -.6 7.800 -1.800V1.600C3 2.800 -3 2.800 -7.800 1.600Z",
      "#26203c",
      INK,
      0.9,
    ) +
    inked("M7 -.600L11 -3.200L10.400 .2L11 2.600Z", "#3a3158", INK, 0.8) +
    both(line("M-4.200 .6H-2.200", "#ffe36b", 1.3)) +
    line("M-1.300 4.200C-.6 4.800 .6 4.800 1.300 4.200", INK, 0.9),
  pangrove: () =>
    skull("#e7cf9a", "#fff1cb", 7.4, 6.6) +
    [
      [-5.2, -3, -46],
      [5.2, -3, 46],
      [-2.8, -5, -22],
      [2.8, -5, 22],
      [0, -4.4, 0],
    ]
      .map(([x, y, t], i) =>
        at(
          x,
          y,
          t,
          inked(
            "M0 2.400C-3.400 0 -3 -4.400 0 -6.400C3 -4.400 3.400 0 0 2.400Z",
            i % 2 ? "#5cae48" : "#3f8f3c",
            INK,
            1,
          ) + line("M0 .6V-4", "#b6e88a", 0.8),
        ),
      )
      .join("") +
    eyes(3.2, 0.9) +
    muzzle("#fff6de", 3.8, 2.4, 1.6) +
    nose(3),
  mossloth: () =>
    skull("#a98e6a", "#d8c29a", 8.2, 7.2) +
    inked(
      "M-7.800 -2.400C-8 -8 -3 -9.600 0 -8.800C4 -10 8.200 -7 7.800 -2.400C6.200 -4.200 5 -2.600 3.600 -4.200C2.200 -2.800 1 -4.400 -.4 -3.400C-2 -4.800 -3.600 -2.800 -5 -4C-6 -3 -7 -3.600 -7.800 -2.400Z",
      "#6fae48",
      INK,
      1,
    ) +
    ellipse(0, 1.6, 5.8, 3.9, "#f2e2c0") +
    both(
      ellipse(
        -3.3,
        0.9,
        2.1,
        1.4,
        "#6b4f36",
        "transform='rotate(-20 -3.300 .9)'",
      ) + line("M-4.400 .9C-3.800 1.600 -2.800 1.600 -2.300 .9", "#fff", 0.9),
    ) +
    nose(2.4) +
    line("M-1.600 3.800C-.6 4.600 .6 4.600 1.600 3.800", INK, 0.9),
};

const SEATS = Object.values(CREW);
const angle = (i) => -90 + (i * 360) / SEATS.length;
const SEAT_R = 59.6;

export function wholeCrewRing() {
  // Dark between the faces, so each stands out; the hoop runs under them.
  let b = `<circle r='56' fill='none' stroke='${GOLD.ink}' stroke-width='14'/><circle r='56.400' fill='none' stroke='#5a3a1c' stroke-width='10.600'/>`;
  b += hoop(51.2, 4.6, GOLD);
  return svg(pastPortrait("out", b));
}

/** The lower faces stand in front of the ones above them. */
export const wholeCrewFront = front([-70, -84, 140, 162], () =>
  SEATS.map((draw, i) => ({ draw, at: pt(SEAT_R, angle(i)) }))
    .sort((a, b) => a.at[1] - b.at[1])
    .map(({ draw, at: [x, y] }) => at(x, y + 1, 0, draw(), 1.04))
    .join(""),
);
