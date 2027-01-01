import { smiling } from "../../art/mouths";
import { mixHex } from "../../champion-markings";
import {
  alongSpine,
  bars,
  definitions,
  airLight,
  dot,
  flat,
  line,
  mirrored,
  oval,
  path,
  ribbon,
  ribbonEdge,
} from "../kit";
import { earsInProfile } from "../near-ear";
import type { Layers, Redesign, RedesignView } from "../registry";
import { bodyOf, furOf, headOf, HEADS } from "./base";
import { matte, metal, rounded, type Spine } from "./materials";
import { ball, blush, bodyCoat, lampLight, underHead, type Kit } from "./soft";
import { ownArms } from "./own-arms";
import { grownBehind, roundedBehind } from "./tail-behind";
import { coversRoot } from "./open-backs";
import { ARM_POSES } from "./arm-poses";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { HANGING_UNDER } from "./limb-motion";
import { raisedArms } from "./raised-arm";

/**
 * Voltkit, polished: the storm glider with its goggles up, wings lit by
 * their own circuit and a charged glass bead on its tail.
 */
const BLUSH = "#ff8f86";
const BRASS = "#e0a63c";
const WARM = "#fff0c8";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"], skin: string | null) => ({
  covered: coversRoot("voltkit", skin),
  p,
  fur: furOf(p, 0.3),
  cream: mixHex(p.light, "#ffffff", 0.4),
  stripe: mixHex(p.dark, p.mid, 0.3),
});

// ------------------------------------------------------------------- The gear
/**
 * One goggle, a short cup standing out of the strap: its base lies on the
 * brow at (x, y), its rim is carried `out` along the way it looks, and a rim
 * turned away from us is a narrower oval, leaned by `lean` degrees.
 */
interface Cup {
  at: readonly [number, number];
  size: readonly [number, number];
  out: readonly [number, number];
  lean?: number;
}
const goggle = (k: Kit, t: Tones, { at, size, out, lean = 0 }: Cup) => {
  const [rx, ry] = size,
    [x, y] = [at[0] + out[0], at[1] + out[1]],
    turn = (lean * Math.PI) / 180,
    [c, s] = [Math.cos(turn), Math.sin(turn)],
    name = `${Math.round(at[0])}`;
  // Where the cup's wall leaves each oval: its outermost points across `out`.
  const across = [-out[1], out[0]] as const,
    [u, v] = [
      (across[0] * c + across[1] * s) * rx,
      (-across[0] * s + across[1] * c) * ry,
    ],
    long = Math.hypot(u, v) || 1,
    [a, b] = [(u / long) * rx, (v / long) * ry],
    [ex, ey] = [a * c - b * s, a * s + b * c];
  const p = (px: number, py: number) => `${px.toFixed(2)} ${py.toFixed(2)}`;
  const wall = `M${p(x + ex, y + ey)}L${p(at[0] + ex, at[1] + ey)}A${rx} ${ry} ${lean} 0 1 ${p(at[0] - ex, at[1] - ey)}L${p(x - ex, y - ey)}Z`;
  const leaned = lean ? ` transform="rotate(${lean} ${x} ${y})"` : "";
  return (
    path(
      wall,
      metal(
        k,
        `cup${name}`,
        [x - rx, y - ry, at[0] + rx, at[1] + ry],
        mixHex(BRASS, t.p.dark, 0.42),
        t.p.dark,
      ),
    ) +
    oval(
      x,
      y,
      rx,
      ry,
      metal(k, `rim${name}`, [x - rx, y - ry, x + rx, y + ry], BRASS, t.p.dark),
      leaned,
    ) +
    oval(
      x,
      y,
      rx * 0.68,
      ry * 0.68,
      k.linear(
        `glass${name}`,
        [x - 4, y - 7, x + 4, y + 7],
        [
          [0, "#e9fdff"],
          [0.45, t.p.glow],
          [1, t.p.accent],
        ],
      ),
      ` stroke-width="1.5"${leaned}`,
    ) +
    line(
      `M${x - rx * 0.36} ${y + 1}L${x + rx * 0.06} ${y - 4}`,
      "#fff",
      Math.min(2.2, rx * 0.26),
      0.9,
    )
  );
};
/** The strap round the head, stitched along both edges. */
const strap = (k: Kit, t: Tones, top: string, bottom: string) =>
  path(
    `M${top}L${bottom}Z`,
    matte(k, "strap", [0, 60, 0, 84], t.p.accent, t.p.dark),
  );
