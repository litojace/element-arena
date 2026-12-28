/**
 * The face each champion shows only a friend: its comic portrait
 * (docs/story-server.md, "Friendship"). Drawn over the champion's own part
 * drawings (portrait-figure.ts), in its art units. One row a champion.
 */
import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "../../creature-design";
import { creaturePalette as COATS } from "../../creature-palette";
import {
  bigLeaf,
  clawedArm,
  cushion,
  duck,
  feather,
  flower,
  huggedTail,
  hush,
  lanternStaff,
  marshmallow,
  mochi,
  snowflake,
  sparks,
  sprout,
} from "./portrait-props";
import {
  blush,
  fill,
  lid,
  line,
  lookingEye,
  openMouth,
  shiningEye,
  shutEye,
} from "./portrait-strokes";

export interface FriendFace {
  /** The square shown: its middle and its side (WAIST_UP when not given). */
  view?: { x: number; y: number; side: number };
  /** The head's tilt in degrees. */
  tilt?: number;
  /** Replaces the eyes. */
  eyes: string;
  /** Drawn on the head, over what `hide` took away. */
  drawn: string;
  /** Drawings of its own to leave out, by their path (its usual mouth). */
  hide: string[];
  /** Drawings of its own to leave out, by selector (Coilemur's bracers). */
  strip?: string[];
  /** Drawn over the forehead piece, in the head's units. */
  over?: string;
  /** Held in front of the body (portrait-props.ts), behind the front paws. */
  prop?: string;
  /** Leave out what it always carries (Astrabun's mallet). */
  emptyHands?: boolean;
  /** Its parts to leave out. */
  omit?: CreaturePart[];
  /** Leave out the marks drawn on the head (Pyranda's sweat drop). */
  noMarks?: boolean;
  /** Parts to move, and whether they come in front of the face. */
  parts?: { part: CreaturePart; by: string; front?: boolean }[];
}

/** From the waist up, the face about two thirds of the circle's width. */
export const WAIST_UP = { x: 100, y: 82, side: 150 };
/** Both eyes of a pair, as `eye` draws one. */
const pair = (eye: (x: number) => string, apart = 21) =>
  eye(100 - apart) + eye(100 + apart);
const cheeks = (apart = 27, y = 106) =>
  blush(100 - apart, y, 5.6, 3.4) + blush(100 + apart, y, 5.6, 3.4);
/** A part shrunk toward a point, so its tips stay inside the circle. */
const shrunk = (part: CreaturePart, y: number, wide: number, tall = wide) => ({
  part,
  by: `translate(100 ${y}) scale(${wide} ${tall}) translate(-100 -${y})`,
});

/** Shadopus's mask pushed up its brow, cut to its head's own outline. */
const INK_BAND =
  '<path d="M62 63L49 57L54 70Z" fill="#150c2c"/><path d="M65 58Q100 47 135 58L141 71.5Q100 60 59 71.5Z" fill="#150c2c"/>';

/** Lumoth's antennae, short and whole: its own are too fine for this size. */
const ANTENNAE = [-1, 1]
  .map((side) => {
    const x = (v: number) => 100 + side * v;
    const stem = `M${x(9)} 57Q${x(11)} 45 ${x(23)} 43`;
    return (
      line(stem, COATS.lumoth.dark, 6.4) +
      line(stem, COATS.lumoth.light, 3) +
      `<circle cx="${x(25)}" cy="42.5" r="4.4" fill="#ffe27a" stroke="${COATS.lumoth.dark}" stroke-width="2"/>`
    );
  })
  .join("");

