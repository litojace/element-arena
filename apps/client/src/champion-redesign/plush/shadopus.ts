import { isStoryMood } from "../../art/story-faces";
import { smiling } from "../../art/mouths";
import { mark } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import {
  alongSpine,
  definitions,
  dot,
  flat,
  line,
  mirroredPath,
  oval,
  path,
  ribbon,
  wornCloth,
} from "../kit";
import type { Redesign, RedesignContext, RedesignView } from "../registry";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { pastHem, spineSleeve } from "./sleeve";
import { bodyOf, furOf, headFrom } from "./base";
import { rounded, type Spine } from "./materials";
import {
  backTicks,
  blush,
  lampLight,
  litShoulderTone,
  shoulderTone,
  type Kit,
} from "./soft";
import { jointsOf } from "./joints";
import {
  flipRoot,
  grownTentacle,
  outOfArmhole,
  type Root,
  type RootPlace,
} from "./grown-tentacle";
import { coversRoot } from "./open-backs";
import { grownBehind, roundedBehind } from "./tail-behind";
import { FLIPPERS } from "./limb-motion";

/**
 * Shadopus, polished: the midnight octopus bandit. Its mask is a real cloth,
 * knotted behind, and the rings on its skin light up in the dark.
 */
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"]) => ({
  p,
  fur: furOf(p, 0.24),
  belly: mixHex(p.light, p.mid, 0.34),
  sucker: mixHex(p.glow, "#ffffff", 0.62),
  cloth: p.accent,
  clothLit: mixHex(p.accent, p.mid, 0.34),
  stitch: mixHex(p.mid, p.light, 0.4),
});

// ------------------------------------------------------------------ Tentacles
const suckersOn = (t: Tones, spine: Spine, side: 1 | -1, count: number) =>
  alongSpine(spine, count, [0.36, 0.9])
    .map(({ x, y, half, dx, dy }) =>
      dot(
        x - dy * half * 0.46 * side,
        y + dx * half * 0.46 * side,
        half * 0.34,
        half * 0.34,
        t.sucker,
      ),
    )
    .join("");
/** How one starts that is not whole from its root: out of the skin it lies on, or
 *  out of an armhole in this cloth. */
interface Grows {
  root?: Root;
  armhole?: string;
  /** Where its suckers sit, if its root is led another way than its own. */
  own?: Spine;
}
/** An arm of the octopus along its spine, suckers on one side of it. */
const tentacle = (
  k: Kit,
  t: Tones,
  name: string,
  spine: Spine,
  side: 1 | -1,
  suckers = 4,
  { root, armhole, own = spine }: Grows = {},
) => {
  if (root)
    return grownTentacle(
      k,
      {
        name,
        spine,
        side,
        suckers: suckersOn(t, spine, side, suckers),
        color: t.p.mid,
        ink: t.p.dark,
      },
      root,
    );
  const ys = spine.map(([, y]) => y),
    [x, y, r] = spine[spine.length - 1],
    coat = k.linear(
      name,
      [0, Math.min(...ys) - 6, 0, Math.max(...ys) + 8],
      [
        [0, t.fur.coat],
        [0.45, t.p.mid],
        [1, t.fur.deep],
      ],
    ),
    dress =
      rounded(spine, own[0][2], t.p.dark, side) +
      suckersOn(t, own, side, suckers);
  return (
    (armhole
      ? outOfArmhole(k, spine, coat, dress, armhole)
      : k.form(ribbon(spine), coat, dress)) +
    // Its tip, unseen: Goldmend dips it in gold ink.
    mark(dot(x, y, r, r, "none"), "tip")
  );
};
/** Its arms' (the viewer's right one's): over the shoulder from the neck, and
 *  out of the armpit. */
const ARM_ROOT: RootPlace = {
  lines: { upper: 0.2, lower: 0.34 },
  over: [
    [111.5, 107.4],
    [118.6, 113.6],
    [125, 121.4],
  ],
  lit: 0.24,
  fades: [111.4, 122, 129, 122],
};
/** On the viewer's left the light lands on the chest beside it, brighter toward
 *  the belly: its skin begins along that light, further out the lower it is. */
const LIT_FADE: RootPlace["fades"] = [88.6, 122, 71, 115];
/** From behind the torso lies over it: its line goes in under that one. */
const ARM_ROOT_BEHIND: RootPlace = {
  ...ARM_ROOT,
  lit: 0.02,
  over: [
    [106, 112],
    [114, 117],
    [121.6, 122.4],
  ],
};
const flip = (spine: Spine): Spine => spine.map(([x, y, r]) => [200 - x, y, r]);
const moved = (spine: Spine, by: number): Spine =>
  spine.map(([x, y, r]) => [x + by, y, r]);
