import { smiling } from "../../art/mouths";
import { backMark } from "../back-mark";
import { CHAMPION_OUTLINE } from "../../art-outline";
import { mixHex } from "../../champion-markings";
import {
  definitions,
  dot,
  flat,
  group,
  inTheAir,
  line,
  mirrored,
  onItsSide,
  path,
  swelling,
  taper,
  type Pt,
} from "../kit";
import { earsInProfile } from "../near-ear";
import type {
  Layers,
  Redesign,
  RedesignContext,
  RedesignView,
} from "../registry";
import { furOf, headOf, HEADS } from "./base";
import { blush, comingOut, lampLight, underHead, type Kit } from "./soft";
import { jointsOf } from "./joints";
import { FLIPPERS } from "./limb-motion";
import { stitched } from "./sleeve";

/**
 * Glacelle, polished: the sea angel with a warm heart. The ice it is made of
 * is clear enough to see the heart shine through, from behind too.
 */
const BLUSH = "#ff8fb0";
const RING = "#43c6ff";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = ({ palette: p, solid }: RedesignContext) => ({
  p,
  fur: furOf(p, 0.42),
  frost: mixHex(p.light, "#ffffff", 0.6),
  warm: p.glow,
  ember: mixHex(p.glow, "#d8451f", 0.45),
  /** How much of the ice is there: all of it under armor. */
  ice: (alpha: number) => (solid ? "" : ` fill-opacity="${alpha}"`),
});

// ----------------------------------------------------------------------- Snow
/** A six-armed snow crystal. */
const flake = (x: number, y: number, r: number, color = "#ffffff") => {
  const arms = [0, 60, 120, 180, 240, 300]
    .map((a) => {
      const at = (turn: number, reach: number) => {
        const rad = ((a + turn) * Math.PI) / 180;
        return `${(x + Math.sin(rad) * reach).toFixed(1)} ${(y - Math.cos(rad) * reach).toFixed(1)}`;
      };
      return `M${x} ${y}L${at(0, r)}M${at(-26, r * 0.86)}L${at(0, r * 0.5)}L${at(26, r * 0.86)}`;
    })
    .join("");
  return line(arms, color, Math.max(1.1, r * 0.17), 0.95);
};

// ---------------------------------------------------------------------- Horns
const HORN = "M69 72Q61 48 65 27Q66 22 70 26Q83 42 88 60";
/** An ice horn with a warm root, on the viewer's left. */
const horn = (k: Kit, t: Tones, name: string) =>
  k.form(
    `${HORN}Z`,
    k.linear(
      name,
      [78, 62, 68, 26],
      [
        [0, t.ember],
        [0.3, t.warm],
        [0.65, mixHex(t.warm, t.p.light, 0.45)],
        [1, t.frost],
      ],
    ),
    flat("M68 24Q77 42 79 70H100V20Z", t.ember, 0.28) +
      line("M70 34Q69 46 75 60", "#ffffff", 3, 0.85),
    { outline: HORN },
  );
/** Side on, where the near one stands. */
const NEAR = "translate(190 1) scale(-1 1)";
const horns = (k: Kit, t: Tones, side: boolean, inFront: boolean): Layers =>
  side
    ? earsInProfile(
        k,
        group(horn(k, t, "hornN"), "translate(14 1)"),
        {
          art: group(horn(k, t, "hornF"), NEAR),
          shape: `<path d="${HORN}Z" transform="${NEAR}"/>`,
        },
        HEADS.round,
        inFront,
      )
    : { earFar: horn(k, t, "hornL") + mirrored(horn(k, t, "hornR")) };

