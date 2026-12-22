import { mixHex } from "../../champion-markings";
import {
  alongSpine,
  bars,
  definitions,
  dot,
  flat,
  line,
  path,
  ribbon,
  ribbonEdge,
} from "../kit";
import { sided } from "../limbs";
import type { Layers, Redesign, RedesignContext } from "../registry";
import {
  ball,
  backTicks,
  blush,
  crownTicks,
  lowered,
  sheen,
  shift,
  stub,
  underHead,
  PLUSH_FIGURE,
  TODAY_FIGURE,
  type Figure,
  type Fur,
  type Kit,
} from "./soft";

/**
 * Coilemur, cute first: a silly little lemur, tongue out, whose fat ringed
 * tail is a horseshoe magnet with a spark at its end. Two builds of the one
 * drawing: "polished" keeps today's proportions, "cuter" is rounder still.
 */
type Spine = readonly (readonly [number, number, number])[];
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#ff8fa6";
const TONGUE = "#ff7d9c";

function tonesOf({ palette: p }: RedesignContext) {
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
    cream: mixHex(p.light, "#ffffff", 0.45),
    /** The lemur's eye patch: a soft plum, not a black hole. */
    patch: mixHex(p.dark, p.mid, 0.62),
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
const POLISHED: Build = {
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
  clip: { front: [138, 49], side: [122, 49] },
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
const CUTER: Build = {
  head: "M100 46Q127 46 140 65Q147 76 148 92Q149 108 136 118Q122 127.5 100 127.5Q78 127.5 64 118Q51 108 52 92Q53 76 60 65Q73 46 100 46Z",
  profile:
    "M101 46Q126 46 138 64Q145 76 144.5 92Q144 108 131 118Q118 127 96 126.5Q76 126.5 63 120.5Q50 118.5 48 111Q47.5 104.5 54.5 101Q53 82 63 66Q77 46 101 46Z",
  eye: { out: 25, side: 77, dy: 7, w: 9.8, h: 11.2 },
  ear: {
    edge: "M118 63Q125 38 144 34Q155.6 31.6 156.5 47Q156 68 141 82",
    inner: "M127 64Q132 47 144 43Q149.4 41.2 149 50Q148 63 138 74Z",
    far: -34,
    near: -10,
  },
  patch: [17.5, 16.5],
  muzzle: 114,
  figure: PLUSH_FIGURE,
  tail: {
    turns: 7,
    front: [
      [106, 157, 9],
      [126, 165, 10.4],
      [140, 153, 10.6],
      [135, 131, 10.6],
      [139, 110, 10.8],
      [154, 99, 11],
      [169, 108, 10.8],
      [172, 127, 10.4],
    ],
    side: [
      [112, 157, 9],
      [132, 165, 10.4],
      [140, 153, 10.6],
      [135, 131, 10.6],
      [139, 110, 10.8],
      [154, 99, 11],
      [169, 108, 10.8],
      [172, 127, 10.4],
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
/** The tail: fat copper rings on cream, bent into a horseshoe. */
function magnet(k: Kit, t: Tones, spine: Spine, turns: number, back: boolean) {
  const [tip] = alongSpine(spine, 1, [1, 1]);
  const half = tip.half;
  // The spark hangs in the horseshoe's mouth, between its two ends.
  const [leg] = alongSpine(spine, 1, [0.42, 0.42]);
  const gap = { x: (tip.x - half + leg.x + leg.half) / 2, y: tip.y + 5 };
  const step = 0.8 / turns;
  const rings = bars(alongSpine(spine, turns, [0.13, 0.13 + 0.8 - step]), 0.5);
  const light = k.radial(
    "lamp",
    [gap.x, gap.y, 24],
    [
      [0, t.p.glow, 0.75],
      [1, t.p.glow, 0],
    ],
  );
  return (
    dot(gap.x, gap.y, 24, 24, light) +
    k.form(
      ribbon(spine),
      t.cream,
      line(rings, t.copperDeep, half * 1.02, 0.9) +
        line(rings, t.p.accent, half * 0.84) +
        line(
          ribbonEdge(
            spine.map(([x, y, h]) => [x, y, h * 0.42] as const),
            [1, spine.length + 1],
          ),
          "#ffffff",
          3.4,
          0.42,
        ),
      { outline: back ? ribbon(spine) : ribbonEdge(spine, [0, 0]) },
    ) +
    spark(gap.x, gap.y, 7.4, t.p.glow) +
    dot(gap.x, gap.y, 2.6, 2.6, "#fffdf0")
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
  const edge = place(b.ear.edge);
  return k.form(
    `${edge}Z`,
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
const patchAt = (t: Tones, b: Build, x: number, tilt: number) => {
  const [rx, ry] = b.patch;
  return `<g transform="translate(${x} ${93 + b.eye.dy + 0.5}) rotate(${tilt})">${dot(0, 0, rx, ry, t.patch, 0.92)}</g>`;
};
/** A small dark nose, a crooked grin and the tongue hanging out of it. */
const grin = (t: Tones, x: number, y: number, tip = x) =>
  flat(
    `M${tip - 4.4} ${y - 6.4}Q${tip} ${y - 8.6} ${tip + 4.4} ${y - 6.4}Q${tip + 4} ${y - 2.8} ${tip} ${y - 1.8}Q${tip - 4} ${y - 2.8} ${tip - 4.4} ${y - 6.4}Z`,
    t.p.dark,
  ) +
  dot(tip - 1.2, y - 6, 1.4, 0.8, "#ffffff", 0.75) +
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
  );
/** One tuft that never lies flat. */
const quiff = (t: Tones, x: number, y: number, tilt = 0) =>
  `<g transform="rotate(${tilt} ${x} ${y})">${path(
    `M${x - 9} ${y + 5}Q${x - 10} ${y - 6} ${x - 2} ${y - 9}Q${x - 4} ${y - 4} ${x} ${y - 3}Q${x + 1} ${y - 10} ${x + 9} ${y - 10}Q${x + 5} ${y - 5} ${x + 9} ${y + 5}Z`,
    t.cream,
  )}</g>`;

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
const clip = (x: number, y: number) =>
  path(
    `M${x - 11} ${y + 9}V${y - 1}Q${x - 11} ${y - 12} ${x} ${y - 12}Q${x + 11} ${y - 12} ${x + 11} ${y - 1}V${y + 9}H${x + 4.6}V${y}Q${x + 4.6} ${y - 5} ${x} ${y - 5}Q${x - 4.6} ${y - 5} ${x - 4.6} ${y}V${y + 9}Z`,
    "#ea4b42",
    ' stroke-width="1.8"',
  ) +
  flat(
    `M${x - 10} ${y + 4.6}H${x - 5.6}V${y + 8}H${x - 10}ZM${x + 5.6} ${y + 4.6}H${x + 10}V${y + 8}H${x + 5.6}Z`,
    "#f2f5fa",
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
    light: "#fff6ea",
    mid: "#b3a1cc",
    dark: "#352a4e",
    glow: "#ffd84a",
    accent: "#ef8a3c",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    const { fur } = t;
    const { eye: e, figure } = b;
    const { foot } = figure;
    const limb = (name: string, edge: string) =>
      k.form(
        `${edge}Z`,
        k.linear(
          name,
          [0, 118, 0, 158],
          [
            [0, fur.mid],
            [0.5, fur.coat],
            [1, fur.mid],
          ],
        ),
        "",
        { outline: edge },
      );
    const look = (x: number) => lowered(eye(x, "#ffb02e", e.w, e.h), e.dy);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: magnet(k, t, b.tail.side, b.tail.turns, false),
        legL: stub(k, fur, 100 - foot.out + 5, foot.half),
        legR: stub(k, fur, 100 + foot.out - 5, foot.half),
        body: k.form(
          figure.body.side,
          ball(k, "body", fur, [100, 152, 36]),
          dot(80, 148, 16, 22, t.cream, 0.95) + underHead(k, fur.deep),
        ),
        armR:
          limb("arm", figure.arm.side) + cuff(t, ...figure.wrist.side, 7, 58),
        earFar:
          ear(k, t, b, "earFar", shift(b.ear.far)) +
          ear(k, t, b, "earNear", shift(b.ear.near)),
        head: headSide(k, t, b, top),
        eyes: look(e.side),
        flame: b.clip ? clip(...b.clip.side) : "",
      };
    } else {
      const back = dir === "up";
      const paw = (out: number) =>
        limb(`arm${out}`, sided(out)(figure.arm.front)) +
        cuff(
          t,
          100 + out * (figure.wrist.front[0] - 100),
          figure.wrist.front[1],
          6.4,
          out * -82,
        );
      layers = {
        tail: magnet(k, t, b.tail.front, b.tail.turns, back),
        legL: stub(k, fur, 100 - foot.out, foot.half),
        legR: stub(k, fur, 100 + foot.out, foot.half),
        body: k.form(
          figure.body.front,
          ball(k, "body", fur, [100, 152, 38]),
          (back ? backTicks(fur.deep) : dot(100, 150, 21, 21, t.cream, 0.95)) +
            underHead(k, fur.deep),
        ),
        armL: paw(-1),
        armR: paw(1),
        earFar:
          ear(k, t, b, "ear-1", sided(-1), back) +
          ear(k, t, b, "ear1", sided(1), back),
        head: back ? headBack(k, t, b, top) : headFront(k, t, b, top),
        eyes: back ? "" : look(100 - e.out) + look(100 + e.out),
        flame: b.clip
          ? clip(
              back ? 200 - b.clip.front[0] : b.clip.front[0],
              b.clip.front[1],
            )
          : "",
      };
    }
    return { layers, defs: k.take() };
  },
});
export const coilemurPolished = coilemurIn(POLISHED, 54);
export const coilemurCuter = coilemurIn(CUTER, 46);