/** Up on the brow, which slopes back: they look ahead and a little up. */
const GOGGLES = {
  left: { at: [84.6, 69], size: [11.2, 8.9], out: [-1.4, -3.4] },
  right: { at: [115.4, 69], size: [11.2, 8.9], out: [1.4, -3.4] },
  // In profile the near one over the near eye, the far one past the brow.
  near: { at: [82.6, 69.4], size: [6.6, 8.9], out: [-5.6, -2.4], lean: 21 },
  far: { at: [67, 69.6], size: [4.5, 8.1], out: [-5, -2.3], lean: 23 },
} satisfies Record<string, Cup>;
/** The brass loop that holds the strap's end to a goggle. */
const loop = (
  k: Kit,
  t: Tones,
  [x, y]: readonly [number, number],
  [w, h]: readonly [number, number],
  lean: number,
) =>
  `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1.6" fill="${metal(k, `loop${Math.round(x)}`, [x - w / 2, y - h / 2, x + w / 2, y + h / 2], BRASS, t.p.dark)}" stroke-width="1.6" transform="rotate(${lean} ${x} ${y})"/>`;
/** The bar between the two, over the brow: dark edge, brass on it. */
const bridge = (t: Tones, d: string) =>
  line(d, t.p.dark, 5.6) + line(d, mixHex(BRASS, WARM, 0.15), 2.4);
const gear = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up")
    return (
      strap(k, t, "58 79Q100 66 142 79", "143 89Q100 77 57 89") +
      path(
        "M91 69.5H109V82.5H91Z",
        metal(k, "buckle", [91, 69, 109, 83], BRASS, t.p.dark),
      ) +
      path("M95.5 73.5H104.5V78.5H95.5Z", t.p.accent, ' stroke-width="1.4"')
    );
  // The strap ends at the brass loop on each goggle's outer side, as on real
  // goggles: between the two there is only the bridge.
  if (dir === "left")
    return (
      strap(k, t, "88 65.6Q112 66.6 138 79", "139.5 89Q113 77 88 75") +
      loop(k, t, [91, 70.4], [5.4, 12], 3) +
      bridge(t, "M66 70.6Q73 67.6 80 69") +
      goggle(k, t, GOGGLES.far) +
      goggle(k, t, GOGGLES.near)
    );
  return (
    strap(k, t, "62 72Q69 69 77 66.6", "77 75.4Q67.5 77.7 59 81") +
    strap(k, t, "138 72Q131 69 123 66.6", "123 75.4Q132.5 77.7 141 81") +
    loop(k, t, [72.4, 72.2], [5, 11.6], -17) +
    loop(k, t, [127.6, 72.2], [5, 11.6], 17) +
    bridge(t, "M93 69.4Q100 64.6 107 69.4") +
    goggle(k, t, GOGGLES.left) +
    goggle(k, t, GOGGLES.right)
  );
};