// ----------------------------------------------------------------------- Head
const head = (k: Kit, t: Tones, dir: RedesignView, skin: string | null) => {
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      lampLight(k, "warmth", t.warm, [100, 126, 30], 0.5) +
        backMark("snowflake", flake(100, 88, 15, t.frost), skin),
    );
  const side = dir === "left";
  const frost = (x: number, y: number) => flake(x, y, 4);
  const smile = side ? 65 : 100;
  return (
    headOf(
      k,
      t.fur,
      side ? "round" : "front",
      dot(side ? 72 : 100, 114, 28, 12, t.frost, 0.6) +
        lampLight(k, "warmth", t.warm, [side ? 90 : 100, 130, 26], 0.45) +
        blush(
          k,
          side
            ? [[99, 107]]
            : [
                [67, 107],
                [133, 107],
              ],
          BLUSH,
          [10, 6.4],
        ),
    ) +
    (side ? frost(112, 104) : frost(68, 114) + frost(132, 114)) +
    smiling(
      line(
        `M${smile - 5} 107.4Q${smile} 112.6 ${smile + 5} 107.4`,
        t.p.dark,
        2.2,
      ),
      [smile, 108.6, 6.4],
      t.p.dark,
    )
  );
};
/** A cap of fresh snow. */
const snowcap = (k: Kit, t: Tones) =>
  k.form(
    "M83 61Q83 54 91 53.5Q95 48.6 102 50Q110 48.6 112 54Q118 55 117 60.6Q115 65 111 61.6Q108 68 104 63Q99 60.4 96 65Q92 67 90.4 62Q86 65 83 61Z",
    k.linear(
      "snow",
      [0, 47, 0, 70],
      [
        [0, "#ffffff"],
        [0.6, "#ffffff"],
        [1, mixHex(t.p.light, t.p.mid, 0.55)],
      ],
    ),
    "",
  );

// ---------------------------------------------------------------------- Body
const BODY = {
  front:
    "M73 119Q100 110 127 119Q136 144 119 163Q107 174 102 184.2Q100 187.2 98 184.2Q93 174 81 163Q64 144 73 119Z",
  side: "M78 119Q100 110 121 119Q130 144 117 163Q108 174 105 184.2Q103 187.2 101 184.2Q94 175 84 164Q68 146 78 119Z",
};
/** The heart, a small ember shining through the ice. */
const heart = (k: Kit, t: Tones, x: number, strength: number) =>
  flat(
    `M${x} 152.6Q${x - 13} 144 ${x - 10.6} 136Q${x - 7} 129.6 ${x} 135.4Q${x + 7} 129.6 ${x + 10.6} 136Q${x + 13} 144 ${x} 152.6Z`,
    k.radial(
      "heart",
      [x - 2, 138, 15],
      [
        [0, "#fff1d8"],
        [0.4, t.warm],
        [1, t.ember],
      ],
    ),
    strength,
  );
/** Its light in the ice around it. */
const heartLight = (k: Kit, t: Tones, x: number, strength: number) =>
  lampLight(k, "heartlight", t.warm, [x, 141, 26], strength);
const body = (k: Kit, t: Tones, dir: RedesignView, skin: string | null) => {
  const side = dir === "left",
    back = dir === "up";
  return k.form(
    side ? BODY.side : BODY.front,
    k.linear(
      "ice",
      [84, 114, 114, 186],
      [
        [0, t.fur.lit],
        [0.4, t.fur.coat],
        [0.75, t.p.mid],
        [1, mixHex(t.p.mid, t.p.dark, 0.3)],
      ],
    ),
    line(
      side
        ? "M84 126Q78 146 96 168M114 126Q120 148 104 172"
        : "M80 126Q74 146 92 168M120 126Q126 146 108 168",
      "#ffffff",
      3.2,
      0.6,
    ) +
      (back
        ? heartLight(k, t, 100, 0.6) +
          backMark("heart", heart(k, t, 100, 0.6), skin)
        : heartLight(k, t, side ? 92 : 100, 1) +
          heart(k, t, side ? 92 : 100, 1)) +
      line("M97 168Q99 176 100 182", "#ffffff", 2.4, 0.7) +
      underHead(k, t.fur.deep),
    { extra: t.ice(0.88) },
  );
};
const FIN =
  "M127.6 120.4Q141 106.6 156 110Q172 114 170 127Q168 134 163 135Q165 143 156 145Q153 152 143 150Q134 149.6 127 145.6";
