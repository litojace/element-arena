import { mixHex } from "../champion-markings";
import { alongSpine, definitions, dot, flat, line, path, type Pt } from "./kit";
import { arm, foot, sided, type LimbTones } from "./limbs";
import { leaf, type LeafTones } from "./plants";
import type { Layers, Redesign, RedesignContext } from "./registry";

/**
 * Pangrove, a bud that can close. One idea: a pangolin whose scales are
 * leaves, laid from the brow to the tip of the tail in overlapping rows, with
 * one long soft nose looking out of them.
 */
type Kit = ReturnType<typeof definitions>;
type Tones = ReturnType<typeof tonesOf>;
type Spine = readonly (readonly [number, number, number])[];
/** A leaf by its stalk, its point and half its width. */
type Blade = readonly [Pt, Pt, number];
const BLUSH = "#ff9db0";
const CLAW = "#f6eccf";

function tonesOf({ palette: p }: RedesignContext) {
  const shade = mixHex(p.mid, p.dark, 0.36);
  return {
    p,
    skin: mixHex(p.light, p.mid, 0.12),
    skinShade: mixHex(p.light, p.mid, 0.6),
    shade,
    vein: mixHex(p.mid, p.light, 0.62),
    limb: {
      top: mixHex(p.light, p.mid, 0.25),
      base: mixHex(p.light, p.mid, 0.55),
      shade: p.mid,
      ink: p.dark,
    } satisfies LimbTones,
  };
}
/** Leaves in the order they are laid, each a tone apart from its neighbor. */
function leaves(k: Kit, t: Tones, name: string, blades: readonly Blade[]) {
  const ys = blades.flatMap(([a, b]) => [a[1], b[1]]),
    span = [84, Math.min(...ys), 112, Math.max(...ys)] as const;
  const kinds: LeafTones[] = [
    {
      blade: k.linear(`${name}A`, span, [
        [0, mixHex(t.p.mid, t.p.light, 0.35)],
        [0.5, t.p.mid],
        [1, t.p.accent],
      ]),
      vein: t.vein,
    },
    {
      blade: k.linear(`${name}B`, span, [
        [0, t.p.mid],
        [0.55, t.p.accent],
        [1, mixHex(t.p.accent, t.p.dark, 0.4)],
      ]),
      vein: mixHex(t.p.mid, t.p.light, 0.25),
    },
  ];
  return blades
    .map(([from, to, half], i) => leaf(from, to, half, kinds[i % 2]))
    .join("");
}
const mirrorBlade = ([[x, y], [tx, ty], half]: Blade): Blade => [
  [200 - x, y],
  [200 - tx, ty],
  half,
];
const both = (blades: readonly Blade[]) =>
  blades.flatMap((b) => [b, mirrorBlade(b)]);

// ----------------------------------------------------------------------- Tail
/** The coat runs on down it: leaf over leaf, to a point on the ground. */
function tail(k: Kit, t: Tones, spine: Spine) {
  const places = alongSpine(spine, 5);
  const blades = places
    .slice(0, -1)
    .map(({ x, y, half, dx, dy }, i): Blade => {
      const next = places[Math.min(i + 2, places.length - 1)];
      return [
        [x - dx * half * 0.7, y - dy * half * 0.7],
        [next.x, next.y],
        half,
      ];
    })
    .reverse();
  return leaves(k, t, "tail", blades);
}

// ----------------------------------------------------------------------- Head
/** The leaves round the face, brow to jaw, back row first. */
const MANE: readonly Blade[] = [
  [[118, 112], [143, 128], 11],
  [[128, 100], [156, 111], 12],
  [[130, 88], [159, 90], 12],
  [[126, 76], [152, 69], 12],
  [[116, 68], [137, 53], 11],
];
/** The short leaves laid flat over the crown, under the edge of a hat. */
const CROWN: readonly Blade[] = [
  [[104, 70], [118, 50], 10],
  [[122, 80], [143, 64], 11],
];
const face =
  "M100 68Q119 67 131 80Q140 94 130 106Q119 113 113 118Q111 131 100 131.5Q89 131 87 118Q81 113 70 106Q60 94 69 80Q81 67 100 68Z";