export const FRIEND_FACES: Record<CharacterId, FriendFace> = {
  // Caught smiling: it looks away and scratches its cheek.
  wombolder: {
    view: { x: 100, y: 84, side: 150 },
    tilt: -7,
    hide: ["M95 113Q100 115 105 113"],
    eyes:
      lookingEye({
        x: 76,
        y: 87,
        w: 8.5,
        h: 9.5,
        ring: "#8a5a2c",
        look: [-0.9, -0.5],
      }) +
      lookingEye({
        x: 124,
        y: 87,
        w: 8.5,
        h: 9.5,
        ring: "#8a5a2c",
        look: [-0.9, -0.5],
      }) +
      line("M66 74Q74 69 84 73", "#4a2f1c", 4.2) +
      line("M116 71Q126 66 134 72", "#4a2f1c", 4.2),
    drawn:
      line("M92 110.5Q102 119 113 109", "#4a2f1c", 2.6) +
      line("M111.5 107.5Q114.5 108.5 115 111", "#4a2f1c", 2) +
      blush(70, 101, 8, 4.6) +
      blush(127, 102, 7, 4.4),
    parts: [
      {
        part: "armR",
        by: "translate(-9 -5) rotate(-190 138 132)",
        front: true,
      },
    ],
  },
  // Brave for once: no sweat drop, a fist up, a grin with one tooth.
  pyranda: {
    view: { x: 101, y: 82, side: 150 },
    tilt: 5,
    hide: [
      "M93.5 111Q96 108.5 98.5 111Q101 113.5 103.5 111Q105.5 109 107 110.5",
    ],
    noMarks: true,
    eyes:
      shiningEye({ x: 79, ring: "#ffb84d" }) +
      shiningEye({ x: 121, ring: "#ffb84d" }) +
      line("M66 77L88 83", "#5a1f10", 4.4) +
      line("M134 77L112 83", "#5a1f10", 4.4),
    drawn:
      openMouth(100, 109, 8, 7) + fill("M93.5 109.4L96 113L98 110Z", "#ffffff"),
    parts: [
      shrunk("earFar", 60, 0.86, 0.74),
      { part: "armL", by: "translate(11 0) rotate(146 67 128)", front: true },
    ],
  },
  // The ink mask pushed up: its real eyes, and a shy smile.
  shadopus: {
    view: { x: 101, y: 82, side: 160 },
    tilt: -4,
    hide: [
      "M91 108Q99 115 108 106.5",
      "M108 106.5l2 -1.6",
      "M60 88Q100 76 140 88L140 102Q100 92 60 102Z",
      "M60 92L50 86L54 96Z",
    ],
    eyes:
      shiningEye({ x: 82, y: 91, w: 11.5, h: 13.5, ring: "#ff5fc4" }) +
      shiningEye({ x: 118, y: 91, w: 11.5, h: 13.5, ring: "#ff5fc4" }),
    drawn:
      INK_BAND +
      line("M93 109Q100 115.5 107 109", "#e6dcff", 2.4) +
      blush(72, 107, 6.5, 3.8) +
      blush(128, 107, 6.5, 3.8),
  },
  // It always leaves first. This time it waits, hand up for a high five.
  tidefin: {
    view: { x: 99, y: 84, side: 154 },
    tilt: 6,
    hide: ["M88 107Q100 117 112 107"],
    eyes:
      shiningEye({ x: 78, w: 11.2, h: 12.6, ring: "#7cf6ff" }) +
      shiningEye({ x: 122, w: 11.2, h: 12.6, ring: "#7cf6ff" }),
    drawn:
      blush(76, 110, 5.5, 3) +
      blush(124, 110, 5.5, 3) +
      openMouth(100, 105, 11, 9.5),
    parts: [
      {
        part: "ears",
        by: "translate(100 84) scale(.64 .76) translate(-100 -84)",
      },
      {
        part: "armL",
        by: "translate(13 0) rotate(138 69 128) translate(69 128) scale(1.2) translate(-69 -128)",
        front: true,
      },
    ],
  },
  // A static hug: arms wide, a wink, the gentle setting.
  voltkit: {
    tilt: -5,
    hide: [
      "M93.5 106.5Q100 104.5 106.5 106.5Q105.5 115 100 115Q94.5 115 93.5 106.5Z",
    ],
    eyes:
      shiningEye({ x: 79, ring: COATS.voltkit.accent }) +
      shutEye(121, 96, 11, -19),
    drawn: openMouth(100, 106, 10, 9) + cheeks(),
    prop: sparks(47, 105, -28) + sparks(153, 105, 28),
    omit: ["tail"],
    parts: [
      shrunk("ears", 66, 0.84),
      {
        part: "armL",
        by: "translate(0 0) rotate(112 72 133) translate(72 133) scale(1.1) translate(-72 -133)",
        front: true,
      },
      {
        part: "armR",
        by: "translate(0 0) rotate(-112 128 133) translate(128 133) scale(1.1) translate(-128 -133)",
        front: true,
      },
    ],
  },
  // It toasted you a marshmallow. Only one fire.
  cindrake: {
    tilt: 4,
    hide: [
      "M93 108.5Q99 112.5 107 106.5",
      "M96.4 109.6L97.8 113.4L99.4 110.4Z",
    ],
    eyes:
      pair((x) => shiningEye({ x, ring: COATS.cindrake.glow })) +
      line("M69 76Q78 71 87 75", "#7a1f10", 4) +
      line("M113 75Q122 71 131 76", "#7a1f10", 4),
    drawn:
      line("M91 107.5Q100 115.5 109 107.5", "#7a1f10", 2.6) +
      fill("M95 110.4L97 114.6L99.4 111.6Z", "#ffffff") +
      cheeks(),
    prop: marshmallow(45, 97, -8),
    omit: ["tail"],
    parts: [
      shrunk("flame", 50, 0.84, 0.54),
      shrunk("ears", 70, 0.85, 0.8),
      { part: "armL", by: "translate(-14 6) rotate(160 72 131)", front: true },
    ],
  },
  // It heard your steps, and kept you a cushion.
  auralynx: {
    tilt: -4,
    hide: ["M100 106.2V108.4M95.5 109Q97.8 112 100 108.6Q102.2 112 104.5 109"],
    eyes: pair(
      (x) =>
        lookingEye({
          x,
          w: 11,
          h: 12.5,
          ring: COATS.auralynx.glow,
          look: [0.5, 0.1],
        }) + lid({ x, w: 11, h: 12.5 }, 0.2, COATS.auralynx.mid),
    ),
    drawn:
      line(
        "M100 106.2V108.6M92.5 108.6Q96.6 114 100 109.4Q103.4 114 107.5 108.6",
        COATS.auralynx.dark,
        2.4,
      ) + cheeks(26, 107),
    prop: cushion(100, 134),
    omit: ["wings"],
    parts: [
      shrunk("ears", 62, 0.8, 0.62),
      { part: "armL", by: "translate(-7 -3) rotate(-22 72 131)", front: true },
      { part: "armR", by: "translate(7 -3) rotate(22 128 131)", front: true },
    ],
  },
  // You're its favourite light: both paws on its cheeks.
  lumoth: {
    hide: [],
    eyes: pair((x) =>
      shiningEye({ x, w: 12.6, h: 14.4, ring: COATS.lumoth.glow }),
    ),
    drawn:
      openMouth(100, 107, 6.4, 8) +
      blush(74, 109, 5, 3) +
      blush(126, 109, 5, 3),
    over: ANTENNAE,
    omit: ["earFar"],
    parts: [
      shrunk("wings", 120, 0.8, 0.88),
      { part: "armL", by: "translate(-9 1) rotate(188 72 131)", front: true },
      { part: "armR", by: "translate(9 1) rotate(-188 128 131)", front: true },
    ],
  },
  // Three eyes, zero leaks: two shut, the third awake, a wing to its beak.
  mystowl: {
    hide: [],
    eyes: pair((x) => shutEye(x, 91, 11, 13)),
    drawn: cheeks(25, 105),
    over: shiningEye({ x: 100, y: 59, w: 9.4, h: 10.6, ring: "#7cf6ff" }),
    prop: hush(COATS.mystowl.mid),
    parts: [shrunk("earFar", 56, 0.72, 0.7)],
  },
  // It set off yesterday to bring you this.
  terradon: {
    tilt: 8,
    hide: ["M92.5 108Q100 114.5 107.5 108"],
    eyes:
      pair((x) => shiningEye({ x, ring: COATS.terradon.glow })) +
      line("M69 77Q77 71 87 74", COATS.terradon.dark, 3.6) +
      line("M113 74Q123 71 131 77", COATS.terradon.dark, 3.6),
    drawn:
      line("M88 106Q100 118 112 106", COATS.terradon.dark, 2.8) +
      cheeks(27, 108),
    prop: flower(45, 86, -20),
    parts: [
      { part: "armL", by: "translate(-14 3) rotate(150 78 131)", front: true },
    ],
  },
  // The lantern is lit for you. Not haunted. Much.
  duskveil: {
    view: { x: 107, y: 78, side: 178 },
    tilt: -3,
    hide: [],
    eyes: pair(
      (x) =>
        `<ellipse cx="${x}" cy="92" rx="9.4" ry="11.4" fill="${COATS.duskveil.glow}" stroke="none"/><ellipse cx="${x + 2.4}" cy="93.4" rx="4.6" ry="6.4" fill="#0d3b46" stroke="none"/><ellipse cx="${x + 0.4}" cy="89" rx="3.2" ry="3.8" fill="#ffffff" stroke="none"/>`,
      14,
    ),
    drawn:
      line("M92 107Q100 115 108 107", COATS.duskveil.glow, 2.6) +
      blush(78, 105, 4.6, 2.8) +
      blush(122, 105, 4.6, 2.8),
    prop: lanternStaff(149, 137, COATS.duskveil.glow, COATS.duskveil.dark),
    omit: ["tail"],
    parts: [
      { part: "armR", by: "translate(1 0) rotate(-50 120 132)", front: true },
    ],
  },
  // Stuck together now: its own tail in both arms, half for you.
  coilemur: {
    tilt: 5,
    hide: [
      "M93.5 108Q100 112.5 106.5 107.5",
      "M101.5 109.6Q103 116.5 107.4 113Q108.4 110 106 108.6Z",
    ],
    eyes: pair((x) => shiningEye({ x, ring: "#ffb02e" })),
    drawn:
      line(
        "M100 107V109M92 109Q96 114.5 100 109.6Q104 114.5 108 109",
        COATS.coilemur.dark,
        2.4,
      ) + cheeks(25, 109),
    prop: huggedTail(
      COATS.coilemur.accent,
      COATS.coilemur.light,
      COATS.coilemur.dark,
    ),
    strip: ['.fighter-armL [ry="2.6"]', '.fighter-armR [ry="2.6"]'],
    omit: ["tail"],
    parts: [
      shrunk("ears", 62, 0.78, 0.7),
      shrunk("flame", 62, 0.78, 0.7),
      { part: "armL", by: "translate(2 -2) rotate(-30 72 131)", front: true },
      { part: "armR", by: "translate(-2 -2) rotate(30 128 131)", front: true },
    ],
  },
  // A snowflake for you, and only slightly melting.
  glacelle: {
    tilt: -6,
    hide: ["M96.5 109.5Q100 112.6 103.5 109.5"],
    eyes: pair((x) =>
      lookingEye({ x, w: 11.5, h: 13, ring: "#43c6ff", look: [-0.6, 0.6] }),
    ),
    drawn:
      line("M91.5 108Q100 117 108.5 108", COATS.glacelle.dark, 2.4) +
      cheeks(25, 110) +
      '<path d="M126 62Q134 74 129 79Q123 81 121 75Q121 70 126 62Z" fill="#d8f6ff"/>',
    prop: snowflake(51, 110),
    omit: ["wings"],
    parts: [
      shrunk("earFar", 62, 0.84),
      { part: "armL", by: "translate(-5 8) rotate(36 78 135)", front: true },
    ],
  },
  // One feather, for you. It doesn't do this. Ever.
  halcyra: {
    tilt: 6,
    hide: [],
    eyes:
      pair((x) =>
        lookingEye({
          x,
          w: 10.6,
          h: 12,
          ring: COATS.halcyra.glow,
          look: [0.95, -0.35],
        }),
      ) +
      line("M69 77Q78 71 87 75", COATS.halcyra.dark, 3.8) +
      line("M113 75Q122 71 131 77", COATS.halcyra.dark, 3.8),
    drawn: blush(75, 108, 6, 3.6) + blush(125, 108, 6, 3.6),
    prop: feather(49, 99, -14),
    parts: [
      shrunk("ears", 56, 0.95, 0.85),
      { part: "armL", by: "translate(-3 2) rotate(128 76 130)" },
    ],
  },
  // Its eyes are open: only a friend sees them. The ducks approve.
  sunbara: {
    hide: ["M95.5 111Q97.8 114 100 111.6Q102.2 114 104.5 111"],
    eyes: pair(
      (x) => shiningEye({ x, y: 83, w: 10.4, h: 12, ring: "#c9782b" }),
      24,
    ),
    drawn:
      line(
        "M91 110Q95.6 115.6 100 111.4Q104.4 115.6 109 110",
        COATS.sunbara.dark,
        2.4,
      ) + cheeks(27, 103),
    prop: duck(98, 135),
    parts: [
      shrunk("flame", 50, 0.86),
      { part: "armL", by: "translate(-2 -1) rotate(-31 70 131)", front: true },
      { part: "armR", by: "translate(4 -1) rotate(31 130 131)", front: true },
    ],
  },
  // Its last mochi. Half. It is being very brave about it.
  astrabun: {
    tilt: -7,
    hide: [
      "M100 105V107.6M100 107.6Q97.5 110.5 95.5 109.5M100 107.6Q102.5 110.5 104.5 109.5",
      "M98.3 108.2H101.7V111.4H98.3Z",
      "M100 108.2V111.4",
    ],
    eyes:
      pair((x) =>
        lookingEye({
          x,
          w: 11.5,
          h: 13,
          ring: COATS.astrabun.accent,
          look: [-0.8, 0.5],
        }),
      ) +
      line("M69 79Q76 72 86 73", COATS.astrabun.dark, 3.6) +
      line("M114 73Q124 72 131 79", COATS.astrabun.dark, 3.6),
    drawn:
      line(
        "M94.5 111.5Q97 108.6 100 110.4Q103 112.2 105.5 109.6",
        COATS.astrabun.dark,
        2.4,
      ) + cheeks(26, 109),
    prop: mochi(49, 104, -8),
    emptyHands: true,
    parts: [
      shrunk("ears", 60, 0.78, 0.54),
      { part: "armL", by: "translate(-10 5) rotate(148 72 131)", front: true },
    ],
  },
  // It unrolls for you: peeking over its shiniest leaf.
  pangrove: {
    hide: ["M95 111.5Q100 114.5 105 111.5"],
    eyes: pair((x) => shiningEye({ x, y: 91, ring: COATS.pangrove.glow })),
    drawn: cheeks(28, 105),
    prop: bigLeaf(100, 127),
    parts: [
      shrunk("flame", 58, 0.9, 0.75),
      { part: "armL", by: "translate(-10 -2) rotate(172 71 131)", front: true },
      {
        part: "armR",
        by: "translate(10 -2) rotate(-172 129 131)",
        front: true,
      },
    ],
  },
  // One eye awake, for you. It planted you something.
  mossloth: {
    view: { x: 106, y: 83, side: 158 },
    tilt: -8,
    hide: ["M92 110.5Q100 116 108 110.5"],
    eyes:
      shutEye(79, 92, 9.5, 9) +
      shiningEye({
        x: 121,
        y: 92,
        w: 10.6,
        h: 12.4,
        ring: COATS.mossloth.glow,
      }),
    drawn:
      line("M89 109.5Q100 119 111 109.5", COATS.mossloth.dark, 2.6) +
      blush(72, 109, 5, 3) +
      blush(128, 109, 5, 3),
    prop: sprout(152, 113) + clawedArm("url(#mossloth-down-body)"),
    omit: ["armR"],
    parts: [
      shrunk("flame", 60, 0.9, 0.7),
      { part: "armL", by: "translate(5 -7)" },
    ],
  },
};
