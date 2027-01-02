import { smiling } from "../../art/mouths";
import { mixHex } from "../../champion-markings";
import { commonMarks } from "../../skins/common-marks";
import {
  flat,
  definitions,
  dot,
  group,
  line,
  mirrored,
  oval,
  path,
} from "../kit";
import type { Redesign, RedesignView } from "../registry";
import { laidAlong } from "../back-weapon";
import { unframed } from "../frame";
import { overShoulder } from "../over-clothes";
import { TIDEFIN_WEAPON } from "./back-weapons";
import { belted, bodyOf, furOf, headOf } from "./base";
import { onBrowEdge } from "./brow-edge";
import { matte, metal } from "./materials";
import { blush, lampLight, type Kit } from "./soft";
import { HANGING } from "./limb-motion";
import { ARM_POSES } from "./arm-poses";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { castHandsWithWeapon } from "./arm-rest";
import { ownArms } from "./own-arms";
import { drawnBehind, type TailBehind } from "./tail-behind";
import { coversRoot } from "./open-backs";
import { raisedArms } from "./raised-arm";

/**
 * Tidefin, polished: the little sea corsair. Its gills fan up like coral,
 * and its tail fin is a wave with light coming through.
 */
const BLUSH = "#ff86ab";
const SHELL = "#ffdfae";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"], skin: string | null) => ({
  covered: coversRoot("tidefin", skin),
  p,
  fur: furOf(p, 0.3),
  belly: mixHex(p.light, "#ffffff", 0.35),
  coral: p.glow,
  coralDeep: commonMarks(skin).gillShade ?? mixHex(p.glow, "#a8265f", 0.5),
  coralLit: mixHex(p.glow, "#ffffff", 0.6),
});

// ---------------------------------------------------------------------- Gills
/** One long plume: a stem that droops at its tip, fringed along the top. */
const gill = (
  k: Kit,
  t: Tones,
  name: string,
  [x, y]: readonly [number, number],
  angle: number,
  length: number,
  breadth = 1,
  /** How far it runs on past its root, hidden behind the head: a sway opens no gap. */
  root = 0,
) => {
  const n = length / 46;
  const d =
    (root ? `M0 6L${-root} 4L${-root} -6L6 -9` : "M0 6Q-2 -5 6 -9") +
    "Q10 -16.5 15.5 -11Q20 -18.5 25.5 -11.5Q31 -17.5 35.5 -9.5Q41 -13 43.5 -5.5Q48.6 -2 46 3.5Q43 9 36 7Q18 12 0 6Z";
  return group(
    k.form(
      d,
      k.linear(
        name,
        [0, 4, 46, -4],
        [
          [0, t.coralDeep],
          [0.42, t.coral],
          [1, t.coralLit],
        ],
      ),
      line("M2 3Q24 1 42 3", t.coralDeep, 2.4, 0.5) +
        line(
          "M11 1.6Q12 -5 15.5 -8M22 1Q22.6 -5 25.5 -8.4M32 1.4Q32.6 -4 35.5 -6.4",
          t.coralDeep,
          1.7,
          0.42,
        ) +
        line("M5 -5Q9 -12 13 -9.4M38 -8Q41 -8 41.6 -4", "#ffffff", 2, 0.7),
      { kind: "lobe" },
    ),
    `translate(${x} ${y}) rotate(${angle}) scale(${n.toFixed(2)} ${(n * breadth).toFixed(2)})`,
  );
};
/** The top gill stands behind the head, so a hat sits over its root. */
const topGill = (k: Kit, t: Tones, x: number, name: string) =>
  gill(k, t, `${name}0`, [x - 19, 69], -29, 44);
/** The two lower gills, rooted on the cheek's edge. */
const lowGills = (k: Kit, t: Tones, x: number, name: string) =>
  gill(k, t, `${name}2`, [x - 9, 108.4], 24, 28) +
  gill(k, t, `${name}1`, [x - 5, 96.2], 5, 23);
/**
 * All three from the front and the back: behind the head, its outline over
 * their roots, so that nothing lies on the face.
 */
