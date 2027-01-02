import { CHAMPION_OUTLINE } from "../../art-outline";
import { smiling } from "../../art/mouths";
import { markGroup } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import { commonMarks } from "../../skins/common-marks";
import { HEAD_MARK } from "../../art/head-mark";
import { pyrandaSweat } from "../../skins/pyranda-sweat";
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
  swelling,
} from "../kit";
import { sided } from "../limbs";
import { earsInProfile } from "../near-ear";
import { overArms, overShoulder } from "../over-clothes";
import type { Layers, Redesign, RedesignContext } from "../registry";
import {
  ball,
  backTicks,
  bodyCoat,
  blush,
  crownTicks,
  lampLight,
  lowered,
  sheen,
  shift,
  stub,
  torsoOver,
  underHead,
  TODAY_FIGURE,
  type Figure,
  type Fur,
  type Kit,
} from "./soft";
import { EAR_ROOT } from "./base";
import { jointsOf, UNDER_SHOULDER } from "./joints";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { LOW_PAWS } from "./limb-motion";
import { IN_PAWS, raisedArms } from "./raised-arm";
import { restingSleeves } from "./sleeve";
import { grownBehind } from "./tail-behind";
import { coversRoot } from "./open-backs";

/**
 * Pyranda, cute first: a small shy red panda and the tail it hides behind,
 * lit from inside like a lamp left on at night. Today's
 * proportions, softened.
 */
type Spine = readonly (readonly [number, number, number])[];
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#ff7f6e";
/** Lamplight on fur: a warm gold, so it never dulls the orange. */
const LAMP = "#ffc45c";
const LEATHER = "#8f5a34";

function tonesOf({ palette: p, skin }: RedesignContext) {
  const fur: Fur = {
    lit: mixHex(p.light, p.mid, 0.22),
    coat: mixHex(p.mid, p.light, 0.36),
    mid: mixHex(p.mid, p.glow, 0.1),
    deep: mixHex(p.mid, p.dark, 0.3),
    ink: p.dark,
  };
  const sock: Fur = {
    lit: mixHex(p.dark, p.mid, 0.74),
    coat: mixHex(p.dark, p.mid, 0.5),
    mid: mixHex(p.dark, p.mid, 0.36),
    deep: mixHex(p.dark, p.mid, 0.22),
    ink: p.dark,
  };
  return {
    covered: coversRoot("pyranda", skin),
    p,
    fur,
    sock,
    white: p.accent,
    belly: mixHex(p.light, p.mid, 0.12),
    innerEar: commonMarks(skin).innerEar,
  };
}

/** How one build is put together. */
interface Build {
  /** The head from the front (and behind), and in profile. */
  head: string;
  profile: string;
  /** Eyes: how far from the middle, how low, how big. */
  eye: { out: number; side: number; dy: number; w: number; h: number };
  /** The ear on the viewer's right, and how far it moves in profile. */
  ear: { edge: string; inner: string; far: number; near: number };
  /** Where the muzzle sits under the eyes, and its size. */
  muzzle: { y: number; rx: number; ry: number };
  figure: Figure;
  tail: { front: Spine; side: Spine };
  /** Today's bandolier, with more chestnuts on the back. */
  strap?: true;
}

const BUILD: Build = {
  head: "M100 54Q125 54 136 70Q143 80 143 92Q143 108 129 117Q117 124 100 124Q83 124 71 117Q57 108 57 92Q57 80 64 70Q75 54 100 54Z",
  profile:
    "M100 54Q122 54 133 70Q140 80 139 93Q138 108 125 116Q113 123 96 123Q78 123 66 118Q54 115 52 107Q51 101 57 97Q56 82 65 70Q77 54 100 54Z",
  eye: { out: 21, side: 78, dy: 1, w: 9.4, h: 11 },
  ear: {
    edge: "M118 68Q123 38 143 29Q153 24.6 155 45Q154 66 138 80",
    inner: "M127 66Q131 46 143 39Q147.6 36.6 148 49Q146 62 135 73Z",
    far: -45,
    near: -16,
  },
  muzzle: { y: 109, rx: 18, ry: 11 },
  figure: TODAY_FIGURE,
  strap: true,
  tail: {
    front: [
      [106, 155, 8],
      [128, 160.5, 13.5],
      [149, 154, 19],
      [163, 134, 19],
      [165, 114, 14],
      [168, 98, 5],
    ],
    side: [
      [112, 155, 8],
      [131, 160.5, 13.5],
      [150, 154, 19],
      [163, 134, 19],
      [165, 114, 14],
      [168, 98, 5],
    ],
  },
};

