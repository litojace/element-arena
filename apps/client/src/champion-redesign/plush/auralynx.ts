import { smiling } from "../../art/mouths";
import { mixHex } from "../../champion-markings";
import { HEAD_MARK } from "../../art/head-mark";
import { definitions, dot, flat, group, line, mirrored, ribbon } from "../kit";
import { earsInProfile } from "../near-ear";
import type { Layers, Redesign, RedesignView } from "../registry";
import { baresWrists } from "../../skins/tailored/older-look";
import { bodyOf, collar, furOf, headOf, HEADS, napeTicks } from "./base";
import { onBrowEdge } from "./brow-edge";
import { crystal, type Spine } from "./materials";
import { blush, lampLight, type Kit } from "./soft";
import { ARM_POSES } from "./arm-poses";
import { armIn, wristOf } from "./arm-rest";
import { ownArms } from "./own-arms";
import { grownBehind, roundedBehind } from "./tail-behind";
import { coversRoot } from "./open-backs";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { HANGING_UNDER } from "./limb-motion";
import { raisedArms } from "./raised-arm";

/**
 * Auralynx, polished: the little lynx monk, with crystals that are really
 * cut. The largest one hangs between its shoulders and feeds the ring.
 */
const BLUSH = "#ff93bd";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"], skin: string | null) => ({
  covered: coversRoot("auralynx", skin),
  p,
  fur: furOf(p, 0.34),
  white: mixHex(p.light, "#ffffff", 0.5),
  /** A crystal's lit face and its deep one. */
  gem: [mixHex(p.glow, "#ffffff", 0.15), mixHex(p.mid, p.glow, 0.15)] as const,
});

// ----------------------------------------------------------------------- Ears
const EAR = {
  // Closed deep behind the head, so that a sway shows no cut.
  edge: "M63 67Q54 42 65 26Q69 22 73 27Q87 41 91 62L92 84L78 84Z",
  inner: "M70 72Q62 46 68.6 34Q80 46 84 64Z",
};
const TUFT =
  "M67 88Q53 88 47.6 96Q52 98 54 101Q47 104 46 111Q51 110.6 55 112.6Q52.6 118 56 123.4Q69 123 78 112Z";
/** The ear on the viewer's left, a crystal grown from its tip. */
const ear = (k: Kit, t: Tones, name: string, back: boolean) =>
  crystal([68, 19.8], [5.6, 10.6], t.gem, -6, 1.8, {
    kind: "tip",
    at: [0, 9, 1.05],
  }) +
  k.form(
    EAR.edge,
    k.linear(
      name,
      [0, 22, 0, 78],
      [
        [0, t.fur.lit],
        [0.4, t.fur.coat],
        [1, t.fur.mid],
      ],
    ),
    (back
      ? ""
      : flat(EAR.inner, t.white) +
        line("M74 68Q70 56 71 46M79 66Q77 56 74 48", t.fur.mid, 1.8, 0.55)) +
      flat("M50 14H90V31Q70 35 50 31Z", t.p.accent, 0.85),
    { outline: EAR.edge },
  );
/** Side on, where the near one stands. */
const NEAR = "translate(190 1) scale(-1 1)";
const ears = (
  k: Kit,
  t: Tones,
  dir: RedesignView,
  inFront: boolean,
): Layers => {
  const back = dir === "up";
  if (dir === "left")
    return earsInProfile(
      k,
      group(ear(k, t, "earN", false), "translate(14 1)"),
      {
        art: group(ear(k, t, "earF", false), NEAR),
        shape: `<path d="${EAR.edge}" transform="${NEAR}"/>`,
      },
      HEADS.muzzle,
      inFront,
    );
  return {
    earFar: ear(k, t, "earL", back) + mirrored(ear(k, t, "earR", back)),
  };
};

// ----------------------------------------------------------------------- Head
/** The ruff behind its cheeks: no part of the outline a hat is fitted to. */
const tuft = (k: Kit, t: Tones, name: string) =>
  k.form(
    TUFT,
    k.linear(
      name,
      [44, 90, 70, 118],
      [
        [0, "#ffffff"],
        [1, mixHex(t.p.light, t.p.mid, 0.4)],
      ],
    ),
    "",
  );
const ruff = (k: Kit, t: Tones, dir: RedesignView) =>
  `<g ${HEAD_MARK}>${
    dir === "left"
      ? group(tuft(k, t, "ruff"), "translate(192 0) scale(-1 1)")
      : tuft(k, t, "ruffL") + mirrored(tuft(k, t, "ruffR"))
  }</g>`;
