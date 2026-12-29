import { smiling } from "../../art/mouths";
import { mark } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import { commonMarks } from "../../skins/common-marks";
import { HEAD_MARK } from "../../art/head-mark";
import {
  alongSpine,
  bars,
  definitions,
  airLight,
  dot,
  flat,
  line,
  path,
  ribbon,
  ribbonEdge,
} from "../kit";
import { sided } from "../limbs";
import { earsInProfile } from "../near-ear";
import type { Layers, Redesign, RedesignContext } from "../registry";
import { EAR_ROOT } from "./base";
import { metal, rounded, type Spine } from "./materials";
import {
  ball,
  bodyCoat,
  backTicks,
  blush,
  crownTicks,
  lowered,
  sheen,
  shift,
  stub,
  underHead,
  TODAY_FIGURE,
  torsoOver,
  type Figure,
  type Fur,
  type Kit,
} from "./soft";
import { ownArms } from "./own-arms";
import {
  drawnBehind,
  roundedBehind,
  staysFrom,
  type TailBehind,
  middleOf,
} from "./tail-behind";
import { ARM_POSES } from "./arm-poses";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { HANGING } from "./limb-motion";
import { armIn, restingArm, wristOf, type RestingArm } from "./arm-rest";
import { RAISED_WRIST, raisedArms } from "./raised-arm";

/**
 * Coilemur, cute first: a silly little lemur, tongue out, whose fat ringed
 * tail is a horseshoe magnet with a spark at its end. Today's
 * proportions, softened.
 */
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#ff8fa6";
const TONGUE = "#ff7d9c";
/** The toy magnet's shaded side: a deeper red, never brown. */
const MAGNET_SHADE = "#a3122a";

function tonesOf({ palette: p, replaced, skin }: RedesignContext) {
  const { mask } = commonMarks(skin);
  const fur: Fur = {
    lit: mixHex(p.light, p.mid, 0.12),
    coat: mixHex(p.light, p.mid, 0.6),
    mid: p.mid,
    deep: mixHex(p.mid, p.dark, 0.26),
    ink: p.dark,
  };
  return {
    p,
    fur,
    /** A skin's headwear takes the ear magnet's place, and the tuft's. */
    hatted: replaced.includes("flame"),
    cream: mixHex(p.light, "#ffffff", 0.45),
    /** The lemur's eye patch: a soft plum, not a black hole. */
    patch: mask ?? mixHex(p.dark, p.mid, 0.62),
    /** A skin named for its mask wears it wide. */
    masked: mask !== undefined,
    steel: mixHex("#d3d9e6", p.light, 0.15),
    copperLit: mixHex(p.accent, "#ffe9c4", 0.5),
    copperDeep: mixHex(p.accent, p.dark, 0.3),
  };
}

/** How one build is put together. */
interface Build {
  head: string;
  profile: string;
  eye: { out: number; side: number; dy: number; w: number; h: number };
  /** One ear, for the viewer's right; its inside. */
  ear: { edge: string; inner: string; far: number; near: number };
  /** The eye patch round an eye at (0, 0): how far it reaches. */
  patch: readonly [number, number];
  muzzle: number;
  figure: Figure;
  tail: { front: Spine; side: Spine; turns: number };
  /** Where the toy magnet is clipped, front and side; none on the cuter. */
  clip?: { front: readonly [number, number]; side: readonly [number, number] };
}
const BUILD: Build = {
  head: "M100 54Q125 54 136 70Q143 80 143 92Q143 108 129 117Q117 124 100 124Q83 124 71 117Q57 108 57 92Q57 80 64 70Q75 54 100 54Z",
  profile:
    "M100 54Q122 54 133 70Q140 80 139 93Q138 108 125 116Q113 123 96 123Q78 123 66 118.5Q52 116 49.5 108.5Q49 102 57 97Q56 82 65 70Q77 54 100 54Z",
  eye: { out: 21, side: 78, dy: 1, w: 8.8, h: 10.4 },
  ear: {
    edge: "M119 70Q125 38 147 26.5Q151.8 24 152.5 31Q153 56 138 80",
    inner: "M127 68Q132 46 145 36Q147.5 36 147.4 39Q146 58 135 73Z",
    far: -45,
    near: -16,
  },
  patch: [16, 15],
  muzzle: 109,
  figure: TODAY_FIGURE,
  clip: { front: [138, 47], side: [125, 44] },
  tail: {
    turns: 8,
    front: [
      [106, 157, 8],
      [127, 163, 9],
      [142, 148, 9.6],
      [143, 124, 9.8],
      [148, 103, 10],
      [163, 95, 10],
      [176, 106, 9.8],
      [177, 124, 9.6],
    ],
    side: [
      [112, 157, 8],
      [130, 162, 9],
      [142, 148, 9.6],
      [143, 124, 9.8],
      [148, 103, 10],
      [163, 95, 10],
      [176, 106, 9.8],
      [177, 124, 9.6],
    ],
  },
};