/** Its line thins out where the fin melts into the body. */
const FIN_ROOT: readonly (readonly Pt[])[] = [
  [
    [127.6, 120.4],
    [124.4, 124],
    [121.4, 128],
  ],
  [
    [127, 145.6],
    [124, 143.8],
    [121.4, 141.8],
  ],
];
/** Along a fin, from its root to its warm edge. */
const ALONG_FIN = [122, 136, 170, 118] as const;
/**
 * Ice under a fin's root where it leaves the body's edge (`BODY.front`), as
 * solid as the rest of the fin: the fin melts away there, and the court would
 * show through.
 */
const finRoot = (k: Kit, t: Tones, name: string) =>
  path(
    `${FIN}Q131.8 134 127.6 120.4Z`,
    k.linear(
      `${name}Root`,
      [...ALONG_FIN],
      [
        [0, t.fur.coat, 0.9],
        [0.12, t.fur.coat, 0.82],
        [0.2, t.fur.coat, 0.6],
        [0.24, t.fur.coat, 0],
      ],
    ),
    ` stroke="none"${t.ice(0.86)}`,
  );
/** A fin on the viewer's right: warm at its edge, gone at its root. */
const fin = (k: Kit, t: Tones, name: string) =>
  finFan(k, t, name, `${FIN}L119 141V128Z`) +
  FIN_ROOT.map((end) => flat(taper(end, CHAMPION_OUTLINE), t.p.dark)).join("");
/** Its fan, closed at the root as `shape` has it, with no line there. */
const finFan = (k: Kit, t: Tones, name: string, shape: string, outline = FIN) =>
  k.form(
    shape,
    k.linear(
      name,
      [...ALONG_FIN],
      [
        [0, t.fur.coat, 0],
        [0.24, t.fur.coat, 0.9],
        [0.46, mixHex(t.warm, t.p.light, 0.55)],
        [1, t.warm],
      ],
    ),
    line(
      "M131 128.4Q146 118.4 163 117M132 134Q147 130.6 164 132M132 139.7Q144 141.4 155 144",
      "#ffffff",
      2.2,
      0.75,
    ) + line("M158 112Q170 116 168 127", t.ember, 2.4, 0.4),
    {
      extra: t.ice(0.86),
      // Open at the root, where it grows out of the body.
      outline,
    },
  );
/**
 * A fin that is lifted, over the torso. Its root is as solid as the body, whose
 * corner at the shoulder showed through it, and comes softly out of the ice
 * there; the line of its top starts where the body's ends, where the resting
 * one's ran down the chest.
 */
const LIFTED = {
  fan: `M137 112.4${FIN.slice(FIN.indexOf("Q141"))}L119 141V128L127.6 119.2Q131 115.6 137 112.4Z`,
  edge: "M137 112.4Q146 107.6 156 110Q172 114 170 127Q168 134 163 135Q165 143 156 145Q153 152 143 150Q134 149.6 127 145.6",
  top: [
    [138.6, 111.6],
    [137, 112.4],
    [133.6, 114.3],
    [130.4, 116.6],
    [127.6, 119.2],
  ] as readonly Pt[],
  comesOut: [
    [119, 128],
    [126.6, 130],
  ] as const,
};
const liftedFin = (k: Kit, t: Tones, name: string) =>
  comingOut(
    k,
    `${name}Lift`,
    path(
      LIFTED.fan,
      k.linear(
        `${name}Root`,
        [...ALONG_FIN],
        [
          [0, t.fur.coat],
          [0.3, t.fur.coat],
          [0.5, t.fur.coat, 0],
        ],
      ),
      ' stroke="none"',
    ) +
      finFan(k, t, name, LIFTED.fan, LIFTED.edge) +
      flat(swelling(LIFTED.top, CHAMPION_OUTLINE), t.p.dark),
    ...LIFTED.comesOut,
  ) + flat(taper(FIN_ROOT[1], CHAMPION_OUTLINE), t.p.dark);
