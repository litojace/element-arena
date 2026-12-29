import { smiling } from "../../art/mouths";
import { backMark } from "../back-mark";
import { CHAMPION_LINE_MAX, CHAMPION_OUTLINE } from "../../art-outline";
import { mixHex } from "../../champion-markings";
import {
  alongSpine,
  definitions,
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  ribbon,
  ribbonEdge,
  swelling,
  type Pt,
} from "../kit";
import type { Redesign, RedesignView } from "../registry";
import { bodyOf, furOf, headOf } from "./base";
import { fire, matte, metal, rail, rounded, type Spine } from "./materials";
import { blush, lampLight, NECKED, shift, type Kit } from "./soft";
import { armIn, wristOf, type RestingArm } from "./arm-rest";
import { ownArms } from "./own-arms";
import { ARM_POSES } from "./arm-poses";
import { HANGING } from "./limb-motion";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { RAISED_WRIST, raisedArms } from "./raised-arm";

/**
 * Cindrake, polished: the little magma drake whose hair is a fire. Its
 * horns and plates are dark rock that still glows inside.
 */
const BLUSH = "#ff7d6a";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"]) => ({
  p,
  fur: furOf(p, 0.3),
  belly: mixHex(p.light, p.mid, 0.12),
  /** The cool edge of its fire. */
  ember: mixHex(p.mid, p.dark, 0.1),
  rock: p.accent,
  rockLit: mixHex(p.accent, p.light, 0.26),
});

// ----------------------------------------------------------------------- Fire
/** The crest: a coat of flame, a gold heart in it and a white-hot root. */
const CREST = {
  front: {
    edge: "M76 65Q63 52 69 38Q74 29 73 20Q84 26 88 38Q89 24 104 8.8Q103.6 19.6 112 26Q117 31 116 39Q123 34 124 24Q138 40 129 55Q127 62 123 66Q117 72 112 65Q107 74 100 67Q93 74 88 65Q82 71 76 65Z",
    heart:
      "M82 63Q74 53 79 41Q87 45 92 51Q91.6 38 102.6 26Q102.8 34 108 39Q111 44 110 51Q117 48 120 41Q126 52 118 62Q113 66 110 61Q105 69 100 63Q94 69 90 61Q86 66 82 63Z",
    core: "M90 61Q87 52 93 46Q96 51 98 53Q99 45 102 40Q107 48 106 54Q111 53 110 60Q105 66 100 61Q94 66 90 61Z",
  },
  left: {
    edge: "M69 66Q64 50 77 38Q79 46 85 48Q86 26 110 8Q109 22 118 31Q126 27 137 17Q143 40 130 57Q127 66 119 65Q112 72 105 64Q98 73 90 65Q82 74 76 66Q72 69 69 66Z",
    heart:
      "M75 63Q73 54 81 48Q85 54 91 54Q93 38 107 25Q108 36 117 42Q125 39 131 33Q132 47 122 58Q117 65 112 60Q105 68 98 61Q91 68 85 62Q79 67 75 63Z",
    core: "M86 60Q85 54 91 57Q97 57 98 50Q100 43 106 39Q107 47 114 50Q117 55 112 59Q105 65 98 59Q91 65 86 60Z",
  },
};
/** What its two flames are painted from. */
interface FireTones {
  p: Pick<Tones["p"], "glow">;
  ember: string;
}
const crest = (k: Kit, t: FireTones, dir: RedesignView) => {
  const { edge, heart, core } = CREST[dir === "left" ? "left" : "front"];
  const art =
    path(edge, fire(k, "fire", [70, 8], t.p.glow, t.ember)) +
    flat(
      heart,
      k.linear(
        "heart",
        [0, 66, 0, 24],
        [
          [0, "#fff6cf"],
          [0.5, t.p.glow],
          [1, t.p.glow, 0.35],
        ],
      ),
    ) +
    flat(core, "#fffbea", 0.92);
  return dir === "up" ? mirrored(art) : art;
};
/** The small flame at the end of the tail. */
const wick = (k: Kit, t: FireTones, x: number, y: number) =>
  path(
    `M${x - 6} ${y + 2}Q${x - 13} ${y - 8} ${x - 6} ${y - 19}Q${x - 3} ${y - 14} ${x - 1} ${y - 13}Q${x} ${y - 22} ${x + 7} ${y - 28}Q${x + 14} ${y - 13} ${x + 8} ${y - 2}Q${x + 3} ${y + 5} ${x - 6} ${y + 2}Z`,
    fire(k, "wickfire", [y + 4, y - 27], t.p.glow, t.ember),
  ) +
  flat(
    `M${x - 3} ${y}Q${x - 7} ${y - 7} ${x - 3} ${y - 11}Q${x + 1} ${y - 8} ${x + 5} ${y - 15}Q${x + 9} ${y - 7} ${x + 4} ${y - 1}Q${x + 1} ${y + 2} ${x - 3} ${y}Z`,
    "#fff3b8",
  );