/** The viewer's right of each pair. */
export const REACH: Spine = [
  [115, 124, 7.6],
  [126, 136, 8],
  [139, 142, 7.4],
  [150, 137, 6.6],
  [154, 127, 5.8],
  [149, 120, 5],
];
/** In profile both reach forward, the far one higher and further out. */
export const NEAR_REACH: Spine = [
  [104, 115, 6.8],
  [107, 130, 8],
  [102, 143, 8],
  [91, 150, 7.2],
  [80, 148, 6.6],
  [74, 139, 5.8],
  [79, 131, 5],
];
export const FAR_REACH: Spine = [
  [94, 125, 7.6],
  [88, 138, 8],
  [76, 145, 7.4],
  [65, 140, 6.6],
  [61, 130, 5.8],
  [66, 123, 5],
];
/** A leg is two of them, on the viewer's right; in profile a little further back. */
export const OUTER: Spine = [
  [109, 152, 8.6],
  [118, 167, 8],
  [130, 176, 7],
  [141, 173, 6],
  [142, 164, 5],
];
export const INNER: Spine = [
  [104, 154, 8],
  [106, 168, 7.8],
  [111, 177.6, 7],
  [120, 177, 5.6],
];
/** The one it holds behind itself, curled like a question mark. */
export const CURL: Spine = [
  [114, 146, 8],
  [134, 154, 8.4],
  [154, 148, 8],
  [165, 130, 7.4],
  [163, 111, 6.6],
  [151, 103, 5.8],
  [144, 111, 4.8],
];
/** From behind: out of the middle of its back, and past there the same one. */
export const CURL_BEHIND: Spine = [
  [103, 149, 5],
  [109, 150, 6.2],
  [118, 151.8, 7.6],
  ...CURL.slice(1),
];
/** Out of a costume: lower at its root, so the hem lies over it. */
export const CURL_UNDER_CLOTH: Spine = [
  [97, 146, 5],
  [108, 151.4, 6.6],
  [121, 156, 8.2],
  ...CURL.slice(1),
];
/** That one on its bare back: its skin is the back's, with no line between. */
const curlBehind = (k: Kit, t: Tones) => {
  const [x, y, r] = CURL.at(-1)!;
  const lit = k.linear(
      "curlLit",
      [0, 97, 0, 134],
      [
        [0, t.fur.coat],
        [1, t.fur.coat, 0],
      ],
    ),
    deep = k.linear(
      "curlDeep",
      [122, 140, 140, 164],
      [
        [0, t.fur.deep, 0],
        [1, t.fur.deep, 0.8],
      ],
    );
  return (
    grownBehind(
      k,
      CURL_BEHIND,
      { fur: t.p.mid, ink: t.fur.ink, dark: t.p.dark },
      (shape) =>
        flat(shape, lit) +
        flat(shape, deep) +
        roundedBehind(CURL_BEHIND, CURL[0][2], t.p.dark) +
        suckersOn(t, CURL, -1, 6),
      { soft: 5 },
    ) + mark(dot(x, y, r, r, "none"), "tip")
  );
};

// ----------------------------------------------------------------------- Head
export const MANTLE = {
  front:
    "M100 38Q128 40 138 60Q145 76 143 95Q141 110 128 118Q116 124 100 124Q84 124 72 118Q59 110 57 95Q55 76 62 60Q72 40 100 38Z",
  side: "M104 38Q132 41 141 62Q148 80 141 100Q134 114 122 119Q110 124 95 123.6Q77 123 66 116Q56 108 55.6 95Q56 74 70 57Q84 41 103 38Z",
};
const ring = (t: Tones, x: number, y: number, r: number) =>
  oval(x, y, r, r * 0.86, t.p.glow, ` stroke="none" opacity=".3"`) +
  `<ellipse cx="${x}" cy="${y}" rx="${r * 0.72}" ry="${(r * 0.6).toFixed(2)}" fill="none" stroke="${t.p.glow}" stroke-width="${(r * 0.36).toFixed(2)}"/>` +
  dot(x, y, r * 0.22, r * 0.2, t.sucker);