// ----------------------------------------------------------------------- Tail
/** A four-pointed spark with soft sides. */
const spark = (x: number, y: number, r: number, fill: string) =>
  path(
    `M${x} ${y - r}Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y}Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r}Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y}Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z`,
    fill,
    ' stroke-width="1.5"',
  );
/** The spark arcs from one end of the horseshoe to the other. */
const arc = (from: number, to: number, y: number, t: Tones) => {
  const w = to - from;
  const bolt = `M${from} ${y - 2}L${from + w * 0.3} ${y + 3.4}L${from + w * 0.42} ${y - 1.6}L${from + w * 0.62} ${y + 2.6}L${from + w * 0.72} ${y - 3}L${to} ${y + 1}`;
  return (
    line(bolt, t.p.dark, 5.4) +
    line(bolt, t.p.glow, 3) +
    line(bolt, "#fffdf0", 1.2)
  );
};
/** From behind: wound with copper right from the middle of its back. */
const ROOT = {
  own: BUILD.tail.front,
  from: 2,
  root: [
    [100, 150, 8.6],
    [102.6, 158.6, 9],
    [111, 164.4, 9],
    [122, 165, 9],
    [133.4, 159.6, 9.2],
  ],
} as const;
/** The middle of its tail from behind, root to tip. */
export const COILEMUR_TAIL_BEHIND = middleOf(ROOT);
const BEHIND: TailBehind = {
  stays: staysFrom(BUILD.tail.front, 2),
  outer: [
    [90.6, 151],
    [91.8, 158.6],
    [95.6, 165.4],
    [102.4, 171],
    [112, 174.4],
    [124, 174.4],
    [136, 169.4],
    [146, 160.6],
  ],
  inner: [
    [130, 150.6],
    [121.4, 155.6],
    [113.4, 154.6],
    [109, 149.6],
  ],
};
/** Where its copper starts on that root. */
const ROOT_RINGS = [0.14, 0.4, 0.66, 0.92] as const;
/** The tail: a steel horseshoe wound with fat copper rings. */
function magnet(k: Kit, t: Tones, spine: Spine, turns: number, back: boolean) {
  const [tip] = alongSpine(spine, 1, [1, 1]);
  const half = tip.half;
  // The spark hangs in the horseshoe's mouth, between its two ends.
  const [leg] = alongSpine(spine, 1, [0.42, 0.42]);
  const gap = {
    from: leg.x + leg.half - 1.5,
    to: tip.x - half + 1.5,
    y: tip.y,
  };
  const middle = (gap.from + gap.to) / 2;
  const step = 0.8 / turns;
  const wound = alongSpine(spine, turns, [0.13, 0.13 + 0.8 - step]),
    // From behind the root's own rings take the place of the first ones.
    places = back
      ? [
          ...ROOT_RINGS.flatMap((at) => alongSpine(ROOT.root, 1, [at, at])),
          ...wound.filter((_, i) => 0.13 + i * step > ROOT.from / 7),
        ]
      : wound,
    rings = bars(places, 0.5),
    inside = bars(
      places.map((p) => ({ ...p, half: p.half - 4 })),
      0.5,
    );
  const copper =
    line(rings, t.copperDeep, half * 1.16) +
    line(rings, t.p.accent, half * 0.92);
  const light = k.radial(
    "lamp",
    [middle, gap.y, 24],
    [
      [0, t.p.glow, 0.75],
      [1, t.p.glow, 0],
    ],
  );
  return (
    airLight(middle, gap.y, 24, light) +
    (back
      ? drawnBehind(
          k,
          BEHIND,
          { fur: t.steel, ink: t.fur.ink, dark: t.p.dark },
          () => copper + roundedBehind(ROOT, half, t.p.dark),
        )
      : k.form(
          ribbon(spine),
          t.steel,
          copper + rounded(spine, half, t.p.dark),
          { outline: ribbonEdge(spine, [0, 0]) },
        )) +
    // The rings again, unseen, short of the tail's edge and out of its clip,
    // with where its tip ends: Goldmend lights them and hangs a bell there.
    mark(line(inside, "none", 0), "band", [tip.x, tip.y - 6]) +
    arc(gap.from, gap.to, gap.y, t) +
    spark(middle, gap.y, 6, t.p.glow) +
    dot(middle, gap.y, 2.2, 2.2, "#fffdf0")
  );
}