// ----------------------------------------------------------------------- Tail
/** The flame at the tip: small and steady, a night-light. */
const ember = (k: Kit, glow: string, x: number, y: number) =>
  dot(
    x,
    y - 5,
    19,
    19,
    k.radial(
      "ember",
      [x, y - 5, 19],
      [
        [0, glow, 0.6],
        [1, glow, 0],
      ],
    ),
  ) +
  path(
    `M${x} ${y + 6}Q${x - 10} ${y + 3} ${x - 8} ${y - 6}Q${x - 7} ${y - 11} ${x - 3} ${y - 13}Q${x - 3} ${y - 9} ${x} ${y - 9}Q${x - 2} ${y - 17} ${x + 4} ${y - 22}Q${x + 4} ${y - 15} ${x + 8} ${y - 9}Q${x + 12} ${y + 2} ${x} ${y + 6}Z`,
    glow,
    ' stroke-width="1.7"',
  ) +
  flat(
    `M${x + 0.6} ${y + 3}Q${x - 5} ${y} ${x - 3} ${y - 5}Q${x} ${y - 4} ${x + 2} ${y - 10}Q${x + 7} ${y - 1} ${x + 0.6} ${y + 3}Z`,
    "#fffbe6",
    0.95,
  );

/** From behind: under its chestnuts and over its feet, soon a full brush. */
export const PYRANDA_TAIL_BEHIND: Spine = [
  [100, 161, 5],
  [112, 164.6, 6.4],
  [124.4, 164.4, 9],
  [138.6, 158, 14],
  [152.4, 146.4, 18.2],
  [162.6, 131, 18.4],
  [165.8, 116.4, 14.6],
  [167.2, 106, 9.4],
  [168, 98, 5],
];
/** A great soft brush, its rings faint, brighter toward the light in its tip. */
function brush(k: Kit, t: Tones, spine: Spine, back: boolean) {
  const rings = bars(alongSpine(spine, 3, [0.34, 0.72]), 0.5);
  const [tip] = alongSpine(spine, 1, [1, 1]);
  const { fur } = t;
  const coat = (root: [number, string, number?]) =>
    k.radial(
      "brush",
      [tip.x - 2, tip.y + 4, 94],
      [[0, "#fff6c9"], [0.16, t.p.glow], [0.4, fur.coat], [0.7, fur.mid], root],
    );
  return (
    airLight(
      tip.x,
      tip.y,
      30,
      k.radial(
        "lamp",
        [tip.x, tip.y, 30],
        [
          [0, t.p.glow, 0.6],
          [1, t.p.glow, 0],
        ],
      ),
    ) +
    (back
      ? grownBehind(
          k,
          PYRANDA_TAIL_BEHIND,
          { fur: fur.mid, ink: fur.ink, dark: t.p.dark, covered: t.covered },
          (shape) =>
            flat(shape, coat([0.79, fur.mid, 0])) +
            line(rings, fur.deep, 8, 0.3),
          9,
        )
      : k.form(
          ribbon(spine),
          coat([1, fur.deep]),
          line(rings, fur.deep, 8, 0.3),
          {
            outline: ribbonEdge(spine, [0, 0]),
          },
        )) +
    markGroup(ember(k, t.p.glow, tip.x, tip.y), "tip", [
      tip.x,
      tip.y - 6,
      10,
      0,
      0,
    ])
  );
}