/** Where a fin comes out of a garment: from its lower line up to its upper. */
const FIN_HOLE = "M127 145.6Q122.6 133 127.6 120.4";
const FIN_OUT = `${FIN}${FIN_HOLE.replace("M", "L")}Z`;
/** A fin that ends where a garment's armhole would be, closed there by `edge`:
 *  as solid at its root as the ice it is of. */
const wholeFin = (k: Kit, t: Tones, name: string, edge: string) =>
  path(
    FIN_OUT,
    k.linear(
      `${name}Root`,
      [...ALONG_FIN],
      [
        [0, t.fur.coat],
        [0.2, t.fur.coat],
        [0.4, t.fur.coat, 0],
      ],
    ),
    ' stroke="none"',
  ) +
  finFan(k, t, name, FIN_OUT) +
  edge;
/**
 * A fin out of a garment that has no sleeve for it: it ends at the armhole in
 * a seam. Melting into the body it laid a pale film and two loose lines on the
 * cloth.
 */
const wornFin = (k: Kit, t: Tones, name: string, cloth: string) =>
  wholeFin(k, t, name, stitched(cloth, FIN_HOLE));
/** A fin whose root is at the body's edge: all but the near one in profile. */
const edgeFin = (
  k: Kit,
  t: Tones,
  name: string,
  cloth: string | null,
  { arms, across }: Pick<RedesignContext, "arms" | "across">,
) => {
  if (cloth) return wornFin(k, t, name, cloth);
  if (across)
    return wholeFin(k, t, name, line(FIN_HOLE, t.p.dark, CHAMPION_OUTLINE));
  if (arms === "raised") return liftedFin(k, t, name);
  return finRoot(k, t, name) + fin(k, t, name);
};
/** The near one in profile, over the body. */
const nearFin = (k: Kit, t: Tones, cloth: string | null) =>
  cloth ? wornFin(k, t, "near", cloth) : fin(k, t, "near");

export const glacellePolished: Redesign = {
  palette: {
    light: "#f4feff",
    mid: "#9fe3ff",
    dark: "#1f5480",
    glow: "#ff9a6b",
    accent: "#d9f6ff",
  },
  ...FLIPPERS,
  armReach: { slide: 0, length: 1 },
  raisedArms: ["down", "up"],
  raisedAsResting: "bare",
  raisedAt: 0.28,
  finArms: true,
  pivots: jointsOf({
    arm: [122, 135],
    side: { arm: [107, 137], farArm: [109, 125] },
  }),
  castHand: {
    down: { part: "armR", at: [160, 128] },
    left: { part: "armR", at: [106, 134] },
    up: { part: "armR", at: [160, 128] },
  },
  groundDrop: 12.4,
  earsBehind: true,
  draw(ctx) {
    const { dir, eye, prefix, replaced, sleeve, sleeveless } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx),
      side = dir === "left",
      back = dir === "up";
    /** What its fins come out of: they wear no sleeve. */
    const cloth = sleeve?.front ?? sleeveless;
    const look = (x: number) => eye(x, RING, 9.4, 11.4);
    return {
      layers: {
        legL: "",
        legR: "",
        tail: "",
        body: body(k, t, dir, ctx.skin),
        armL: side
          ? group(
              edgeFin(k, t, "far", cloth, { ...ctx, arms: "rest" }),
              "translate(-12 -9) rotate(-12 121 134)",
            )
          : mirrored(edgeFin(k, t, "finL", cloth, ctx)),
        armR: side
          ? group(nearFin(k, t, cloth), "translate(-15 2)")
          : edgeFin(k, t, "finR", cloth, ctx),
        wings: inTheAir(
          flake(side ? 46 : 40, side ? 134 : 98, 7) +
            flake(163, 84, 6) +
            flake(158, 160, 5) +
            flake(46, 158, 5),
        ),
        ...horns(k, t, side, ctx.nearEarInFront),
        head: head(k, t, dir, ctx.skin),
        eyes: back ? "" : side ? look(79) : look(79) + look(121),
        flame: replaced.includes("flame")
          ? ""
          : side
            ? group(snowcap(k, t), "translate(-3 0)")
            : onItsSide(snowcap(k, t), dir),
      },
      defs: k.take(),
    };
  },
};