// ----------------------------------------------------------------------- Head
/** A tall soft ear with a rounded tip. */
const ear = (
  k: Kit,
  t: Tones,
  b: Build,
  name: string,
  place: (d: string) => string,
  back = false,
) => {
  const edge = place(b.ear.edge + EAR_ROOT);
  return k.form(
    edge,
    k.linear(
      name,
      [0, 28, 0, 78],
      [
        [0, t.fur.lit],
        [0.5, t.fur.coat],
        [1, t.fur.mid],
      ],
    ),
    back
      ? ""
      : flat(place(b.ear.inner), t.cream) +
          flat(place(b.ear.inner), TONGUE, 0.22),
    { outline: edge },
  );
};
/** The lemur's face: cream, in two soft lobes over the brows. */
const face = (b: Build) => {
  const o = b.eye.out,
    y = 93 + b.eye.dy;
  const at = sided(1),
    to = sided(-1);
  const lobe = `M100 ${y - 14}Q${100 + o * 0.5} ${y - 27} ${100 + o + 4} ${y - 23}Q${100 + o + 20} ${y - 15} ${100 + o + 18} ${y + 3}Q${100 + o + 10} ${y + 24} 100 ${y + 26}Z`;
  return at(lobe) + to(lobe);
};
/** How far a true mask spreads past the lemur's own eye patches. */
const MASK_SPREAD = 1.22;
const patchAt = (t: Tones, b: Build, x: number, tilt: number) => {
  const [rx, ry] = b.patch.map((r) => (t.masked ? r * MASK_SPREAD : r));
  return `<g transform="translate(${x} ${93 + b.eye.dy + 0.5}) rotate(${tilt})">${dot(0, 0, rx, ry, t.patch, 0.92)}</g>`;
};
/** A small dark nose, a crooked grin and the tongue hanging out of it. */
const grin = (t: Tones, x: number, y: number, tip = x) =>
  flat(
    `M${tip - 4.4} ${y - 6.4}Q${tip} ${y - 8.6} ${tip + 4.4} ${y - 6.4}Q${tip + 4} ${y - 2.8} ${tip} ${y - 1.8}Q${tip - 4} ${y - 2.8} ${tip - 4.4} ${y - 6.4}Z`,
    t.p.dark,
  ) +
  dot(tip - 1.2, y - 6, 1.4, 0.8, "#ffffff", 0.75) +
  smiling(
    path(
      `M${x + 1} ${y + 3.2}L${x + 8.6} ${y + 1.6}Q${x + 11.4} ${y + 8.6} ${x + 7} ${y + 10}Q${x + 2.4} ${y + 10.6} ${x + 1} ${y + 3.2}Z`,
      TONGUE,
      ' stroke-width="1.5"',
    ) +
      line(`M${x + 5} ${y + 3.4}l.8 3`, "#d9507a", 1.2, 0.8) +
      line(
        `M${x - 9} ${y + 0.4}Q${x - 1} ${y + 5.4} ${x + 11} ${y}`,
        t.p.dark,
        2.1,
      ),
    [x, y + 2.6, 8],
    t.p.dark,
  );
/** One tuft that never lies flat. */
const quiff = (t: Tones, x: number, y: number, tilt = 0) =>
  t.hatted
    ? ""
    : `<g ${HEAD_MARK}><g transform="rotate(${tilt} ${x} ${y})">${path(
        `M${x - 9} ${y + 5}Q${x - 10} ${y - 6} ${x - 2} ${y - 9}Q${x - 4} ${y - 4} ${x} ${y - 3}Q${x + 1} ${y - 10} ${x + 9} ${y - 10}Q${x + 5} ${y - 5} ${x + 9} ${y + 5}Z`,
        t.cream,
      )}</g></g>`;