// ----------------------------------------------------------------------- Rock
/** A fat, blunt horn of dark rock, glowing toward its tip. */
const HORN =
  "M122 72Q135 67 141 54Q145 44 151 41Q157 45 154 58Q149 75 137 83Q128 87 122 80Q119 75 122 72Z";
/** Without its foot, which the head hides: a smaller texture. */
const HORN_FAR =
  "M130 68Q138 63 141 54Q145 44 151 41Q157 45 154 58Q151 68 145 76H130Z";
const horn = (
  k: Kit,
  t: Tones,
  place: (d: string) => string,
  name: string,
  shape = HORN,
) => {
  const d = place(shape);
  return k.form(
    d,
    k.linear(
      name,
      [126, 80, 158, 40],
      [
        [0, t.rock],
        [0.6, t.rockLit],
        [1, mixHex(t.p.glow, t.ember, 0.45)],
      ],
    ),
    line(
      place("M136 61Q144 68 152 68M129 67Q137 75 145 78"),
      t.p.glow,
      2.4,
      0.75,
    ) + line(place("M143 56Q146 48 151 47"), "#fff2d0", 2.2, 0.7),
  );
};
/**
 * A small drake wing: gold skin between fingers of dark rock, a claw at its
 * wrist. As orange as the body, it was lost behind it (the owner, 25 Dec).
 */
const wing = (k: Kit, t: Tones) => {
  const crease = mixHex(t.ember, t.p.dark, 0.4);
  return (
    k.form(
      "M122 126Q137 111 156 107Q163 107 162 113Q167 125 158 135Q151 131 146 140Q139 137 133 145Q128 141 123 138Q119 132 122 126Z",
      k.linear(
        "wing",
        [124, 142, 162, 106],
        [
          [0, mixHex(t.ember, t.p.glow, 0.2)],
          [0.45, mixHex(t.ember, t.p.glow, 0.6)],
          [1, mixHex(t.p.glow, "#fff3c4", 0.35)],
        ],
      ),
      WING_FINGERS.map((finger) => flat(ribbon(finger), t.rock)).join("") +
        line(
          "M150 114Q157 119 160 126M126 128Q131 135 133 142",
          crease,
          1.6,
          0.45,
        ),
      { kind: "lobe" },
    ) +
    path("M154 106.4Q153 99 158.4 95.4Q159 101 162.4 106.4Z", "#fff0c0") +
    k.form(
      ribbon(WING_BONE),
      k.linear(
        "wingBone",
        [120, 120, 160, 106],
        [
          [0, t.rock],
          [0.5, t.rockLit],
          [1, t.rock],
        ],
      ),
      line("M128 119.6Q140 110.6 154 106.8", "#ffffff", 1.5, 0.35),
    )
  );
};
const WING_FINGERS: readonly Spine[] = [
  [
    [139, 118, 2],
    [148, 124, 1.7],
    [157.6, 134.6, 0.6],
  ],
  [
    [131, 122, 2],
    [139, 129, 1.7],
    [146, 139.6, 0.6],
  ],
];
const WING_BONE: Spine = [
  [121, 130, 3.4],
  [132, 118.6, 3.3],
  [145, 110.4, 3],
  [158, 107.4, 2.7],
  [161, 108, 1.8],
];
/** From the front between cheek and cuff, short of the tail's flame. */
const WING_AT: Record<RedesignView, { place: string; size: number }> = {
  down: { place: "translate(136 124.5) rotate(-16)", size: 0.6 },
  left: { place: "translate(125 126) rotate(-4)", size: 0.74 },
  up: { place: "translate(122 130) rotate(-24)", size: 0.85 },
};
/** The wing in its place, its lines as heavy as the body's though it is small. */
const placedWing = (k: Kit, t: Tones, dir: RedesignView) => {
  const { place, size } = WING_AT[dir],
    pen = Math.min(CHAMPION_LINE_MAX, 2.1 / size).toFixed(2);
  return `<g transform="${place} scale(${size}) translate(-122 -130)" stroke-width="${pen}">${wing(k, t)}</g>`;
};
/**
 * Rounded plates down its back, each with fire showing under it: its top, its
 * height and half its width. The first starts clear of the head, also when that
 * bobs, and the last ends where the tail begins: each is seen whole (the
 * owner, 28 Dec: the head hid the first and the tail lay over the last).
 */