// ----------------------------------------------------------------------- Head
/** A big soft ear with a wide white rim. */
const ear = (
  k: Kit,
  t: Tones,
  b: Build,
  place: (d: string) => string,
  back = false,
) => {
  const edge = place(b.ear.edge + EAR_ROOT);
  return k.form(
    edge,
    back ? t.fur.mid : t.white,
    back
      ? line(edge, t.white, 9)
      : t.innerEar
        ? flat(place(b.ear.inner), t.innerEar)
        : flat(place(b.ear.inner), t.sock.coat) +
          flat(place(b.ear.inner), BLUSH, 0.25),
    { outline: edge },
  );
};

/** White brows, white cheeks and the soft tear between them. */
const mask = (t: Tones, b: Build, out: number) => {
  const at = sided(out);
  const X = 100 + b.eye.out,
    Y = 93 + b.eye.dy;
  return (
    browSpot(t, 100 + out * (b.eye.out - 1), Y - 20, out * 14) +
    line(
      at(`M${X - 4} ${Y + 12}Q${X - 1} ${Y + 20} ${X - 5} ${Y + 27}`),
      t.sock.coat,
      6,
      0.5,
    ) +
    flat(
      at(
        `M${X + 10} ${Y - 5}Q${X + 22} ${Y - 8} ${X + 34} ${Y + 6}L${X + 22} ${Y + 34}Q${X + 4} ${Y + 34} ${X} ${Y + 21}Q${X + 12} ${Y + 14} ${X + 10} ${Y - 5}Z`,
      ),
      t.white,
    )
  );
};
const browSpot = (t: Tones, x: number, y: number, tilt: number) =>
  `<g transform="translate(${x} ${y}) rotate(${tilt})">${dot(0, 0, 9, 5.2, t.white)}</g>`;
/** The tiny nose, and a mouth that is trying to be brave. */
const nose = (t: Tones, x: number, y: number) =>
  flat(
    `M${x - 4} ${y - 1.6}Q${x} ${y - 3.6} ${x + 4} ${y - 1.6}Q${x + 3.6} ${y + 1.8} ${x} ${y + 2.8}Q${x - 3.6} ${y + 1.8} ${x - 4} ${y - 1.6}Z`,
    t.p.dark,
  ) + dot(x - 1, y - 1, 1.3, 0.7, "#ffffff", 0.7);
const mouth = (t: Tones, x: number, y: number) =>
  smiling(
    line(`M${x - 6} ${y + 1}q2.4 -2.6 4.6 0q2 2.4 4 0q2 -2.4 4 0`, t.p.dark, 2),
    [x, y + 0.6, 7],
    t.p.dark,
  );

const headFront = (k: Kit, t: Tones, b: Build) => {
  const { y, rx, ry } = b.muzzle;
  return (
    k.form(
      b.head,
      ball(k, "head", t.fur, [100, 90, 46]),
      flat("M44 108Q100 142 156 108V134H44Z", t.fur.deep, 0.28) +
        mask(t, b, 1) +
        mask(t, b, -1) +
        dot(100, y, rx, ry, t.white) +
        crownTicks(t.fur.deep) +
        blush(
          k,
          [
            [100 - b.eye.out - 10, y - 1],
            [100 + b.eye.out + 10, y - 1],
          ],
          BLUSH,
          [9, 6],
        ) +
        lampLight(k, "lit", LAMP, [156, 118, 34], 0.3) +
        sheen(k, "sheen", [80, 63, 19, 10]),
    ) +
    nose(t, 100, y - 5) +
    mouth(t, 100.4, y + 2.6)
  );
};
const headSide = (k: Kit, t: Tones, b: Build) => {
  const { y } = b.muzzle,
    X = b.eye.side,
    Y = 93 + b.eye.dy;
  return (
    k.form(
      b.profile,
      ball(k, "head", t.fur, [96, 90, 46]),
      flat("M44 108Q92 140 152 104V134H44Z", t.fur.deep, 0.28) +
        browSpot(t, X + 2, Y - 20, 10) +
        line(
          `M${X - 1} ${Y + 12}Q${X + 3} ${Y + 19} ${X} ${Y + 27}`,
          t.sock.coat,
          6,
          0.5,
        ) +
        flat(
          `M${X + 13} ${Y - 5}Q${X + 27} ${Y - 7} ${X + 34} ${Y + 7}Q${X + 28} ${Y + 28} ${X + 6} ${Y + 30}Q${X - 4} ${Y + 27} ${X + 4} ${Y + 20}Q${X + 15} ${Y + 12} ${X + 13} ${Y - 5}Z`,
          t.white,
        ) +
        dot(60, y, 14, 11, t.white) +
        blush(k, [[X + 20, y - 1]], BLUSH, [9, 6]) +
        lampLight(k, "lit", LAMP, [150, 118, 34], 0.3) +
        sheen(k, "sheen", [84, 63, 19, 10]),
    ) +
    nose(t, 55.4, y - 6) +
    mouth(t, 65, y + 1)
  );
};
const headBack = (k: Kit, t: Tones, b: Build) =>
  k.form(
    b.head,
    ball(k, "head", t.fur, [100, 90, 46]),
    flat("M44 104Q100 142 156 104V134H44Z", t.fur.deep, 0.3) +
      line(
        "M88 70q1 5 0 8M100 67v9M112 70q-1 5 0 8M94 86q.6 4 0 7M106 86q-.6 4 0 7",
        t.fur.deep,
        2,
        0.4,
      ) +
      lampLight(k, "lit", LAMP, [156, 118, 42], 0.3) +
      sheen(k, "sheen", [80, 63, 19, 10], 0.6),
  );