const rings = (
  t: Tones,
  places: readonly (readonly [number, number, number])[],
) => places.map(([x, y, r]) => ring(t, x, y, r)).join("");
/** The cloth mask: a band with folds and a stitched hem. */
const mask = (k: Kit, t: Tones, d: string, folds: string, hem: string) =>
  wornCloth(
    path(
      d,
      k.linear(
        "mask",
        [0, 80, 0, 106],
        [
          [0, t.clothLit],
          [0.4, t.cloth],
          [1, t.cloth],
        ],
      ),
      ' stroke-width="1.8"',
    ) +
      line(folds, t.clothLit, 2.2, 0.9) +
      line(hem, t.stitch, 1.5, 0.75).replace(
        "<path ",
        '<path stroke-dasharray="4 3.6" ',
      ),
  );
/** The knot with its two loose ends, blown to the viewer's left. */
const knot = (t: Tones, x: number, y: number) =>
  wornCloth(
    path(
      `M${x + 4} ${y - 1}Q${x - 6} ${y - 12} ${x - 15} ${y - 10}Q${x - 12} ${y - 5} ${x - 15} ${y}Q${x - 6} ${y - 1} ${x + 4} ${y + 2}Z`,
      t.clothLit,
      ' stroke-width="1.8"',
    ) +
      path(
        `M${x + 4} ${y}Q${x - 6} ${y + 3} ${x - 12} ${y + 13}Q${x - 6} ${y + 11} ${x - 2} ${y + 15}Q${x + 1} ${y + 7} ${x + 5} ${y + 3}Z`,
        t.cloth,
        ' stroke-width="1.8"',
      ),
  );
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up")
    return (
      headFrom(
        k,
        t.fur,
        MANTLE.front,
        [100, 82],
        rings(t, [
          [100, 60, 7],
          [82, 67, 5.4],
          [118, 67, 5.4],
          [70, 77, 4],
          [130, 77, 4],
          [100, 74, 3.4],
        ]),
      ) +
      mask(
        k,
        t,
        "M57.4 88Q100 101 142.6 88L142 103Q100 116 58 103Z",
        "M66 94Q80 98 92 100M108 100Q122 98 134 94",
        "M61 101Q100 113 139 101",
      ) +
      // Tied at the side its ends blow out of in front.
      mirroredPathArt(knot(t, 60, 96)) +
      wornCloth(oval(134.5, 97, 7.4, 7, t.clothLit, ' stroke-width="1.8"')) +
      line("M130.6 95Q134.4 92.6 138 95.4", t.stitch, 1.6, 0.9)
    );
  const side = dir === "left";
  return (
    (side ? "" : knot(t, 57, 92)) +
    headFrom(
      k,
      t.fur,
      side ? MANTLE.side : MANTLE.front,
      [side ? 98 : 100, 82],
      rings(
        t,
        side
          ? [
              [100, 58, 5.4],
              [119, 66, 6.6],
              [131, 80, 4.4],
              [111, 76, 3.2],
            ]
          : [
              [84, 60, 4.8],
              [117, 55, 6],
              [131, 71, 4],
              [104, 68, 3],
            ],
      ) +
        blush(
          k,
          side
            ? [[92, 110]]
            : [
                [70, 110],
                [130, 110],
              ],
          t.p.glow,
          [9, 5.4],
        ),
    ) +
    (side
      ? mask(
          k,
          t,
          "M56 87Q84 79 112 86Q128 88 142.4 84L141 99Q126 104 110 102Q84 95 56.4 103Z",
          "M118 92Q128 93 138 90M121 98Q129 99 137 96",
          "M60 99.6Q84 92.6 110 99.4Q126 101 138 97",
        ) + knotSide(t)
      : mask(
          k,
          t,
          "M57 86Q100 73 143 86L143 104Q100 92 57 104Z",
          "M62 89Q66 92 70 92.6M138 89Q134 92 130 92.6",
          "M60 101Q100 88.8 140 101",
        )) +
    smiling(
      line(
        side ? "M62 110.6Q69 116 77 109.6" : "M91 110Q99 117 109 108.4",
        t.p.dark,
        2.5,
      ),
      [side ? 69.4 : 100, 112, 8.6],
      t.p.dark,
    )
  );
};
/** The same knot in profile, behind its head. */
const knotSide = (t: Tones) => mirroredPathArt(knot(t, 60, 92));
const mirroredPathArt = (art: string) =>
  art.replace(/ d="([^"]*)"/g, (_, d) => ` d="${mirroredPath(d)}"`);