const headFront = (k: Kit, t: Tones, b: Build, top: number) => {
  const o = b.eye.out;
  return (
    quiff(t, 100, top) +
    k.form(
      b.head,
      ball(k, "head", t.fur, [100, 90, 46]),
      flat("M44 108Q100 142 156 108V134H44Z", t.fur.deep, 0.28) +
        flat(face(b), t.cream) +
        crownTicks(t.fur.deep) +
        patchAt(t, b, 100 - o - 1, -24) +
        patchAt(t, b, 100 + o + 1, 24) +
        blush(
          k,
          [
            [100 - o - 9, b.muzzle + 1],
            [100 + o + 9, b.muzzle + 1],
          ],
          BLUSH,
          [10, 6],
        ) +
        sheen(k, "sheen", [80, top + 14, 18, 8]),
    ) +
    grin(t, 100, b.muzzle)
  );
};
const headSide = (k: Kit, t: Tones, b: Build, top: number) => {
  const X = b.eye.side,
    Y = 93 + b.eye.dy;
  return (
    quiff(t, 78, top + 7, -28) +
    k.form(
      b.profile,
      ball(k, "head", t.fur, [96, 90, 46]),
      flat("M44 108Q92 140 152 104V134H44Z", t.fur.deep, 0.28) +
        flat(
          `M42 ${Y}Q58 ${Y - 6} ${X - 14} ${Y - 18}Q${X - 2} ${Y - 28} ${X + 12} ${Y - 22}Q${X + 24} ${Y - 14} ${X + 22} ${Y + 4}Q${X + 16} ${Y + 24} ${X - 6} ${Y + 29}H42Z`,
          t.cream,
        ) +
        patchAt(t, b, X + 1, 22) +
        blush(k, [[X + 15, b.muzzle + 1]], BLUSH, [10, 6]) +
        sheen(k, "sheen", [86, top + 14, 18, 8]),
    ) +
    grin(t, 62, b.muzzle, 54.4)
  );
};
const headBack = (k: Kit, t: Tones, b: Build, top: number) =>
  quiff(t, 100, top) +
  k.form(
    b.head,
    ball(k, "head", t.fur, [100, 90, 46]),
    flat("M44 104Q100 142 156 104V134H44Z", t.fur.deep, 0.3) +
      line(
        "M88 72q1 5 0 8M100 69v9M112 72q-1 5 0 8M94 88q.6 4 0 7M106 88q-.6 4 0 7",
        t.fur.deep,
        2,
        0.4,
      ) +
      sheen(k, "sheen", [80, top + 14, 18, 8], 0.65),
  );

/** The toy magnet clipped to its ear, today's mark. */
const clip = (k: Kit, t: Tones, x: number, y: number) =>
  path(
    `M${x - 11} ${y + 9}V${y - 1}Q${x - 11} ${y - 12} ${x} ${y - 12}Q${x + 11} ${y - 12} ${x + 11} ${y - 1}V${y + 9}H${x + 4.6}V${y}Q${x + 4.6} ${y - 5} ${x} ${y - 5}Q${x - 4.6} ${y - 5} ${x - 4.6} ${y}V${y + 9}Z`,
    metal(
      k,
      "magnet",
      [x - 11, y - 12, x + 11, y + 6],
      "#e8473f",
      MAGNET_SHADE,
    ),
    ' stroke-width="1.8"',
  ) +
  flat(
    `M${x - 10} ${y + 4.6}H${x - 5.6}V${y + 8}H${x - 10}ZM${x + 5.6} ${y + 4.6}H${x + 10}V${y + 8}H${x + 5.6}Z`,
    metal(k, "poles", [x - 10, y, x + 10, y + 4], "#dfe5ee", t.p.dark),
  ) +
  line(
    `M${x - 7.6} ${y - 1}Q${x - 7} ${y - 7} ${x - 2} ${y - 8.6}`,
    "#ffffff",
    1.8,
    0.7,
  );

