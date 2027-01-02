import { smiling } from "../../art/mouths";
import { backMark } from "../back-mark";
import { mark } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import { definitions, dot, flat, group, line, oval, path } from "../kit";
import { earsInProfile } from "../near-ear";
import type { Layers, Redesign, RedesignView } from "../registry";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { bodyOf, furOf, headOf, HEADS, napeTicks } from "./base";
import { matte, metal, star } from "./materials";
import { blush, lampLight, shift, type Kit } from "./soft";
import { jointsOf, UNDER_SHOULDER } from "./joints";
import { ONE_HANGS } from "./limb-motion";
import { ARM_POSES } from "./arm-poses";
import { freePawOf } from "./arm-rest";
import { carried, GRIPS } from "./mallet-grip";
import { malletInBarePaw } from "./mallet-in-paw";
import { raisedArms } from "./raised-arm";

/**
 * Astrabun, polished: the moon rabbit with its mochi mallet, and the night
 * sky it came from drawn in small stars down its back.
 */
const BLUSH = "#ff93bd";
const PINK = "#ffb9da";
const GOLD = "#f5c24a";
type Tones = ReturnType<typeof tonesOf>;
/** White where the moon lands, today's violet in the shade. */
export const moonFur = (p: Redesign["palette"]) => ({
  ...furOf(p, 0.36),
  lit: "#fffdff",
  deep: mixHex(p.mid, p.accent, 0.34),
});
const tonesOf = (p: Redesign["palette"]) => ({
  p,
  fur: moonFur(p),
  white: "#fffaff",
});

// ----------------------------------------------------------------------- Ears
const TALL = {
  edge: "M77 68Q62.4 35 70 13.6Q77 5.4 85 16Q93 37 92 64",
  inner: "M80 62Q69.2 35 74.6 19.4Q78 14.6 81.4 22Q87 39 86.6 62Z",
};
const FOLDED = {
  edge: "M109 65Q108 42 117 24Q123 12 132 16Q131 40 126 66",
  inner: "M113.6 62Q113 44 120 29Q124 23 126 27Q126 44 122 63Z",
  tip: "M116.4 26Q121 9 142 9.6Q151 10.8 147 16Q140 24.6 127.6 26Q121 27 116.4 26Z",
};
const ears = (
  k: Kit,
  t: Tones,
  dir: RedesignView,
  inFront: boolean,
): Layers => {
  const coat = k.linear(
    "ear",
    [0, 4, 0, 66],
    [
      [0, "#fffdff"],
      [0.45, t.fur.coat],
      [1, t.fur.mid],
    ],
  );
  const inside = matte(k, "inside", [0, 8, 0, 66], PINK, t.p.accent);
  const one = (edge: string, inner: string) =>
    k.form(`${edge}Z`, coat, dir === "up" ? "" : flat(inner, inside), {
      outline: edge,
      kind: "lobe",
    });
  const tall = (place: (d: string) => string) =>
    one(place(TALL.edge), place(TALL.inner));
  const folded = (place: (d: string) => string) =>
    one(place(FOLDED.edge), place(FOLDED.inner)) +
    mark(path(place(FOLDED.tip), coat), "lobe");
  if (dir === "left") {
    const place = shift(-1),
      far = tall(shift(11));
    return earsInProfile(
      k,
      far,
      { art: folded(place), shape: `<path d="${place(FOLDED.edge)}Z"/>` },
      HEADS.round,
      inFront,
    );
  }
  const both = tall(shift(0)) + folded(shift(0));
  return {
    earFar: dir === "up" ? group(both, "translate(200 0) scale(-1 1)") : both,
  };
};

// ----------------------------------------------------------------------- Head
/** Its light on the fur, kept inside the head. */
const moonlight = (k: Kit, t: Tones, x: number, y: number) =>
  lampLight(k, "moonlight", t.p.glow, [x, y, 17], 0.8);
/**
 * The crescent on its brow, one path with its own placing: Goldmend copies it
 * for its glow (skins/goldmend-heads.ts).
 */