/** An eye that glows under a heavy lid: it has a plan. */
const slyEye = (
  k: Kit,
  t: Tones,
  { brow, feeling, glint, lidded, mood }: RedesignContext,
  x: number,
) => {
  const halo = lampLight(k, `halo${x}`, t.p.glow, [x, 94, 15], 0.75);
  const told = isStoryMood(mood);
  if (!told && mood !== "normal" && mood !== "focus")
    return halo + feeling(x, 8, 9, t.p.glow);
  const lid = mood === "focus" ? 91.4 : 89.4;
  // The eye is cut along the lid, so the mask shows over it, its light whole.
  const edge = (out: number, y: number) =>
    `M${x - out} ${y}Q${x} ${y - 6} ${x + out} ${y}`;
  const ball =
    dot(
      x,
      95,
      9,
      9.6,
      k.linear(
        `iris${x}`,
        [0, 88, 0, 105],
        [
          [0, mixHex(t.p.glow, t.p.dark, 0.35)],
          [0.5, t.p.glow],
          [1, mixHex(t.p.glow, "#ffffff", 0.55)],
        ],
      ),
    ) +
    dot(x, 96, 3.8, 5, t.p.dark, 0.85) +
    glint(x, 95, 9, 9.6, dot(x - 3.2, 93, 2.9, 2.8, "#ffffff")) +
    dot(x + 3.4, 99, 1.4, 1.4, "#ffffff", 0.9);
  // In the story it forgets to be sly: a whole eye under that face's lid.
  if (told) return halo + lidded(ball, x, 9, 9.6, t.p.glow);
  return (
    halo +
    k.cut(ball, `${edge(11, lid + 2)}V108H${x - 11}Z`) +
    line(edge(9.6, lid + 2.4), t.p.glow, 1.9) +
    (mood === "focus" ? brow(x, 6.6, 9.5, t.p.glow) : "")
  );
};

export const shadopusPolished: Redesign = {
  palette: {
    light: "#efe4ff",
    mid: "#7f60f5",
    dark: "#221650",
    glow: "#ff74d4",
    accent: "#1a1136",
  },
  ...FLIPPERS,
  lowBrow: 3.2,
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  pivots: jointsOf({
    arm: [115, 125],
    leg: [110, 152],
    tail: [114, 146],
    side: { arm: [108, 126], farArm: [94, 126] },
    backTail: [106, 161],
  }),
  castHand: {
    down: { part: "armR", at: [151, 126] },
    left: { part: "armR", at: [78, 134] },
    up: { part: "armR", at: [151, 126] },
  },
  groundDrop: 11.6,
  draw(ctx) {
    const { dir, prefix, palette, sleeve, sleeveless, skin, across } = ctx,
      k = definitions(prefix),
      t = tonesOf(palette),
      side = dir === "left",
      back = dir === "up";
    const bareBack = back && !coversRoot("shadopus", skin);
    const { body } = bodyOf(k, dir, {
      fur: t.fur,
      belly: t.belly,
      marks: bareBack ? { up: backTicks(t.fur.deep, true) } : {},
    });
    const look = (x: number) => slyEye(k, t, ctx, x);
    const at = side ? (s: Spine) => moved(s, 2) : (s: Spine) => s;
    const leg = (name: string, turn: (s: Spine) => Spine, out: 1 | -1) =>
      tentacle(k, t, `${name}o`, at(turn(OUTER)), out, 4) +
      tentacle(k, t, `${name}i`, at(turn(INNER)), out, 3);
    const same = (s: Spine) => s;
    const arm = (name: "armL" | "armR", spine: Spine, out: 1 | -1) => {
      const grows = back ? ARM_ROOT_BEHIND : ARM_ROOT,
        [root, tone] =
          name === "armR"
            ? [grows, shoulderTone]
            : [{ ...flipRoot(grows), fades: LIT_FADE }, litShoulderTone];
      const bare = tentacle(
        k,
        t,
        name,
        spine,
        out,
        4,
        side || across
          ? {}
          : sleeveless
            ? { armhole: sleeveless }
            : { root: { ...root, tone: tone(t.fur) } },
      );
      if (!sleeve) return bare;
      const lies = !side ? "grown" : name === "armL" ? "behind" : "across";
      return (
        pastHem(k, bare, spine) +
        spineSleeve(k, sleeve, spine, `${name}Sleeve`, { lies })
      );
    };
    return {
      layers: {
        body,
        legL: leg("legL", flip, 1),
        legR: leg("legR", same, -1),
        armL: arm("armL", side ? FAR_REACH : flip(REACH), 1),
        armR: arm("armR", side ? NEAR_REACH : REACH, side ? 1 : -1),
        tail: bareBack
          ? curlBehind(k, t)
          : tentacle(k, t, "curl", back ? CURL_UNDER_CLOTH : CURL, -1, 6, {
              own: CURL,
            }),
        head: head(k, t, dir),
        ears: "",
        eyes: back ? "" : side ? look(79) : look(81) + look(119),
      },
      defs: k.take(),
    };
  },
};