const PLATES = [
  [127.8, 8.6, 8.8],
  [134.8, 7.7, 7.4],
  [141, 6.6, 6],
] as const;
const plates = (k: Kit, t: Tones) =>
  PLATES.map(([top, high, half], i) => {
    const side = top + high * 0.76,
      under = `M${100 - half} ${side}Q100 ${top + high * 1.22} ${100 + half} ${side}`;
    return (
      line(under, t.p.glow, 4.4, 0.9) +
      path(
        `${under}Q${100 + half} ${top + high * 0.3} 100 ${top}Q${100 - half} ${top + high * 0.3} ${100 - half} ${side}Z`,
        matte(
          k,
          `plate${i}`,
          [94, top, 106, top + high * 1.2],
          t.rockLit,
          t.p.dark,
        ),
        ` stroke="${t.p.dark}" stroke-width="1.6"`,
      )
    );
  }).join("");
/**
 * The belly's cream running up the front of the neck in the belly's own curve,
 * scale by scale: one shape with the belly's oval (the shared body's, base.ts),
 * leaving it 30 degrees up each side. `x`: the middle of the neck.
 */
const throat = (
  t: Tones,
  [cx, cy, rx, ry]: readonly [number, number, number, number],
  x: number,
  top: number,
) => {
  const out = rx * Math.cos(Math.PI / 6),
    y = cy - ry / 2;
  /** Along the oval from where it is left, going up. */
  const [dx, dy] = [-rx * 0.16, -ry * 0.277];
  const r = (n: number) => +n.toFixed(2);
  return (
    flat(
      `M${r(cx + out)} ${r(y)}A${rx} ${ry} 0 1 1 ${r(cx - out)} ${r(y)}` +
        `C${r(cx - out - dx)} ${r(y + dy)} ${x - 9} 126 ${x - 9} 112V86H${x + 9}V112` +
        `C${x + 9} 126 ${r(cx + out + dx)} ${r(y + dy)} ${r(cx + out)} ${r(y)}Z`,
      mixHex(t.belly, t.fur.coat, 0.05),
    ) +
    line(
      [top + 8, top + 18, top + 28]
        .map((y) => `M${x - 8} ${y}q8 3.4 16 0`)
        .join(""),
      t.p.mid,
      2,
      0.5,
    )
  );
};
/** The belly's own two rows. */
const scales = (t: Tones, x: number, half: number) =>
  line(
    `M${x - half} 141Q${x} 146 ${x + half} 141M${x - half - 1} 151Q${x} 156 ${x + half + 1} 151`,
    t.p.mid,
    2.4,
    0.55,
  );
const seams = (t: Tones, d: string) =>
  line(d, t.ember, 5, 0.35) + line(d, t.p.glow, 2.2, 0.95);
const bracer = (k: Kit, t: Tones, x: number, y: number, angle: number) =>
  `<g transform="translate(${x} ${y}) rotate(${angle})">${
    path(
      "M-8 -5Q0 -2.6 8 -5L8 4Q0 6.6 -8 4Z",
      metal(k, "bracer", [-8, -5, 8, 5], t.rockLit, t.p.dark),
      ' stroke-width="1.8"',
    ) + dot(0, 0.6, 2.7, 2.7, t.p.glow)
  }</g>`;

// ----------------------------------------------------------------- Tail, head
/** It sweeps out past the wings, so its flame stands clear of them. A costume
 * that armors the tail follows it too. */
export const CINDRAKE_TAIL: Spine = [
  [108, 156, 9],
  [131, 163, 12],
  [153, 160, 11.5],
  [168, 149, 9],
  [172, 137, 5.6],
];
/**
 * From behind it grows out of the middle of the lower back, under the last
 * plate, and swings out to its side to the same flame.
 */