const allGills = (k: Kit, t: Tones, x: number, name: string) =>
  gill(k, t, `${name}2`, [x - 4, 105], 24, 27, 1.2, 16) +
  gill(k, t, `${name}1`, [x - 1, 89], -5, 22, 1.3, 16) +
  topGill(k, t, x, name);

// --------------------------------------------------------------- Corsair gear
const BAND = {
  down: "M61.4 73Q100 51 138.6 73L141.4 82.6Q100 62 58.6 82.6Z",
  left: "M68 66.2Q100 61 135 74L138 83.6Q101 71.4 60.4 76.4Z",
};
/** A scallop shell, ribbed. */
const shell = (k: Kit, t: Tones, x: number, y: number) =>
  path(
    `M${x - 4} ${y + 7}Q${x - 12} ${y + 1} ${x - 10} ${y - 5}Q${x - 6} ${y - 10} ${x} ${y - 10.4}Q${x + 6} ${y - 10} ${x + 10} ${y - 5}Q${x + 12} ${y + 1} ${x + 4} ${y + 7}Q${x} ${y + 9.4} ${x - 4} ${y + 7}Z`,
    k.radial(
      `shell${x}`,
      [x - 2, y - 6, 16],
      [
        [0, "#fffaf0"],
        [0.5, SHELL],
        [1, "#e59a78"],
      ],
    ),
    ' stroke-width="1.8"',
  ) +
  line(
    `M${x} ${y + 5}V${y - 7}M${x - 2} ${y + 5}L${x - 6} ${y - 5}M${x + 2} ${y + 5}L${x + 6} ${y - 5}`,
    "#c06a52",
    1.4,
    0.6,
  );
/** The same shell edge on: its cup bulges out from the band. */
const shellOnEdge = (k: Kit) =>
  onBrowEdge(
    path(
      "M3 7.4Q-1.4 9 -4 5.6Q-9.4 1 -8 -5.4Q-5.4 -12 1 -12Q6.4 -11 6 -4Q5.6 3 3 7.4Z",
      k.radial(
        "shell-side",
        [-3, -7, 17],
        [
          [0, "#fffaf0"],
          [0.5, SHELL],
          [1, "#e59a78"],
        ],
      ),
      ' stroke-width="1.8"',
    ) +
      line(
        "M0 4.6Q-5 0 -4.6 -6.4M1 4.4Q-1.4 -2 0 -8.6M2 4.4Q3.4 -1 3.4 -6.4",
        "#c06a52",
        1.4,
        0.6,
      ),
  );
/**
 * In profile the knot's tails stream back between the gills, so that no gill
 * lies over them (owner, 22 Dec).
 */
const streaming = (cloth: string) =>
  `<g data-ribbon="">${
    path(
      "M137 78Q145 79 152 86.5Q145.5 89 140.5 85.6Q137 83 135.6 80.4Z",
      cloth,
    ) +
    path(
      "M137 76Q145 67.6 155 69.4Q153.4 75 148 77.8Q142 80 137 79.6Z",
      cloth,
    ) +
    oval(136, 78.4, 5, 4.4, cloth)
  }</g>`;