const face = (t: Tones, x: number, tip = x) =>
  flat(
    `M${tip - 3.8} 101Q${tip} 99 ${tip + 3.8} 101Q${tip + 2.4} 104.6 ${tip} 105Q${tip - 2.4} 104.6 ${tip - 3.8} 101Z`,
    "#ff8fb4",
  ) +
  smiling(
    line(
      `M${x - 5.6} 107.6Q${x - 2.8} 111 ${x} 107.8Q${x + 2.8} 111 ${x + 5.6} 107.6`,
      t.p.dark,
      2,
    ),
    [x, 109, 6],
    t.p.dark,
  );
/** Two brush strokes each side of the brow gem. */
const brow = (t: Tones, x: number, out: number) =>
  line(
    `M${x + out * 13} 64Q${x + out * 15} 68 ${x + out * 14} 73M${x + out * 20} 66Q${x + out * 22.6} 70 ${x + out * 22} 74`,
    t.p.accent,
    2.4,
    0.5,
  );
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up") return headOf(k, t.fur, "front", napeTicks(t.fur.deep));
  const cheek = (x: number) => dot(x, 108, 14, 11, t.white, 0.8);
  if (dir === "left")
    return (
      headOf(
        k,
        t.fur,
        "muzzle",
        lampLight(k, "gemlight", t.p.glow, [68, 66, 20], 0.7) +
          brow(t, 73, 1) +
          dot(62, 110, 17, 11, t.white, 0.8) +
          blush(k, [[99, 107]], BLUSH, [10, 6.4]),
      ) + face(t, 60, 54.6)
    );
  return (
    headOf(
      k,
      t.fur,
      "front",
      lampLight(k, "gemlight", t.p.glow, [100, 66, 22], 0.7) +
        brow(t, 100, 1) +
        brow(t, 100, -1) +
        cheek(92) +
        cheek(108) +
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

// ------------------------------------------------------- Beads, crystals, ring
const bead = (t: Tones, x: number, y: number, r = 3.5) =>
  dot(x, y, r, r, t.p.accent) + dot(x - 1.1, y - 1.3, 1.1, 1.1, "#ffffff", 0.9);
const mane = (k: Kit, t: Tones, dir: RedesignView) => {
  const places =
    dir === "left"
      ? [84, 93, 102, 111, 120, 127]
      : [70, 78.5, 87, 113, 121.5, 130, ...(dir === "up" ? [95.6, 104.4] : [])];
  return (
    collar(
      k,
      dir,
      [t.white, mixHex(t.p.light, t.p.mid, 0.45)],
      places.map((x) => bead(t, x, 126 - ((x - 100) / 32) ** 2 * 6)).join(""),
    ) + // Its middle is the front edge in profile.
    (dir === "down"
      ? crystal([100, 128], [6.4, 9.4], t.gem)
      : dir === "left"
        ? crystal([72.8, 127.4], [4, 9.4], t.gem)
        : "")
  );
};
/** A cut crystal worn on the forearm, over a dark cord. */
const gauntlet = (t: Tones, [x, y]: readonly [number, number], turn: number) =>
  group(
    line("M-8 1Q0 5 8 1", t.p.accent, 4.4),
    `translate(${x} ${y}) rotate(${turn})`,
  ) + crystal([x, y], [5.8, 9.6], t.gem, turn);
/** The shards that circle it; the rig turns this layer. */
const ring = (t: Tones) => {
  const orbit = `M168 115A68 38 0 1 1 32 115A68 38 0 1 1 168 115Z`;
  const shards = [
    [-2.6, 9.5],
    [-0.5, 7.5],
    [0.9, 8.5],
    [2.4, 6.5],
  ] as const;
  return (
    line(orbit, t.p.glow, 4, 0.16) +
    line(orbit, t.p.glow, 1.6, 0.6) +
    shards
      .map(([a, h]) =>
        crystal(
          [
            +(100 + Math.cos(a) * 68).toFixed(1),
            +(115 + Math.sin(a) * 38).toFixed(1),
          ],
          [h * 0.56, h],
          t.gem,
          a * 20,
          1.6,
          { kind: "lobe" },
        ),
      )
      .join("")
  );
};
export const AURALYNX_TAIL: Spine = [
  [112, 158, 6],
  [132, 163, 7.6],
  [148, 156, 8.6],
  [154, 142, 8],
  [150, 130, 4],
];
/** From behind: thin, from just under the point of its keystone, over its feet. */
export const AURALYNX_TAIL_BEHIND: Spine = [
  [102, 162.6, 3],
  [111, 165.4, 4.6],
  [123, 166, 6.4],
  [136, 161.4, 7.8],
  [148, 152.4, 8.6],
  [153.4, 141, 8],
  [150, 130, 4],
];
const tail = (k: Kit, t: Tones, back: boolean) => {
  const coat = k.linear(
      "tail",
      [0, 126, 0, 170],
      [
        [0, t.fur.lit],
        [0.5, t.fur.mid],
        [1, t.fur.deep],
      ],
    ),
    tip =
      flat("M138 120H168V146Q154 150 138 143Z", t.p.accent) +
      line("M147 136Q147 132 149 130", "#ffffff", 2.2, 0.45);
  if (!back)
    return k.form(
      ribbon(AURALYNX_TAIL),
      coat,
      tip + line("M120 158Q134 160 143 153", "#ffffff", 2.6, 0.5),
    );
  const shade = k.linear(
    "shade",
    [106, 150, 132, 166],
    [
      [0.42, t.fur.mid, 0],
      [0.9, t.fur.mid],
    ],
  );
  return grownBehind(
    k,
    AURALYNX_TAIL_BEHIND,
    { fur: t.fur.mid, ink: t.fur.ink, dark: t.p.dark, covered: t.covered },
    (shape) =>
      flat(shape, shade) +
      roundedBehind(AURALYNX_TAIL_BEHIND, 7.6, t.p.dark) +
      tip,
    { opens: 9 },
  );
};

export const auralynxPolished: Redesign = {
  overBrow: "side",
  palette: {
    light: "#e9eeff",
    mid: "#86a4ff",
    dark: "#232d60",
    glow: "#c9f4ff",
    accent: "#262d5c",
  },
  ...ownArms(ARM_POSES.auralynx, HANGING_UNDER, {
    tail: [112, 158],
    // From behind it turns where the hem over its root ends.
    backTail: [103, 167],
  }),
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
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
    across,
    nearEarInFront,
    skin,
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette, skin),
      side = dir === "left",
      back = dir === "up";
    const look = (x: number) => eye(x, palette.glow, 9, 10.8);
    const wrist = wristOf(armIn(ARM_POSES.auralynx, dir));
    // A costume's long sleeves go over bare wrists.
    const worn = (at: readonly [number, number], turn: number) =>
      baresWrists(skin) ? "" : gauntlet(t, at, turn);
    const cuff = worn([wrist.x, wrist.y], wrist.angle);
    const build = bodyOf(k, dir, {
      fur: t.fur,
      belly: t.white,
      sleeve,
      sleeveless,
      rest: ARM_POSES.auralynx,
      onArm: {
        left: mirrored(cuff),
        right: cuff,
        side: cuff,
      },
      marks: {
        up:
          line("M78 122Q88 132 100 134Q112 132 122 122", t.p.accent, 2, 0.8) +
          lampLight(k, "keystone", t.p.glow, [100, 146, 22], 0.85) +
          crystal([100, 146], [9, 15], t.gem),
      },
    });
    // Under the mane, unless a skin wears something else there.
    if (!replaced.includes("scarf"))
      build.body = k.tucked(build.body!, { top: 120.8 });
    return {
      layers: {
        ...build,
        ...(arms === "raised" &&
          raisedArms(k, dir, {
            fur: t.fur,
            pad: t.white,
            sleeve,
            sleeveless,
            across,
            worn: worn([0, 13], 0),
            tucked: true,
          })),
        // It starts under the body; from behind it lies over it, whole.
        tail: back
          ? tail(k, t, true)
          : k.tucked(tail(k, t, false), { left: side ? 118 : 124.5 }),
        wings: ring(t),
        scarf: mane(k, t, dir),
        ...ears(k, t, dir, nearEarInFront),
        head: ruff(k, t, dir) + head(k, t, dir),
        eyes: back ? "" : side ? look(79) : look(79) + look(121),
        flame:
          back || replaced.includes("flame")
            ? ""
            : side
              ? onBrowEdge(crystal([-0.8, -1], [4.8, 11], t.gem))
              : crystal([100, 65], [7, 11], t.gem),
      },
      defs: k.take(),
    };
  },
};