export const CINDRAKE_TAIL_BEHIND: Spine = [
  [98.8, 158.6, 10.4],
  [107.4, 161.6, 11.2],
  [119.6, 163.6, 11.8],
  [137, 163.4, 12],
  [153, 160, 11.5],
  [168, 149, 9],
  [172, 137, 5.6],
];
/** Where the tail's flame stands; a costume may hold its tail another way. */
const wickAt = (spine: Spine = CINDRAKE_TAIL) => {
  const [tip] = alongSpine(spine, 1, [1, 1]);
  return { x: tip.x, y: tip.y - 2 };
};
/** Points all over the tail's flame, for the check that nothing hides it. */
export const tailFlame = (spine?: Spine): [number, number][] => {
  const { x, y } = wickAt(spine);
  return (
    [
      [6, -25],
      [-7, -15],
      [3, -17],
      [10, -15],
      [-9, -8],
      [0, -8],
      [9, -6],
      [-6, 0],
      [4, -1],
    ] as const
  ).map(([dx, dy]) => [x + dx, y + dy]);
};
const tail = (k: Kit, t: Tones, back: boolean, skin: string | null) => {
  const { x, y } = wickAt();
  return (
    (back
      ? tailBehind(k, t, skin)
      : k.form(
          ribbon(CINDRAKE_TAIL),
          k.linear(
            "tail",
            [120, 168, 168, 128],
            [
              [0, t.fur.deep],
              [0.6, t.fur.mid],
              [1, t.fur.coat],
            ],
          ),
          rounded(CINDRAKE_TAIL, 11, t.p.dark),
          { outline: ribbonEdge(CINDRAKE_TAIL, [0, 0]) },
        )) +
    lampLight(k, "wick", t.p.glow, [x, y - 12, 14], 0.6) +
    wick(k, t, x, y)
  );
};
/** Through cloth: the same, its root rounded off. */
const CLOTHED_ROOT: Spine = [
  [94, 157.4, 7.6],
  [98, 159, 10.6],
  ...CINDRAKE_TAIL_BEHIND.slice(1),
];
/** The slit in the cloth that it comes out of: a dark lip past the root. */
const opening = (t: Tones) =>
  flat(
    "M106 148.6Q96.4 144.4 91.6 150.2Q87.2 157.6 89.8 165.2Q92.6 171.6 101 171.4Z",
    mixHex(t.p.dark, "#120a12", 0.55),
  );
/** The looks with a bare lower back, for the tail to grow out of. */
const BARE_BACK: ReadonlySet<string> = new Set(
  ["birthstone", "ashen", "coral", "lime-flame", "astral-court"].map(
    (look) => `cindrake-${look}`,
  ),
);
/**
 * On a bare back its root is open: the coat runs from the body into the tail,
 * clear of the last plate, and the outline thins away on both sides. Through
 * cloth it has an edge.
 */
const tailBehind = (k: Kit, t: Tones, skin: string | null) => {
  const bare = !skin || BARE_BACK.has(skin),
    spine = bare ? CINDRAKE_TAIL_BEHIND : CLOTHED_ROOT,
    shape = ribbon(spine);
  const coat = bare
    ? k.linear(
        "tailRoot",
        [97, 153, 103, 162],
        [
          [0, t.fur.mid, 0],
          [1, t.fur.mid],
        ],
      )
    : t.fur.mid;
  const shade = k.linear(
    "tail",
    [100, 154, 156, 166],
    [
      [0, t.fur.deep, 0],
      [0.4, t.fur.deep],
      [0.75, t.fur.mid],
      [1, t.fur.coat],
    ],
  );
  return (
    (bare ? "" : opening(t)) +
    k.form(
      shape,
      coat,
      flat(shape, shade) +
        line(rail(spine, 0.78, [0.3, 0.96]), t.p.dark, 6.8, 0.34) +
        line(rail(spine, -0.42, [0.24, 0.96]), "#ffffff", 3.7, 0.6),
      { outline: bare ? ribbonEdge(spine, [1, 1]) : shape },
    ) +
    (bare
      ? ROOT_ENDS.map((end) =>
          flat(swelling(end, CHAMPION_OUTLINE), t.fur.ink),
        ).join("")
      : "")
  );
};
/** Where its outline runs out on the back, from the tail on. */
const ROOT_ENDS: readonly (readonly Pt[])[] = [
  [
    [108, 173.2],
    [104.8, 172.5],
    [98.4, 171.1],
    [92.6, 167.2],
    [88.4, 159.8],
  ],
  [
    [113.2, 151.2],
    [110, 150.7],
    [106.6, 149.6],
    [103.6, 147.2],
  ],
];
/** Both flames in a costume's own colors, laid over the ones it was born with. */
export const flamesIn = (glow: string, ember: string) => {
  const t: FireTones = { p: { glow }, ember };
  return {
    crest: (dir: RedesignView) => (k: Kit) => crest(k, t, dir),
    wick: (k: Kit, spine?: Spine) => {
      const { x, y } = wickAt(spine);
      return wick(k, t, x, y);
    },
  };
};
/** A crooked little smile with one fang. */
const smirk = (t: Tones, x: number) =>
  smiling(
    path(
      `M${x - 4.4} 109.4L${x - 2.8} 114L${x - 0.6} 109.8Z`,
      "#ffffff",
      ' stroke-width="1.1"',
    ) + line(`M${x - 8} 107.6Q${x} 112.8 ${x + 8} 106.4`, t.p.dark, 2.2),
    [x, 109, 8],
    t.p.dark,
  );
