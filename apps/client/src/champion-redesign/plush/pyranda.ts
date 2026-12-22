import { mixHex } from "../../champion-markings";
import {
  alongSpine,
  bars,
  definitions,
  dot,
  flat,
  line,
  path,
  tufted,
} from "../kit";
import { sided } from "../limbs";
import { ember } from "../pyranda";
import type { Layers, Redesign, RedesignContext } from "../registry";
import {
  ball,
  blush,
  lampLight,
  lowered,
  sheen,
  shift,
  stub,
  underHead,
  type Fur,
  type Kit,
} from "./soft";

/**
 * Pyranda, cute first: a small shy red panda and the tail it hides behind,
 * lit from inside like a lamp left on at night. Two builds of the one
 * drawing: "polished" keeps today's proportions, "cuter" is rounder still.
 */
type Spine = readonly (readonly [number, number, number])[];
type Tones = ReturnType<typeof tonesOf>;
const BLUSH = "#ff7f6e";
const LEATHER = "#8f5a34";

function tonesOf({ palette: p }: RedesignContext) {
  const fur: Fur = {
    lit: mixHex(p.light, p.mid, 0.22),
    coat: mixHex(p.mid, p.light, 0.36),
    mid: mixHex(p.mid, p.glow, 0.1),
    deep: mixHex(p.mid, p.dark, 0.3),
    ink: p.dark,
  };
  const sock: Fur = {
    lit: mixHex(p.dark, p.mid, 0.72),
    coat: mixHex(p.dark, p.mid, 0.56),
    mid: mixHex(p.dark, p.mid, 0.4),
    deep: mixHex(p.dark, p.mid, 0.22),
    ink: p.dark,
  };
  return { p, fur, sock, white: p.accent };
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
  body: { front: string; side: string };
  arm: { front: string; side: string };
  foot: { out: number; half: number };
  tail: { front: Spine; side: Spine };
}

const POLISHED: Build = {
  head: "M100 54Q125 54 136 70Q143 80 143 92Q143 108 129 117Q117 124 100 124Q83 124 71 117Q57 108 57 92Q57 80 64 70Q75 54 100 54Z",
  profile:
    "M100 54Q122 54 133 70Q140 80 139 93Q138 108 125 116Q113 123 96 123Q78 123 66 118Q54 115 52 107Q51 101 57 97Q56 82 65 70Q77 54 100 54Z",
  eye: { out: 21, side: 78, dy: 1, w: 9.4, h: 11 },
  ear: {
    edge: "M118 68Q123 38 143 29Q155 30 155 45Q154 66 138 80",
    inner: "M127 66Q131 46 143 39Q148.5 41 148 49Q146 62 135 73Z",
    far: -45,
    near: -16,
  },
  muzzle: { y: 109, rx: 18, ry: 11 },
  body: {
    front:
      "M100 112Q120 112 127 128Q132 141 128 154Q122 168 100 168Q78 168 72 154Q68 141 73 128Q80 112 100 112Z",
    side: "M100 112Q117 112 125 127Q131 141 127 154Q121 168 101 168Q80 168 75 154Q72 141 76 128Q83 112 100 112Z",
  },
  arm: {
    front: "M118 121Q133 124 138 138Q141 150 132 153Q123 155 118 145L114 133",
    side: "M102 122Q89 126 84 141Q83 153 93 154Q102 154 107 143Q113 133 112 126Q108 119 102 122",
  },
  foot: { out: 17, half: 15 },
  tail: {
    front: [
      [106, 158, 8],
      [128, 166, 14],
      [150, 158, 19],
      [163, 136, 19],
      [165, 114, 14],
      [168, 98, 5],
    ],
    side: [
      [112, 158, 8],
      [131, 165, 14],
      [151, 157, 19],
      [163, 136, 19],
      [165, 114, 14],
      [168, 98, 5],
    ],
  },
};
const CUTER: Build = {
  head: "M100 47Q126 47 139 64Q146 74 147.5 86Q150 96 154 103Q156.5 109 151 111Q148.5 111.4 146.5 110.4Q147.5 116.4 141 118Q138 118.2 135.5 117Q122 127.5 100 127.5Q78 127.5 64.5 117Q62 118.2 59 118Q52.5 116.4 53.5 110.4Q51.5 111.4 49 111Q43.5 109 46 103Q50 96 52.5 86Q54 74 61 64Q74 47 100 47Z",
  profile:
    "M101 47Q125 47 137.5 64Q144.5 75 144.5 88Q147 97 150.5 103Q153 109 147.5 111Q145 111.4 143 110.4Q144 116.4 137.5 118Q134.5 118.2 132 117Q118 127 93 126.5Q74 126 62 119.5Q52 117 50.5 110Q50 104.5 54.5 101Q53 82 63 66Q77 47 101 47Z",
  eye: { out: 26, side: 77, dy: 7, w: 10.4, h: 11.8 },
  ear: {
    edge: "M117 64Q125 38 145 33Q159 32 160 46Q160 66 143 82",
    inner: "M127 65Q133 48 146 43Q152.5 43 152 50Q151 62 140 73Z",
    far: -50,
    near: -17,
  },
  muzzle: { y: 114, rx: 17, ry: 9.5 },
  body: {
    front:
      "M100 116Q124 116 132 132Q138 145 134 157Q127 169.5 100 169.5Q73 169.5 66 157Q62 145 68 132Q76 116 100 116Z",
    side: "M100 116Q119 116 128 130Q135 144 131 157Q124 169.5 101 169.5Q77 169.5 71 157Q67 144 73 131Q82 116 100 116Z",
  },
  arm: {
    front: "M122 124Q138 128 141 141Q142 153 132 154.5Q121 155 116 146L117 134",
    side: "M103 125Q90 128 82 141Q78 152 88 155Q99 157 107 146Q114 136 113 129Q110 122 103 125",
  },
  foot: { out: 18, half: 17 },
  tail: {
    front: [
      [106, 158, 9],
      [130, 168, 17],
      [154, 161, 22],
      [169, 144, 19],
      [174, 127, 11],
      [176, 115, 4],
    ],
    side: [
      [112, 158, 9],
      [132, 167, 17],
      [154, 160, 22],
      [169, 143, 19],
      [174, 126, 11],
      [176, 114, 4],
    ],
  },
};