/** The bandana; its knot and two tails hang behind. */
const bandana = (k: Kit, t: Tones, dir: RedesignView) => {
  const cloth = matte(k, "cloth", [0, 62, 0, 92], t.p.accent, "#0b1130");
  const hem = (d: string) =>
    line(d, mixHex(t.p.accent, "#a9c4ff", 0.6), 1.5, 0.75);
  const tails = (x: number, y: number) =>
    path(
      `M${x} ${y}Q${x - 14} ${y + 8} ${x - 17} ${y + 25}Q${x - 8} ${y + 24} ${x - 4} ${y + 18}Q${x + 1} ${y + 10} ${x + 2} ${y + 2}Z`,
      cloth,
    ) +
    path(
      `M${x} ${y}Q${x + 13} ${y + 6} ${x + 20} ${y + 20}Q${x + 11} ${y + 22} ${x + 5} ${y + 17}Q${x - 1} ${y + 10} ${x - 2} ${y + 2}Z`,
      cloth,
    ) +
    oval(x, y, 6.4, 5.4, cloth);
  if (dir === "left")
    return (
      path(BAND.left, cloth) +
      hem("M65 71.2Q100 66 134.6 79.4") +
      streaming(cloth) +
      shellOnEdge(k)
    );
  if (dir === "up")
    return (
      path(BAND.down, cloth) +
      hem("M61.6 78.4Q100 57.4 138.4 78.4") +
      tails(100, 69)
    );
  return (
    path(BAND.down, cloth) +
    hem("M61.6 78.4Q100 57.4 138.4 78.4") +
    shell(k, t, 100, 63)
  );
};
/** The sash's gold clasp, edge on in profile. */
const sashClasp = (k: Kit, t: Tones, x: number, rx: number) =>
  oval(
    x,
    rx < 5 ? 152.6 : 157.4,
    rx,
    5,
    metal(
      k,
      "clasp",
      [x - Math.min(rx, 5), 152, x + Math.min(rx, 5), 162],
      "#f3c15a",
      t.p.dark,
    ),
    ' stroke-width="1.7"',
  );
const sash = (k: Kit, t: Tones, dir: RedesignView) => {
  const cloth = matte(k, "sash", [0, 142, 0, 168], t.p.accent, "#0b1130");
  const belt = path(
    dir === "left"
      ? "M75 148Q100 158 128 147L127 156Q100 167 77 157Z"
      : "M72 148Q100 158 128 148L127 157Q100 167 73 157Z",
    cloth,
  );
  if (dir === "up") return belt;
  if (dir === "left") return belt + sashClasp(k, t, 77, 2.8);
  return (
    path("M119 154Q132 158 137 170Q126 173 116 160Z", cloth) +
    belt +
    sashClasp(k, t, 100, 5.6)
  );
};
/** The coral fin-blade: a ribbed fin set in a shell-gold guard, on a grip. */
const blade = (k: Kit, t: Tones) => {
  const d =
    "M137 149Q133 124 146 104Q152 95 162 90Q163 102 160 108Q168 112 164 119Q168 126 160 130Q158 142 149 151Z";
  const grip =
    line("M142 153V170", t.p.dark, 7.6) +
    line("M142 153V169", t.p.accent, 4.4) +
    dot(142, 171, 3.4, 3.2, t.p.dark) +
    dot(142, 171, 2.2, 2, "#f3c15a");
  return (
    grip +
    path(
      d,
      k.linear(
        "blade",
        [138, 140, 166, 104],
        [
          [0, t.coralLit],
          [0.45, t.coral],
          [1, t.coralDeep],
        ],
      ),
    ) +
    line("M142 147Q141 122 158 96", "#ffffff", 3, 0.75) +
    line(
      "M146 134Q153.4 124.8 159.0 110.5M147 143Q155.1 135.8 162.4 122.1M147 122Q151.3 113.4 158.6 105.5",
      t.coralDeep,
      2,
      0.55,
    ) +
    path(
      "M131 147Q142 153 153 149L153 156Q142 160 131 154Z",
      metal(k, "guard", [131, 146, 153, 158], "#f3c15a", t.p.dark),
      ' stroke-width="1.8"',
    )
  );
};

// ----------------------------------------------------------------- Tail, head
/** The tail: a fleshy stem that opens into a rayed fin like a wave. */
const STEM =
  "M106 151Q126 156 141 145Q152 140 154 149Q154 163 136 167Q118 170 107 165Q98 158 106 151Z";