const nostril = (t: Tones, x: number) => dot(x, 102, 1.5, 1.2, t.p.dark, 0.7);
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  const firelight = lampLight(k, "firelight", t.p.glow, [100, 56, 34], 0.75);
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      firelight + seams(t, "M100 76L94 85L103 93L98 103"),
    );
  if (dir === "left")
    return (
      headOf(
        k,
        t.fur,
        "muzzle",
        firelight +
          seams(t, "M127 80L120 88L127 96L122 104") +
          blush(k, [[100, 107]], BLUSH, [10, 6.4]),
      ) +
      nostril(t, 58) +
      smirk(t, 66)
    );
  return (
    headOf(
      k,
      t.fur,
      "front",
      firelight +
        seams(t, "M62 74L68 81L63 88M138 74L132 81L137 88") +
        blush(
          k,
          [
            [66, 108],
            [134, 108],
          ],
          BLUSH,
          [10, 6.4],
        ),
    ) +
    nostril(t, 97) +
    nostril(t, 103) +
    smirk(t, 100)
  );
};

export const cindrakePolished: Redesign = {
  palette: {
    light: "#ffe0b0",
    mid: "#f8693c",
    dark: "#5a2015",
    glow: "#ffd24d",
    accent: "#4b2620",
  },
  ...ownArms(ARM_POSES.cindrake, HANGING),
  tailLift: 0.065,
  wingSpread: 1.06,
  crestForward: 13,
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  groundDrop: 4.2,
  draw({
    dir,
    eye,
    prefix,
    palette,
    replaced,
    arms,
    sleeve,
    sleeveless,
    skin,
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette),
      back = dir === "up",
      side = dir === "left";
    /** The bracer on the wrist of an arm at rest. */
    const worn = (arm: RestingArm) => {
      const { x, y, angle } = wristOf(arm);
      return bracer(k, t, x, y, angle);
    };
    const wornOn = (left: boolean) =>
      worn(armIn(ARM_POSES.cindrake, dir, left));
    const wings = placedWing(k, t, dir);
    return {
      layers: {
        ...bodyOf(k, dir, {
          fur: t.fur,
          belly: t.belly,
          sleeve,
          sleeveless,
          rest: ARM_POSES.cindrake,
          torso: NECKED,
          marks: {
            down: throat(t, [100, 151, 22, 21], 100, 92) + scales(t, 100, 18),
            left: throat(t, [80, 149, 16, 22], 84, 84) + scales(t, 78, 18),
            up: backMark("plates", plates(k, t), skin),
          },
          onArm: {
            left: back ? "" : wornOn(true),
            right: back ? "" : wornOn(false),
            side: side ? wornOn(false) : "",
            far: side ? worn(ARM_POSES.cindrake.far) : "",
          },
        }),
        ...(arms === "raised" &&
          raisedArms(k, dir, {
            fur: t.fur,
            pad: t.belly,
            sleeve,
            sleeveless,
            worn: back ? "" : bracer(k, t, 0, RAISED_WRIST, 0),
          })),
        tail: tail(k, t, back, skin),
        wings: side ? wings : wings + mirrored(wings),
        earFar: side
          ? // The far horn grows from behind the flames.
            group(
              horn(k, t, shift(0), "hornFar", HORN_FAR),
              "translate(-36 -9)",
            )
          : horn(k, t, shift(0), "hornR") +
            mirrored(horn(k, t, shift(0), "hornL")),
        ears: side
          ? group(horn(k, t, shift(0), "hornNear"), "translate(-17 -8)")
          : "",
        head: head(k, t, dir),
        eyes: back
          ? ""
          : side
            ? eye(78, palette.glow, 9, 11)
            : eye(79, palette.glow, 9, 11) + eye(121, palette.glow, 9, 11),
        flame: replaced.includes("flame") ? "" : crest(k, t, dir),
      },
      defs: k.take(),
    };
  },
};