// ----------------------------------------------------------------------- Body
/** Two turns of copper round a wrist, lying at that angle. */
const cuff = (t: Tones, x: number, y: number, half: number, angle: number) => {
  const turn = (dy: number) => `M${-half} ${dy}Q0 ${dy + 2} ${half} ${dy}`;
  const both = turn(-2.6) + turn(2.6);
  return `<g transform="translate(${x} ${y}) rotate(${angle})">${
    line(both, t.p.dark, 7) +
    line(both, t.p.accent, 4) +
    line(turn(-3.2), t.copperLit, 1.4, 0.9)
  }</g>`;
};

const coilemurIn = (b: Build, top: number): Redesign => ({
  palette: {
    light: "#fff7e9",
    mid: "#adafc6",
    dark: "#2c2a42",
    glow: "#ffd84a",
    accent: "#d67334",
  },
  ...ownArms(ARM_POSES.coilemur, HANGING, {
    tail: [106, 157],
    side: { tail: [112, 157] },
  }),
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  groundDrop: 5.1,
  earsBehind: true,
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    const { fur } = t;
    const { eye: e, figure } = b;
    const { foot } = figure;
    const look = (x: number) => lowered(eye(x, "#ffb02e", e.w, e.h), e.dy);
    // Its copper coils close a sleeve in a cuff's place: the trim runs round
    // the cloth instead, so that front, sleeve and coils stay apart.
    const sleeve = ctx.sleeve && {
      ...ctx.sleeve,
      trim: null,
      piping: ctx.sleeve.trim,
    };
    /** An arm in its own pose, its coils round the wrist. */
    const resting = (
      name: "armL" | "armR",
      arm: RestingArm = armIn(ARM_POSES.coilemur, dir, name === "armL"),
    ) => {
      const { x, y, angle } = wristOf(arm);
      return (
        restingArm(k, dir, fur, arm, name, {
          sleeve,
          sleeveless: ctx.sleeveless,
        }) + cuff(t, x, y, 7.4, angle)
      );
    };
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: magnet(k, t, b.tail.side, b.tail.turns, false),
        legL: stub(k, fur, 100 - foot.out + 5, foot.half),
        legR: stub(k, fur, 100 + foot.out - 5, foot.half),
        body: k.form(
          figure.body.side,
          bodyCoat(k, fur, dir),
          dot(80, 148, 16, 22, t.cream, 0.95) + underHead(k, fur.deep),
        ),
        armL: resting("armL", ARM_POSES.coilemur.far),
        armR: resting("armR"),
        ...earsInProfile(
          k,
          ear(k, t, b, "earFar", shift(b.ear.far)),
          {
            art: ear(k, t, b, "earNear", shift(b.ear.near)),
            shape: `<path d="${shift(b.ear.near)(b.ear.edge + EAR_ROOT)}"/>`,
          },
          b.profile,
          ctx.nearEarInFront,
        ),
        head: headSide(k, t, b, top),
        eyes: look(e.side),
        flame: b.clip ? clip(k, t, ...b.clip.side) : "",
      };
    } else {
      const back = dir === "up";
      layers = {
        tail: magnet(k, t, b.tail.front, b.tail.turns, back),
        legL: stub(k, fur, 100 - foot.out, foot.half),
        legR: stub(k, fur, 100 + foot.out, foot.half),
        body: torsoOver(
          k,
          dir,
          fur,
          figure.body,
          (back ? backTicks(fur.deep) : dot(100, 150, 21, 21, t.cream, 0.95)) +
            underHead(k, fur.deep),
        ),
        armL: resting("armL"),
        armR: resting("armR"),
        earFar:
          ear(k, t, b, "ear-1", sided(-1), back) +
          ear(k, t, b, "ear1", sided(1), back),
        head: back ? headBack(k, t, b, top) : headFront(k, t, b, top),
        eyes: back ? "" : look(100 - e.out) + look(100 + e.out),
        flame: b.clip
          ? clip(
              k,
              t,
              back ? 200 - b.clip.front[0] : b.clip.front[0],
              b.clip.front[1],
            )
          : "",
      };
    }
    if (ctx.arms === "raised")
      Object.assign(
        layers,
        raisedArms(k, dir, {
          fur,
          pad: BLUSH,
          sleeve,
          sleeveless: ctx.sleeveless,
          worn: cuff(t, 0, RAISED_WRIST - 5, 7.6, 0),
        }),
      );
    return { layers, defs: k.take() };
  },
});
export const coilemurPolished = coilemurIn(BUILD, 54);