const headFront = (k: Kit, t: Tones) =>
  leaves(k, t, "mane", both(MANE)) +
  path(
    "M100 54Q124 54 134 74Q140 96 124 114H76Q60 96 66 74Q76 54 100 54Z",
    t.p.accent,
    ' stroke="none"',
  ) +
  leaves(k, t, "crown", [...both(CROWN), [[100, 74], [100, 50], 11]]) +
  k.form(
    face,
    k.linear(
      "face",
      [90, 66, 106, 132],
      [
        [0, mixHex(t.p.light, "#ffffff", 0.3)],
        [0.6, t.skin],
        [1, t.skinShade],
      ],
    ),
    // The nose comes toward us: lit along its ridge.
    dot(100, 112, 10, 18, mixHex(t.p.light, "#ffffff", 0.6), 0.8) +
      flat("M84 112Q88 128 90 134H80V108Z", t.p.mid, 0.35) +
      flat("M116 112Q112 128 110 134H120V108Z", t.p.mid, 0.45) +
      dot(73, 105, 6, 3.8, BLUSH, 0.65) +
      dot(127, 105, 6, 3.8, BLUSH, 0.65),
  ) +
  path(
    "M93 124Q100 119.6 107 124Q107 131 100 132.4Q93 131 93 124Z",
    t.p.glow,
    ' stroke-width="1.5"',
  ) +
  dot(97.4, 124.6, 2.2, 1.3, "#ffffff", 0.75);
/** From the side the coat starts at the brow and streams down the nape. */
const NAPE: readonly Blade[] = [
  [[108, 110], [128, 128], 10],
  [[116, 98], [144, 114], 12],
  [[118, 84], [149, 94], 12.5],
  [[112, 72], [142, 74], 12.5],
  [[100, 64], [128, 57], 11],
  [[104, 98], [128, 106], 11],
  [[102, 82], [130, 86], 12],
  [[92, 70], [118, 68], 11],
];
const headSide = (k: Kit, t: Tones) =>
  leaves(k, t, "nape", NAPE) +
  k.form(
    "M76 63Q92 58 102 70Q112 86 108 104Q102 120 84 121Q66 121 52 122Q40 125 36 119Q34 113 42 109Q56 101 60 88Q64 70 76 63Z",
    k.linear(
      "face",
      [80, 62, 74, 124],
      [
        [0, mixHex(t.p.light, "#ffffff", 0.3)],
        [0.6, t.skin],
        [1, t.skinShade],
      ],
    ),
    flat("M36 118Q80 118 110 102V128H34Z", t.p.mid, 0.35) +
      dot(94, 109, 7, 4.2, BLUSH, 0.65),
  ) +
  path(
    "M35 114.6Q37 109.4 43 110.2Q46.6 114 44 118.6Q39.6 122.4 36.2 119.4Q34.4 117.4 35 114.6Z",
    t.p.glow,
    ' stroke-width="1.5"',
  ) +
  dot(39.6, 113.2, 1.9, 1.2, "#ffffff", 0.75) +
  line("M56 117Q63 118.6 70 114.4", t.p.dark, 1.9) +
  leaves(k, t, "brow", [[[84, 66], [106, 56], 9]]);
const headBack = (k: Kit, t: Tones) =>
  leaves(k, t, "mane", both(MANE)) +
  path(
    "M100 54Q126 54 137 74Q143 98 126 116H74Q57 98 63 74Q74 54 100 54Z",
    t.p.accent,
  ) +
  leaves(k, t, "backLow", [
    ...both([[[118, 98], [127, 124], 12]]),
    [[100, 100], [100, 127], 13],
  ]) +
  leaves(k, t, "backMid", [
    ...both([
      [[132, 78], [148, 108], 12],
      [[110, 80], [115, 113], 13],
    ]),
  ]) +
  leaves(k, t, "backTop", [
    ...both([[[118, 60], [132, 90], 13]]),
    [[100, 58], [100, 94], 13],
  ]);
/** The sprout that points the way: it stands clear, and can bend. */
const sprout = (t: Tones, x = 100) => {
  const tones = { blade: t.p.mid, vein: t.vein };
  return (
    line(`M${x} 60Q${x - 2} 46 ${x + 2} 34`, t.p.dark, 6) +
    line(`M${x} 60Q${x - 2} 46 ${x + 2} 34`, t.p.accent, 3) +
    leaf([x, 44], [x - 22, 36], 6.4, tones) +
    leaf([x + 1, 37], [x + 27, 26], 7.4, tones)
  );
};

// ----------------------------------------------------------------------- Body
const hooks = (at: (d: string) => string, x: number, y: number) =>
  [-4.4, 0, 4.4]
    .map((dy) =>
      path(
        at(
          `M${x} ${y + dy - 1.8}Q${x - 8} ${y + dy - 2} ${x - 10} ${y + dy + 3}Q${x - 5} ${y + dy + 3.4} ${x} ${y + dy + 2}Z`,
        ),
        CLAW,
        ' stroke-width="1.3"',
      ),
    )
    .join("");