/** The bead of worry on its temple. */
const bead = (x: number, y: number) =>
  path(
    `M${x} ${y - 9}Q${x + 7} ${y} ${x + 5.6} ${y + 4}Q${x} ${y + 10} ${x - 5.6} ${y + 4}Q${x - 7} ${y} ${x} ${y - 9}Z`,
    "#c4ecff",
    ' stroke-width="1.6"',
  ) + line(`M${x - 2.4} ${y + 1}q-.4 2.6 1.4 4`, "#ffffff", 1.7, 0.9);
/** That bead, or what the skin worn turns it into. */
const worry = ({ skin, palette }: RedesignContext, x: number, y: number) =>
  `<g ${HEAD_MARK}>${skin ? pyrandaSweat(x, y, palette, skin) : bead(x, y)}</g>`;

// ----------------------------------------------------------------------- Body
const strap = (t: Tones, d: string) =>
  line(d, t.p.dark, 7) + line(d, LEATHER, 4.2);
/** From the front: its top crosses a raised arm, its foot goes under both. */
const frontStrap = (k: Kit, t: Tones) =>
  overShoulder(k, strap(t, "M90 112Q98 133 130 146"), "M70 96H114V128H70Z");
/** From behind: it runs on round the side, where no arm is raised. */
const BACK_STRAP = "M136 118Q106 140 62 148";
/** A raised arm grows out of there: then it goes up over the shoulder. */
const BACK_STRAP_UP = "M114.6 131.4Q121.6 126 124 102";
/** The one chestnut it carries, still warm. */
const chestnut = (t: Tones, x: number, y: number) =>
  path(
    `M${x} ${y - 9}Q${x + 10} ${y - 5} ${x + 9} ${y + 3}Q${x + 6} ${y + 9} ${x} ${y + 9}Q${x - 6} ${y + 9} ${x - 9} ${y + 3}Q${x - 10} ${y - 5} ${x} ${y - 9}Z`,
    "#9a5a2c",
    ' stroke-width="1.8"',
  ) +
  flat(
    `M${x - 8.4} ${y + 3}Q${x} ${y - 1} ${x + 8.4} ${y + 3}Q${x + 5} ${y + 8} ${x} ${y + 8}Q${x - 5} ${y + 8} ${x - 8.4} ${y + 3}Z`,
    "#d9a566",
  ) +
  line(`M${x - 4.6} ${y - 2}q1 -2.6 3 -3.6`, "#ffffff", 1.7, 0.7);

/**
 * Its arms round the chestnut. The shoulder has the body's own coat and no
 * line across it, and the arm darkens down to its dark socks.
 */