// ----------------------------------------------------------------------- Tail
/** A great soft brush, its rings faint, brighter toward the light in its tip. */
function brush(k: Kit, t: Tones, spine: Spine, back: boolean) {
  const { shape, edge } = tufted(spine, 5, 0.1, back ? 2 : 1);
  const [tip] = alongSpine(spine, 1, [1, 1]);
  const { fur } = t;
  return (
    dot(
      tip.x,
      tip.y,
      30,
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
    k.form(
      shape,
      k.radial(
        "brush",
        [tip.x - 2, tip.y + 4, 94],
        [
          [0, "#fff6c9"],
          [0.16, t.p.glow],
          [0.4, fur.coat],
          [0.7, fur.mid],
          // From behind it grows out of the back: its root starts clear.
          ...((back
            ? [
                [0.82, fur.mid, 1],
                [0.93, fur.mid, 0],
              ]
            : [[1, fur.deep]]) as [number, string, number?][]),
        ],
      ),
      line(bars(alongSpine(spine, 3, [0.36, 0.72]), 0.5), fur.deep, 7, 0.26),
      { outline: edge },
    ) +
    ember(k, t.p.glow, tip.x, tip.y)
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
  const edge = place(b.ear.edge);
  return k.form(
    `${edge}Z`,
    back ? t.fur.mid : t.white,
    back
      ? line(edge, t.white, 9)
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
    flat(
      at(
        `M${X + 10} ${Y - 5}Q${X + 22} ${Y - 8} ${X + 34} ${Y + 6}L${X + 22} ${Y + 34}Q${X + 4} ${Y + 34} ${X} ${Y + 21}Q${X + 12} ${Y + 14} ${X + 10} ${Y - 5}Z`,
      ),
      t.white,
    ) +
    line(
      at(`M${X - 4} ${Y + 12}Q${X - 1} ${Y + 20} ${X - 5} ${Y + 27}`),
      t.sock.coat,
      6,
      0.5,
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
  line(`M${x - 6} ${y + 1}q2.4 -2.6 4.6 0q2 2.4 4 0q2 -2.4 4 0`, t.p.dark, 2);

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
        blush(
          k,
          [
            [100 - b.eye.out - 10, y - 1],
            [100 + b.eye.out + 10, y - 1],
          ],
          BLUSH,
          [9, 6],
        ) +
        lampLight(k, "lit", t.p.glow, [156, 118, 34], 0.55) +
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
        flat(
          `M${X + 13} ${Y - 5}Q${X + 27} ${Y - 7} ${X + 34} ${Y + 7}Q${X + 28} ${Y + 28} ${X + 6} ${Y + 30}Q${X - 4} ${Y + 27} ${X + 4} ${Y + 20}Q${X + 15} ${Y + 12} ${X + 13} ${Y - 5}Z`,
          t.white,
        ) +
        line(
          `M${X - 1} ${Y + 12}Q${X + 3} ${Y + 19} ${X} ${Y + 27}`,
          t.sock.coat,
          6,
          0.5,
        ) +
        dot(60, y, 14, 11, t.white) +
        blush(k, [[X + 20, y - 1]], BLUSH, [9, 6]) +
        lampLight(k, "lit", t.p.glow, [150, 118, 34], 0.55) +
        sheen(k, "sheen", [84, 63, 19, 10]),
    ) +
    nose(t, 54, y - 6) +
    mouth(t, 62, y + 2.6)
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
      lampLight(k, "lit", t.p.glow, [156, 118, 46], 0.8) +
      sheen(k, "sheen", [80, 63, 19, 10], 0.6),
  );

/** The bead of worry on its temple. */
const worry = (x: number, y: number) =>
  path(
    `M${x} ${y - 9}Q${x + 7} ${y} ${x + 5.6} ${y + 4}Q${x} ${y + 10} ${x - 5.6} ${y + 4}Q${x - 7} ${y} ${x} ${y - 9}Z`,
    "#c4ecff",
    ' stroke-width="1.6"',
  ) + line(`M${x - 2.4} ${y + 1}q-.4 2.6 1.4 4`, "#ffffff", 1.7, 0.9);

// ----------------------------------------------------------------------- Body
const strap = (t: Tones, d: string) =>
  line(d, t.p.dark, 7) + line(d, LEATHER, 4.2);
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

const pyrandaIn = (b: Build): Redesign => ({
  palette: {
    light: "#ffe3c2",
    mid: "#e2602f",
    dark: "#571f14",
    glow: "#ffd257",
    accent: "#fff8ec",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    const { fur, sock } = t;
    const { eye: e, foot } = b;
    const limb = (name: string, edge: string) =>
      k.form(
        `${edge}Z`,
        k.linear(
          name,
          [0, 118, 0, 158],
          [
            [0, sock.mid],
            [0.5, sock.coat],
            [1, sock.mid],
          ],
        ),
        "",
        { outline: edge },
      );
    const look = (x: number) => lowered(eye(x, "#ffb84d", e.w, e.h), e.dy);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: brush(k, t, b.tail.side, false),
        legL: stub(k, sock, 100 - foot.out + 5, foot.half),
        legR: stub(k, sock, 100 + foot.out - 5, foot.half),
        body:
          k.form(
            b.body.side,
            ball(k, "body", fur, [100, 142, 32]),
            dot(80, 148, 16, 22, sock.coat, 0.9) + underHead(fur.deep),
          ) +
          strap(t, "M80 124Q102 138 128 144") +
          chestnut(t, 118, 146),
        armR: limb("arm", b.arm.side),
        earFar:
          ear(k, t, b, shift(b.ear.far)) + ear(k, t, b, shift(b.ear.near)),
        head: headSide(k, t, b) + worry(119, 78),
        eyes: look(e.side),
      };
    } else {
      const back = dir === "up";
      const paw = (out: number) => {
        const at = sided(out);
        return limb(`arm${out}`, at(b.arm.front));
      };
      layers = {
        tail: brush(k, t, b.tail.front, back),
        legL: stub(k, sock, 100 - foot.out, foot.half),
        legR: stub(k, sock, 100 + foot.out, foot.half),
        body:
          k.form(
            b.body.front,
            ball(k, "body", fur, [100, 142, 34]),
            (back
              ? lampLight(k, "warmth", t.p.glow, [152, 150, 44], 0.6) +
                strap(t, "M136 118Q106 140 62 148") +
                chestnut(t, 116, 137) +
                chestnut(t, 92, 146)
              : dot(100, 150, 20, 21, sock.coat, 0.9)) + underHead(fur.deep),
          ) +
          (back
            ? ""
            : strap(t, "M76 124Q98 142 128 146") + chestnut(t, 121, 147)),
        armL: paw(-1),
        armR: paw(1),
        earFar: ear(k, t, b, sided(-1), back) + ear(k, t, b, sided(1), back),
        head: back
          ? headBack(k, t, b)
          : headFront(k, t, b) + worry(100 + e.out + 14, 76),
        eyes: back ? "" : look(100 - e.out) + look(100 + e.out),
      };
    }
    return { layers, defs: k.take() };
  },
});
export const pyrandaPolished = pyrandaIn(POLISHED);
export const pyrandaCuter = pyrandaIn(CUTER);