const moon = (k: Kit, side: boolean) =>
  path(
    side
      ? // Raised, set on the brow's edge like the others' ornaments (brow-edge.ts).
        "M76.6 61.1Q69 56.9 62.8 64.6Q56.7 72.9 63.3 78.9Q63.7 72.5 68 67.9Q72.8 62.6 76.6 61.1Z"
      : "M103.4 59.3Q91.2 61 91.8 70.9Q93 81.2 105.8 81.3Q100.2 76.3 100.6 70Q100.7 62.8 103.4 59.3Z",
    k.linear("moon", side ? [71, 58, 62, 79] : [95, 59, 104, 81], [
      [0, "#fffdf0"],
      [1, GOLD],
    ]),
    ' stroke-width="1.7"',
  );
/** Pink nose, and two small teeth. */
const face = (t: Tones, x: number, tip = x) =>
  flat(
    `M${tip - 3.6} 101.6Q${tip} 99.4 ${tip + 3.6} 101.6Q${tip + 2.4} 104.8 ${tip} 105Q${tip - 2.4} 104.8 ${tip - 3.6} 101.6Z`,
    "#ff7fae",
  ) +
  smiling(
    path(
      `M${x - 2.6} 109H${x + 2.6}V112Q${x} 114 ${x - 2.6} 112Z`,
      "#ffffff",
      ' stroke-width="1"',
    ) +
      line(
        `M${x - 5.4} 107.4Q${x - 2.6} 110.6 ${x} 107.6Q${x + 2.6} 110.6 ${x + 5.4} 107.4`,
        t.p.dark,
        1.9,
      ),
    [x, 109, 6],
    t.p.dark,
  );
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up") return headOf(k, t.fur, "front", napeTicks(t.fur.deep));
  const cheek = (x: number) => dot(x, 108, 15, 11, t.white, 0.75);
  if (dir === "left")
    return (
      headOf(
        k,
        t.fur,
        "round",
        moonlight(k, t, 70, 67) +
          cheek(68) +
          blush(k, [[99, 107]], BLUSH, [10, 6.4]),
      ) + face(t, 63, 58.6)
    );
  return (
    headOf(
      k,
      t.fur,
      "front",
      moonlight(k, t, 100, 70) +
        cheek(91) +
        cheek(109) +
        blush(
          k,
          [
            [67, 107],
            [133, 107],
          ],
          BLUSH,
          [10, 6.4],
        ),
    ) + face(t, 100)
  );
};

// --------------------------------------------------------------------- Mallet
/** The two woods as the game knows them: a skin's re-forged weapon swaps them. */
const HANDLE = "#b37a45",
  HEAD = "#d29a5c";
/** The mochi mallet: a turned block bound in gold, its end grain showing. */
const mallet = (k: Kit, t: Tones) => {
  const dark = "#4f2a12";
  // Light and shade lie over the flat color, so they fit any other one.
  const turned = (
    name: string,
    span: readonly [number, number, number, number],
  ) =>
    k.linear(name, span, [
      [0, "#fff3d6", 0.6],
      [0.4, "#fff3d6", 0],
      [0.55, dark, 0],
      [1, dark, 0.5],
    ]);
  const handle = "M141 160L150 103H157L148.6 160.6Q144.6 163 141 160Z",
    block =
      "M139 76Q153 71 169 74Q173 89 169 105Q153 108 139 103Q135 89 139 76Z";
  const band = (x: number) =>
    path(
      `M${x} 73.4Q${x + 2.4} 89 ${x} 105.4L${x + 6} 105.8Q${x + 8.4} 89 ${x + 6} 73Z`,
      metal(k, `band${x}`, [0, 73, 0, 106], GOLD, t.p.dark),
      ' stroke-width="1.6"',
    );
  return {
    art:
      path(handle, HANDLE) + flat(handle, turned("grip", [141, 130, 155, 132])),
    head:
      path(block, HEAD) +
      flat(block, turned("block", [0, 72, 0, 108])) +
      line("M146 81Q155 79 164 81M145 96Q155 98.6 165 96.6", dark, 1.5, 0.35) +
      oval(169.4, 89.4, 5.6, 15.4, HEAD) +
      dot(169.4, 89.4, 4.8, 14.4, "#fff3d6", 0.5) +
      `<ellipse cx="169.4" cy="89.4" rx="3" ry="9" fill="none" stroke="${dark}" stroke-width="1.3" opacity=".45"/>` +
      band(142) +
      band(157),
  };
};
/** A small constellation, the rabbit's own, between its shoulders. */
const stars = (t: Tones) => {
  const at = [
    [82, 134],
    [94, 141],
    [106, 134],
    [117, 143],
    [111, 154],
  ] as const;
  return (
    line(`M${at.map((p) => p.join(" ")).join("L")}`, t.p.accent, 1.5, 0.5) +
    at
      .map(([x, y], i) =>
        star(x, y, i % 2 ? 4.4 : 3.4, mixHex(GOLD, "#ffffff", 0.25)),
      )
      .join("")
  );
};
/** A cotton tail in four soft puffs. */
const cotton = (k: Kit, t: Tones, x: number, y: number) =>
  path(
    `M${x - 11} ${y + 3}Q${x - 15} ${y - 6} ${x - 6} ${y - 9}Q${x} ${y - 16} ${x + 7} ${y - 9}Q${x + 15} ${y - 6} ${x + 11} ${y + 3}Q${x + 10} ${y + 11} ${x} ${y + 10}Q${x - 10} ${y + 11} ${x - 11} ${y + 3}Z`,
    k.radial(
      "cotton",
      [x - 3, y - 5, 18],
      [
        [0, "#ffffff"],
        [0.6, "#fff6ff"],
        [1, t.fur.mid],
      ],
    ),
  );