const HUG = {
  front: {
    fill: "M112.4 113.4Q132 117 135 138Q134 150 120 153.5Q108 155 106 148.5Q105 142 113 140.5Q117 139 116 132L112 124Z",
    edge: "M112.4 113.4Q132 117 135 138Q134 150 120 153.5Q108 155 106 148.5Q105 142 113 140.5Q117 139 116 132",
    ends: [
      [
        [116.4, 134],
        [116, 132],
        [115.4, 129.4],
        [114.4, 127],
        [113, 125],
      ],
    ],
    shoulder: [110, 114],
  },
  side: {
    fill: "M104 118Q98 121 94 129Q89 137 80 141Q73 145 77 151Q82 156 93 152Q106 147 110 135Q111.6 126 110 118Z",
    edge: "M94 129Q89 137 80 141Q73 145 77 151Q82 156 93 152Q106 147 110 135",
    ends: [
      [
        [93, 130.8],
        [94, 129],
        [95.4, 126.2],
        [97.2, 123.4],
        [99.4, 121],
      ],
      [
        [109.4, 136.6],
        [110, 135],
        [110.6, 131.8],
        [110.7, 128.4],
        [110.2, 125],
      ],
    ],
    shoulder: [106, 114],
  },
} as const;
/**
 * The same out of a garment that has no sleeves: nothing of the body is there
 * for the shoulder to melt into, so its lines go on up under the chin.
 */
const HUG_SLEEVELESS: Record<keyof typeof HUG, string> = {
  front:
    "M112.4 113.4Q132 117 135 138Q134 150 120 153.5Q108 155 106 148.5Q105 142 113 140.5Q117 139 116 132Q115 122 108 113.4",
  side: "M103 112Q99.4 119.6 94 129Q89 137 80 141Q73 145 77 151Q82 156 93 152Q106 147 110 135Q112.4 124 110 112",
};
/** How far from its shoulder an arm is all sock, and where that begins. */
const DARKENS = { from: 0.54, by: 33 };
const hugging = (
  k: Kit,
  { fur, sock }: Tones,
  view: keyof typeof HUG,
  sleeveless: string | null,
  out = 1,
) => {
  const { shoulder, ...open } = HUG[view],
    closed = HUG_SLEEVELESS[view];
  const { fill, edge, ends } = sleeveless
      ? { fill: `${closed}Z`, edge: closed, ends: [] }
      : open,
    on = sided(out);
  return (
    k.form(
      on(fill),
      bodyCoat(k, fur, view === "side" ? "left" : "down"),
      underHead(k, fur.deep) +
        flat(
          "M0 0H200V200H0Z",
          k.radial(
            `hug${view}${out}`,
            [100 + (shoulder[0] - 100) * out, shoulder[1], DARKENS.by],
            [
              [DARKENS.from, sock.coat, 0],
              [1, sock.coat, 1],
            ],
          ),
        ),
      { outline: on(edge) },
    ) +
    ends
      .map((end) => flat(on(swelling(end, CHAMPION_OUTLINE)), fur.ink))
      .join("")
  );
};

/** The one in its paws: a skin that hands it something else takes it off. */
const inPaws = (
  t: Tones,
  { heldTouch }: RedesignContext,
  x: number,
  y: number,
) => `<g data-held="1">${chestnut(t, x, y)}${heldTouch?.(x, y) ?? ""}</g>`;

/** Where the near paw has it in profile. */
const NUT_SIDE = [74, 141] as const;