/** Paws held together at the chest, the way a pangolin walks. */
const shyArm = (k: Kit, t: Tones, out: number) => {
  const at = sided(out);
  return (
    hooks(at, 105, out > 0 ? 149 : 144) +
    arm(
      k,
      t.limb,
      `arm${out}`,
      at(
        "M119 117Q133 129 131 146Q126 158 113 156Q102 154 102 148Q104 139 112 141Q117 140 116 127",
      ),
    )
  );
};
const FLANKS: readonly Blade[] = [
  [[118, 146], [143, 168], 12],
  [[121, 132], [150, 150], 12],
  [[118, 118], [147, 132], 12],
];
/** From behind they start at its sides, and leave its back to a garment. */
const FLANKS_BEHIND: readonly Blade[] = [
  [[124, 152], [142, 170], 9],
  [[127, 137], [150, 152], 10],
  [[123, 121], [147, 133], 10],
];
const bodyShape =
  "M83 115Q100 107 117 115Q128 134 124 152Q119 166 108 168H92Q81 166 76 152Q72 134 83 115Z";

export const pangroveRedesign: Redesign = {
  palette: {
    light: "#eef7c8",
    mid: "#7cc95a",
    dark: "#173d24",
    glow: "#ffc857",
    accent: "#2f8a48",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    const skin = k.linear(
      "body",
      [90, 108, 108, 172],
      [
        [0, t.p.light],
        [0.55, t.skin],
        [1, t.skinShade],
      ],
    );
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: tail(k, t, [
          [116, 154, 14],
          [132, 164, 12],
          [150, 168, 9.5],
          [167, 168, 6],
          [181, 161, 1],
        ]),
        wings: leaves(k, t, "back", [
          [[118, 146], [146, 162], 12],
          [[120, 132], [149, 147], 13],
          [[114, 116], [144, 129], 13],
        ]),
        armL:
          hooks((d) => d, 76, 138) +
          arm(
            k,
            t.limb,
            "armL",
            "M96 118Q86 126 77 133Q71 139 76 145Q84 149 92 143Q102 135 102 124Q100 117 96 118",
          ),
        legL: foot(k, t.limb, 90, 13),
        legR: foot(k, t.limb, 111, 13),
        body: k.form(
          "M85 116Q102 107 116 115Q126 132 124 150Q120 164 108 168H91Q80 163 78 147Q77 129 85 116Z",
          skin,
          flat("M70 104H130V121Q98 136 70 123Z", t.p.mid, 0.5) +
            line(
              "M80 138Q90 143 100 141M80 150Q90 155 102 152",
              t.p.mid,
              2,
              0.7,
            ),
        ),
        armR:
          hooks((d) => d, 79, 145) +
          arm(
            k,
            t.limb,
            "armR",
            "M105 118Q94 128 82 138Q74 145 79 152Q88 156 97 149Q111 139 113 126Q111 117 105 118",
          ),
        head: headSide(k, t),
        eyes: eye(82, ctx.palette.glow, 8.6, 10),
        flame: sprout(t, 98),
      };
    } else {
      const back = dir === "up";
      layers = {
        tail: tail(k, t, [
          [112, 160, 11],
          [129, 166, 11],
          [147, 169, 9],
          [163, 167, 6],
          [178, 159, 1],
        ]),
        wings: leaves(k, t, "flank", both(back ? FLANKS_BEHIND : FLANKS)),
        legL: foot(k, t.limb, 87, 13),
        legR: foot(k, t.limb, 113, 13),
        body: k.form(
          bodyShape,
          back ? t.p.accent : skin,
          (back
            ? line(
                "M82 134L100 144L118 134M80 148L100 159L120 148",
                mixHex(t.p.mid, t.p.light, 0.2),
                2.4,
                0.7,
              )
            : line(
                "M80 140Q100 148 120 140M79 152Q100 160 121 152",
                t.p.mid,
                2,
                0.7,
              )) +
            flat(
              "M66 104H134V121Q100 137 66 121Z",
              t.p.dark,
              back ? 0.35 : 0.22,
            ),
        ),
        armL: back ? "" : shyArm(k, t, -1),
        armR: back ? "" : shyArm(k, t, 1),
        head: back ? headBack(k, t) : headFront(k, t),
        eyes: back
          ? ""
          : eye(79, ctx.palette.glow, 8.6, 10) +
            eye(121, ctx.palette.glow, 8.6, 10),
        flame: sprout(t),
      };
    }
    return { layers, defs: k.take() };
  },
};