export const astrabunPolished: Redesign = {
  overBrow: "side",
  browGearSet: true,
  palette: {
    light: "#ffffff",
    mid: "#d2aeff",
    dark: "#472868",
    glow: "#ffe9a3",
    accent: "#8a5cff",
  },
  ...ONE_HANGS,
  armsUnder: true,
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  propArm: {
    front: 0.05,
    side: 0,
    swing: 0.5,
    sideRange: [0.08, 0.24],
    sideStrike: 0.09,
  },
  // As a sleeved paw holds it: a bare one has it a little nearer (GRIPS).
  propHead: { down: [151, 111], left: [44.5, 138.9], up: [151, 111] },
  propFoot: { down: [128.8, 166.3], left: [107.1, 156.2], up: [128.8, 166.3] },
  pivots: jointsOf({
    arm: UNDER_SHOULDER,
    tail: [118, 156],
    side: { tail: [122, 155] },
    backTail: [100, 156],
  }),
  freePaw: freePawOf(ARM_POSES.astrabun),
  // The paw round the handle.
  castHand: {
    down: { part: "armR", at: GRIPS.down },
    left: { part: "armR", at: GRIPS.left },
    up: { part: "armR", at: GRIPS.up },
  },
  groundDrop: 5.1,
  earsBehind: true,
  draw({
    dir,
    eye,
    prefix,
    palette,
    replaced,
    skin,
    arms,
    sleeve,
    sleeveless,
    across,
    tailoredArms,
    nearEarInFront,
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette),
      side = dir === "left",
      // Out of a sleeve the paw stays as each costume has it.
      bare = arms === "rest" && !sleeve && !tailoredArms;
    const held = {
      ...mallet(k, t),
      transform: side
        ? `${bare ? carried(dir) : ""}rotate(-6 97.6 148.4) translate(16.4 1.6) rotate(-75 82 147) translate(-66 -4)`
        : "rotate(4.8 159.3 101.1) rotate(9 141 153) translate(2 13) scale(.96)",
      ...(bare && {
        closed: (parts: { arm: string; held: string }) =>
          malletInBarePaw(k, dir, t.fur, parts),
      }),
    };
    return {
      layers: {
        ...bodyOf(k, dir, {
          sleeve,
          sleeveless,
          rest: ARM_POSES.astrabun,
          fur: t.fur,
          belly: t.white,
          held,
          marks: { up: backMark("constellation", stars(t), skin) },
        }),
        ...(arms === "raised" &&
          raisedArms(k, dir, {
            fur: t.fur,
            pad: t.white,
            sleeve,
            sleeveless,
            across,
          })),
        tail: cotton(
          k,
          t,
          side ? 131 : dir === "up" ? 100 : 129,
          side ? 155 : 158,
        ),
        ...ears(k, t, dir, nearEarInFront),
        head: head(k, t, dir),
        eyes:
          dir === "up"
            ? ""
            : side
              ? eye(78, palette.accent, 9, 11)
              : eye(79, palette.accent, 9, 11) +
                eye(121, palette.accent, 9, 11),
        flame: dir === "up" || replaced.includes("flame") ? "" : moon(k, side),
      },
      defs: k.take(),
    };
  },
};