// ------------------------------------------------------------- Wings and tail
/** A glider wing: soft skin with a hem, its circuit alight. */
const wing = (k: Kit, t: Tones) => {
  const d =
    "M126 121Q156 124 167 152Q168 157 163 155Q152 149 144 157Q141 160 138 157Q130 150 124 141Q120 131 126 121Z";
  const circuit = "M126 130L138 134L143 143H154M138 134L149 135";
  return k.form(
    d,
    k.linear(
      "wing",
      [124, 124, 160, 158],
      [
        [0, t.fur.mid],
        [0.4, t.cream],
        [1, mixHex(t.p.light, t.p.mid, 0.5)],
      ],
    ),
    line(d, t.p.accent, 5.4, 0.75) +
      line(circuit, t.p.glow, 5.5, 0.4) +
      line(circuit, t.p.accent, 1.9) +
      dot(154, 143, 2.8, 2.8, t.p.accent) +
      dot(149, 135, 2.4, 2.4, t.p.accent) +
      dot(154, 143, 1.2, 1.2, "#eaffff"),
    { kind: "lobe" },
  );
};
/** A costume that armors the tail follows it too. */
export const VOLTKIT_TAIL: Spine = [
  [106, 157, 8],
  [128, 163, 12],
  [150, 155, 14.5],
  [165, 134, 13.5],
  [167, 112, 9],
  [164, 99, 6],
];
/** From behind: out of the middle of its back, over its feet, clear of the wing. */
export const VOLTKIT_TAIL_BEHIND: Spine = [
  [100, 151, 8],
  [111, 157.4, 9.6],
  [125, 161.6, 11.2],
  [140, 158.6, 12.8],
  [154.6, 148.6, 14.2],
  [165.4, 131.6, 13.6],
  [167, 112, 9],
  [164, 99, 6],
];
const tail = (k: Kit, t: Tones, back: boolean) => {
  const [tip] = alongSpine(VOLTKIT_TAIL, 1, [1, 1]);
  const [x, y] = [tip.x, tip.y - 7];
  const coat = (root?: number) =>
    k.linear(
      "tail",
      [120, 166, 168, 100],
      [
        [0, t.fur.mid, root],
        [0.6, t.fur.coat],
        [1, t.cream],
      ],
    );
  const stripes = line(
    bars(alongSpine(VOLTKIT_TAIL, 3, [0.36, 0.76]), 0.5),
    t.stripe,
    5,
    0.42,
  );
  return (
    airLight(
      x,
      y,
      15,
      k.radial(
        "charge",
        [x, y, 15],
        [
          [0, t.p.glow, 0.95],
          [1, t.p.glow, 0],
        ],
      ),
    ) +
    (back
      ? grownBehind(
          k,
          VOLTKIT_TAIL_BEHIND,
          {
            fur: t.fur.mid,
            ink: t.fur.ink,
            dark: t.p.dark,
            covered: t.covered,
          },
          (shape) =>
            flat(shape, coat(0)) +
            stripes +
            roundedBehind(VOLTKIT_TAIL_BEHIND, 13, t.p.dark),
        )
      : k.form(
          ribbon(VOLTKIT_TAIL),
          coat(),
          stripes + rounded(VOLTKIT_TAIL, 13, t.p.dark),
          { outline: ribbonEdge(VOLTKIT_TAIL, [0, 0]) },
        )) +
    oval(
      x,
      y,
      7.4,
      7.4,
      k.radial(
        "bead",
        [x - 2, y - 3, 11],
        [
          [0, "#ffffff"],
          [0.4, t.p.glow],
          [1, t.p.accent],
        ],
      ),
    ) +
    path(
      `M${x - 6} ${y + 5}Q${x} ${y + 9.4} ${x + 6} ${y + 5}L${x + 5} ${y + 10}Q${x} ${y + 13} ${x - 5} ${y + 10}Z`,
      metal(k, "cap", [x - 6, y, x + 6, y + 6], BRASS, t.p.dark),
      ' stroke-width="1.7"',
    )
  );
};
/** In profile the near arm starts under the kerchief: the neck above it, bare. */
const neck = (k: Kit, t: Tones) =>
  k.form(
    "M94 108H114.6Q114.4 112 115.4 114.6L119 118V122L98 126L94 124Z",
    bodyCoat(k, t.fur, "left"),
    underHead(k, t.fur.deep),
    { outline: "M114.6 106Q114.4 112 115.6 114.8L119.4 119" },
  );
/** The kerchief, folded, with a brass bolt pinned on it. */
const kerchief = (k: Kit, t: Tones, dir: RedesignView) => {
  const cloth = matte(k, "cloth", [0, 114, 0, 142], t.p.accent, t.p.dark);
  if (dir === "up")
    return path(
      "M72 117Q100 128 128 117L128 125Q112 131 104 131L100 143L96 131Q88 131 72 125Z",
      cloth,
    );
  const x = dir === "left" ? 84 : 100;
  return (
    path(
      dir === "left"
        ? "M74 116Q98 127 124 117L124 125Q106 132 95 131L84 144L78 129Q75 126 73 124Z"
        : "M73 116Q100 128 127 116L127 125Q116 130 110 130.6L100 145L90 130.6Q84 130 73 125Z",
      cloth,
    ) +
    path(
      `M${x + 3} 123L${x - 4.4} 132H${x - 0.6}L${x - 3} 140L${x + 4.8} 130H${x + 1}Z`,
      metal(k, "bolt", [x - 4, 123, x + 4, 140], "#ffd24a", t.p.dark),
      ' stroke-width="1.4"',
    )
  );
};

// ----------------------------------------------------------------------- Head
const ear = (
  k: Kit,
  t: Tones,
  [x, y, r]: readonly [number, number, number],
  back: boolean,
) =>
  oval(x, y, r, r * 1.05, ball(k, `ear${x}`, t.fur, [x, y, r])) +
  (back
    ? ""
    : dot(x, y + 1.6, r * 0.66, r * 0.7, t.cream) +
      dot(
        x,
        y + 3,
        r * 0.5,
        r * 0.54,
        k.radial(
          `spark${x}`,
          [x, y + 3, r * 0.54],
          [
            [0, t.p.glow, 0.95],
            [1, t.p.glow, 0.1],
          ],
        ),
      ));