/** From behind: from the middle of its back, under the blade. */
export const TIDEFIN_BEHIND: TailBehind = {
  outer: [
    [86, 147],
    [87, 154],
    [91.6, 161],
    [99.6, 166.6],
    [110, 169.4],
    [123, 169.8],
  ],
  stays: [
    [136, 167],
    [147.6, 162],
    [153.4, 155],
    [153.4, 147.6],
    [149, 143.8],
    [141, 145],
  ],
  inner: [
    [131, 149],
    [121, 150.4],
    [113.6, 146.4],
  ],
};
/** Out of a costume: slim where it leaves the cloth, the blade over it or not. */
export const TIDEFIN_UNDER_CLOTH: TailBehind = {
  outer: [
    [97.3, 158.6],
    [102.4, 162.4],
    [108.8, 165.8],
    [116, 168.2],
    [125, 169.2],
  ],
  stays: TIDEFIN_BEHIND.stays,
  inner: [
    [131, 149.4],
    [121, 152],
    [111.6, 151],
    [102.9, 147.4],
  ],
  end: [96.4, 150.8],
};
const tail = (k: Kit, t: Tones, back: boolean) => {
  const coat = (root?: number) =>
    k.linear(
      "stem",
      [0, 142, 0, 170],
      [
        [0, t.fur.coat, root],
        [0.5, t.fur.mid],
        [1, t.fur.deep],
      ],
    );
  const shine = line("M112 154Q130 157 144 148", "#ffffff", 3, 0.6);
  const stem = () =>
    back
      ? drawnBehind(
          k,
          t.covered ? TIDEFIN_UNDER_CLOTH : TIDEFIN_BEHIND,
          {
            fur: t.fur.mid,
            ink: t.fur.ink,
            dark: t.p.dark,
            covered: t.covered,
          },
          (shape) =>
            flat(shape, coat(0)) +
            line("M118 157Q132 157 144 148", "#ffffff", 3, 0.6),
        )
      : k.form(STEM, coat(), shine);
  const fin =
    "M142 158Q138 136 152 122Q162 112 170 104Q178 109 177 118Q184 120 180 132Q184 138 176 146Q166 164 142 162Z";
  return (
    k.form(
      fin,
      k.linear(
        "fin",
        [144, 158, 178, 100],
        [
          [0, t.p.mid],
          [0.55, mixHex(t.p.mid, t.p.light, 0.55)],
          [1, "#f2feff"],
        ],
      ),
      line(
        "M146 154Q154 128 172 104M148 157Q166 142 177 119M148 160Q168 154 180 133",
        mixHex(t.p.mid, t.p.dark, 0.35),
        2.4,
        0.6,
      ) +
        line("M152 134Q160 120 171 108", "#ffffff", 2.4, 0.7) +
        dot(159, 142, 2.6, 2.6, "#ffffff", 0.85) +
        dot(166, 129, 2, 2, "#ffffff", 0.85),
    ) + stem()
  );
};
const smile = (t: Tones, x: number, half: number) =>
  smiling(
    line(`M${x - half} 106Q${x} 115.6 ${x + half} 106`, t.p.dark, 2.3),
    [x, 108.6, half * 0.8],
    t.p.dark,
  );
const freckles = (t: Tones, x: number, out: number) =>
  [
    [0, 0, 2.4],
    [6 * out, -4, 1.8],
    [6.4 * out, 3, 1.5],
  ]
    .map(([dx, dy, r]) => dot(x + dx, 78 + dy + 17, r, r, t.p.light, 0.9))
    .join("");
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  const pale = (x: number) => dot(x, 116, 30, 13, t.belly, 0.75);
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      freckles(t, 122, 1) +
        freckles(t, 78, -1) +
        lampLight(k, "water", t.p.light, [100, 122, 34], 0.5),
    );
  if (dir === "left")
    return (
      headOf(
        k,
        t.fur,
        "round",
        pale(72) +
          freckles(t, 113, 1) +
          blush(k, [[99, 107]], BLUSH, [10, 6.4]),
      ) + smile(t, 65.5, 7)
    );
  return (
    headOf(
      k,
      t.fur,
      "front",
      pale(100) +
        blush(
          k,
          [
            [73, 109],
            [127, 109],
          ],
          BLUSH,
          [10, 6.4],
        ),
    ) + smile(t, 100, 10)
  );
};