const pyrandaIn = (b: Build): Redesign => ({
  hugsHeld: "grips",
  palette: {
    light: "#ffe3c2",
    mid: "#e2602f",
    dark: "#571f14",
    glow: "#ffd257",
    accent: "#fff8ec",
  },
  ...LOW_PAWS,
  raisedArms: ["down", "left", "up"],
  garmentCut: PLUSH_CUT,
  armsUnder: "behind",
  longCut: PLUSH_ROBE,
  armSeat: IN_PAWS,
  pivots: jointsOf({
    arm: UNDER_SHOULDER,
    tail: [106, 158],
    side: { tail: [112, 158] },
    backTail: [106, 165],
  }),
  groundDrop: 5.1,
  earsBehind: true,
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    const { fur, sock } = t;
    const { eye: e, figure } = b;
    const { foot } = figure;
    const look = (x: number) => lowered(eye(x, "#ffb84d", e.w, e.h), e.dy);
    /** Its arms, in the sleeves of what it wears. */
    const inSleeves = (arms: Pick<Layers, "armL" | "armR">) =>
      ctx.sleeve ? restingSleeves(k, dir, ctx.sleeve, arms) : arms;
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: brush(k, t, b.tail.side, false),
        legL: stub(k, sock, 100 - foot.out + 5, foot.half),
        legR: stub(k, sock, 100 + foot.out - 5, foot.half),
        body: k.form(
          figure.body.side,
          bodyCoat(k, fur, dir),
          dot(80, 149, 16, 22, t.belly, 0.95) +
            underHead(k, fur.deep) +
            (b.strap ? strap(t, "M76 122Q102 136 130 144") : ""),
        ),
        armR:
          inPaws(t, ctx, ...NUT_SIDE) +
          inSleeves({ armR: hugging(k, t, "side", ctx.sleeveless) }).armR,
        ...earsInProfile(
          k,
          ear(k, t, b, shift(b.ear.far)),
          {
            art: ear(k, t, b, shift(b.ear.near)),
            shape: `<path d="${shift(b.ear.near)(b.ear.edge + EAR_ROOT)}"/>`,
          },
          b.profile,
          ctx.nearEarInFront,
        ),
        // Its left temple, so only its left side shows it (owner, 8 Dec).
        head: headSide(k, t, b) + (ctx.leftNear ? worry(ctx, 119, 78) : ""),
        eyes: look(e.side),
      };
    } else {
      const back = dir === "up";
      layers = {
        tail: brush(k, t, b.tail.front, back),
        legL: stub(k, sock, 100 - foot.out, foot.half),
        legR: stub(k, sock, 100 + foot.out, foot.half),
        body: back
          ? torsoOver(
              k,
              dir,
              fur,
              figure.body,
              lampLight(k, "warmth", LAMP, [152, 150, 44], 0.6) +
                (b.strap
                  ? strap(t, BACK_STRAP) +
                    overArms(strap(t, BACK_STRAP_UP) + chestnut(t, 116, 137)) +
                    chestnut(t, 116, 137) +
                    chestnut(t, 92, 146)
                  : backTicks(fur.deep)) +
                underHead(k, fur.deep),
            )
          : k.form(
              figure.body.front,
              bodyCoat(k, fur, dir),
              dot(100, 151, 22, 21, t.belly, 0.95) +
                underHead(k, fur.deep) +
                (b.strap ? frontStrap(k, t) : ""),
            ) + inPaws(t, ctx, 100, 148),
        ...inSleeves({
          armL: hugging(k, t, "front", ctx.sleeveless, -1),
          armR: hugging(k, t, "front", ctx.sleeveless),
        }),
        earFar: ear(k, t, b, sided(-1), back) + ear(k, t, b, sided(1), back),
        head: back
          ? headBack(k, t, b)
          : headFront(k, t, b) + worry(ctx, 100 + e.out + 14, 76),
        eyes: back ? "" : look(100 - e.out) + look(100 + e.out),
      };
    }
    if (ctx.arms === "raised") {
      const up = raisedArms(k, dir, {
        fur: sock,
        body: fur,
        pad: t.belly,
        sleeve: ctx.sleeve,
        sleeveless: ctx.sleeveless,
        shoulder: { front: UNDER_SHOULDER, side: [105, 126] },
      });
      // On the body from the front; hugged.ts lays either on the open palm.
      if (dir === "left") up.armR = inPaws(t, ctx, ...NUT_SIDE) + up.armR;
      Object.assign(layers, up);
    }
    return { layers, defs: k.take() };
  },
});
export const pyrandaPolished = pyrandaIn(BUILD);
/** Its tail, for what a costume wears on it. */
export const PYRANDA_TAIL = BUILD.tail;