const EAR_NEAR = [119, 51, 19] as const;
const ears = (
  k: Kit,
  t: Tones,
  dir: RedesignView,
  inFront: boolean,
): Layers => {
  const back = dir === "up";
  if (dir !== "left")
    return {
      earFar:
        ear(k, t, [60.5, 57, 19], back) + ear(k, t, [139.5, 57, 19], back),
    };
  const [x, y, r] = EAR_NEAR;
  return earsInProfile(
    k,
    ear(k, t, [89, 51, 16], false),
    {
      art: ear(k, t, EAR_NEAR, false),
      shape: `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.05}"/>`,
    },
    HEADS.muzzle,
    inFront,
  );
};
/** Its open, delighted mouth. */
const laugh = (x: number, y: number, half: number) =>
  smiling(
    path(
      `M${x - half} ${y}Q${x} ${y + 1.6} ${x + half} ${y}Q${x + half * 0.9} ${y + 9.4} ${x} ${y + 9.6}Q${x - half * 0.9} ${y + 9.4} ${x - half} ${y}Z`,
      "#4a1b1f",
      ' stroke-width="1.6"',
    ) + dot(x, y + 6.8, half * 0.6, 2.4, "#ff7d9c"),
    [x, y + 3, half],
    "#4a1b1f",
  );
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      flat("M94 50H106L104 118Q100 124 96 118Z", t.stripe, 0.62) +
        lampLight(k, "lit", t.p.glow, [150, 122, 26], 0.4),
    );
  if (dir === "left")
    return (
      headOf(
        k,
        t.fur,
        "muzzle",
        flat(
          "M44 101Q62 100 72 110Q92 116 112 108Q106 126 80 126H44Z",
          t.cream,
        ) + blush(k, [[101, 107]], BLUSH, [10, 6.4]),
      ) +
      oval(54, 101.6, 3.4, 2.8, t.p.dark) +
      laugh(66, 109, 5)
    );
  return (
    headOf(
      k,
      t.fur,
      "front",
      flat("M96 50H104L102.6 84Q100 89 97.4 84Z", t.stripe, 0.62) +
        flat(
          "M56 104Q78 108 88 104Q100 98 112 104Q122 108 144 104V128H56Z",
          t.cream,
        ) +
        blush(
          k,
          [
            [67, 108],
            [133, 108],
          ],
          BLUSH,
          [10, 6.4],
        ) +
        lampLight(k, "lit", t.p.glow, [150, 122, 24], 0.4),
    ) +
    oval(100, 102.4, 3.6, 2.6, t.p.dark) +
    laugh(100, 107.6, 6.4)
  );
};

export const voltkitPolished: Redesign = {
  overBrow: "always",
  palette: {
    light: "#fff5d2",
    mid: "#ffcb47",
    dark: "#64431b",
    glow: "#7ff3ff",
    accent: "#27a5c9",
  },
  ...ownArms(ARM_POSES.voltkit, HANGING_UNDER, { tail: [106, 157] }),
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  lowLid: 3,
  groundDrop: 5.1,
  earsBehind: true,
  draw({
    dir,
    eye,
    prefix,
    palette,
    replaced,
    arms,
    sleeve,
    sleeveless,
    nearEarInFront,
    skin,
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette, skin),
      back = dir === "up";
    const wings = wing(k, t);
    return {
      layers: {
        ...bodyOf(k, dir, {
          fur: t.fur,
          belly: t.cream,
          sleeve,
          sleeveless,
          rest: ARM_POSES.voltkit,
          onArm:
            dir === "left" && !replaced.includes("scarf")
              ? { side: neck(k, t) }
              : {},
          // Down to its tail, which takes it on (STRIPE).
          marks: {
            // It thins out just above the tail.
            up: flat(
              "M95.5 118H104.5V134Q104 145 100 150Q96 145 95.5 134Z",
              t.stripe,
              0.5,
            ),
          },
        }),
        ...(arms === "raised" &&
          raisedArms(k, dir, {
            fur: t.fur,
            pad: t.cream,
            sleeve,
            sleeveless,
            tucked: true,
          })),
        tail: tail(k, t, back),
        wings: dir === "left" ? wings : wings + mirrored(wings),
        scarf: kerchief(k, t, dir),
        ...ears(k, t, dir, nearEarInFront),
        head: head(k, t, dir),
        eyes: back
          ? ""
          : dir === "left"
            ? eye(78, palette.accent, 9, 11)
            : eye(79, palette.accent, 9, 11) + eye(121, palette.accent, 9, 11),
        flame: replaced.includes("flame") ? "" : gear(k, t, dir),
      },
      defs: k.take(),
    };
  },
};