/** The blade as it is drawn: from the middle of its grip to its tip. */
const BLADE = { grip: [142, 165], tip: [162, 90] } as const;
/** The strap that carries it, across the torso and under the arms. */
const STRAP = {
  down: "M126 112Q104 136 66 150",
  left: "M100 108Q93 131 68 144",
  up: "M74 108Q100 134 138 150",
} satisfies Record<RedesignView, string>;
/** Where its end over the shoulder begins, from the front. */
const STRAP_FOOT = 133;
const buckle = (k: Kit, t: Tones) =>
  path(
    "M94.7 131.3L102.2 126.6L107.3 134.7L99.8 139.4Z",
    metal(k, "buckle", [95, 128, 107, 138], "#f3c15a", t.p.dark),
    ' stroke-width="1.8"',
  ) + line("M99.7 131L102.3 135", t.p.dark, 1.8);
/** It goes with the blade when a skin takes that off. */
const strap = (k: Kit, t: Tones, dir: RedesignView) => {
  const whole = `<g data-held="1">${
    line(STRAP[dir], t.p.dark, 8.6) +
    line(STRAP[dir], t.p.accent, 5) +
    (dir === "down" ? buckle(k, t) : "")
  }</g>`;
  return dir === "down" ? overShoulder(k, whole, STRAP_FOOT) : whole;
};
/**
 * The blade on the back, in the body's own units, its handle rising. From
 * behind it is the front's picture mirrored, which the rig then shows for
 * both (animation/mirrored-art.ts).
 */
const wornBlade = (k: Kit, t: Tones, dir: RedesignView): string => {
  if (dir === "up") return mirrored(wornBlade(k, t, "down"));
  const { grip, tip } = TIDEFIN_WEAPON.worn[dir];
  return laidAlong(`<g data-held="1">${blade(k, t)}</g>`, BLADE, {
    grip: unframed(grip),
    tip: unframed(tip),
  });
};

export const tidefinPolished: Redesign = {
  overBrow: "always",
  palette: {
    light: "#dcfbff",
    mid: "#45cbdf",
    dark: "#123e58",
    glow: "#ff86b0",
    accent: "#27386f",
  },
  ...ownArms(ARM_POSES.tidefin, HANGING, {
    // From behind it turns where the hem over its root ends.
    backTail: [101, 162],
  }),
  // It has none: what a costume has on its back never stretches as it strikes.
  wingSpread: 1,
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  backWeapon: TIDEFIN_WEAPON,
  castHand: castHandsWithWeapon(ARM_POSES.tidefin),
  crestStretch: 1.06,
  lowLid: 3,
  groundDrop: 5.2,
  draw({
    dir,
    eye,
    prefix,
    palette,
    skin,
    replaced,
    arms,
    sleeve,
    sleeveless,
    across,
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette, skin),
      side = dir === "left",
      back = dir === "up";
    const pair = (gills: typeof topGill) =>
      gills(k, t, 138, "r") + mirrored(gills(k, t, 138, "l"));
    const look = (x: number) => eye(x, "#7cf6ff", 9, 10.6);
    return {
      layers: {
        ...belted(
          bodyOf(k, dir, {
            fur: t.fur,
            belly: t.belly,
            sleeve,
            sleeveless,
            rest: ARM_POSES.tidefin,
            slung: strap(k, t, dir),
            marks: {
              up: [
                [100, 126, 3],
                [90, 134, 2.4],
                [110, 134, 2.4],
                [100, 141, 2.6],
              ]
                .map(([x, y, r]) => dot(x, y, r, r, t.p.light, 0.85))
                .join(""),
            },
          }),
          sash(k, t, dir),
          { dir, replaced, armsHang: true },
        ),
        ...(arms === "raised" &&
          raisedArms(k, dir, {
            fur: t.fur,
            pad: t.belly,
            sleeve,
            sleeveless,
            across,
          })),
        backpiece: wornBlade(k, t, dir),
        tail: group(tail(k, t, back), "translate(9.6 15.6) scale(.9)"),
        earFar: side ? topGill(k, t, 128, "n") : pair(allGills),
        ears: side ? group(lowGills(k, t, 128, "n"), "translate(2 1)") : "",
        head: head(k, t, dir),
        eyes: back ? "" : side ? look(78) : look(79) + look(121),
        flame: replaced.includes("flame") ? "" : bandana(k, t, dir),
      },
      defs: k.take(),
    };
  },
};
