import { CHAMPION_OUTLINE } from "../../art-outline";
import { smiling } from "../../art/mouths";
import { backMark } from "../back-mark";
import { mark } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import { duskveilSleeves, nearShoulder, nearSleeve } from "../duskveil-dress";
import { openShoulder, outOfRobe, type OpenSleeve } from "../duskveil-raised";
import { lantern, litEye } from "../duskveil-light";
import {
  definitions,
  dot,
  flat,
  group,
  line,
  mirroredPath,
  path,
  swelling,
} from "../kit";
import { framed } from "../frame";
import { sided } from "../limbs";
import type { Redesign, RedesignContext, RedesignView } from "../registry";
import { metal, star } from "./materials";
import { lampLight, sheen, type Kit } from "./soft";
import { jointsOf } from "./joints";
import { WIDE_SLEEVES } from "./limb-motion";

/**
 * Duskveil, polished: the little lantern wraith. Its cloth has weight and
 * mended seams, and the lantern lights the side of it that hangs near.
 */
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"]) => ({
  p,
  lit: mixHex(p.light, p.mid, 0.35),
  coat: mixHex(p.mid, p.light, 0.2),
  shade: mixHex(p.mid, p.dark, 0.4),
  deep: mixHex(p.mid, p.dark, 0.62),
  void: mixHex(p.accent, "#000000", 0.15),
  thread: mixHex(p.glow, p.light, 0.35),
});
const cloth = (
  k: Kit,
  t: Tones,
  name: string,
  [x, y, r]: readonly [number, number, number],
) =>
  k.radial(
    name,
    [x, y, r],
    [
      [0, t.lit],
      [0.3, t.coat],
      [0.66, t.p.mid],
      [1, t.shade],
    ],
  );

// ----------------------------------------------------------------------- Hood
export const DUSKVEIL_HOOD = {
  front:
    "M55 107Q48 74 73 56Q90 44 96 23Q101 8 114 11Q122 15 116 20Q108 26 110 40Q128 50 140 67Q152 86 145 107Q142 115 138 108Q135 105 133 111Q129 119 124 113Q115 125 100 125Q85 125 76 113Q71 119 67 111Q65 105 62 108Q58 115 55 107Z",
  side: "M56 106Q48 78 66 61Q84 48 91 25Q96 9 109 11Q118 14 112 20Q104 27 109 42Q131 52 138 76Q143 98 137 111Q133 118 129 110Q126 107 123 115Q118 123 112 116Q102 126 84 125Q65 122 56 106Z",
};
/** The dark in the hood, from the front and in profile: [x, y, rx, ry]. */
export const DUSKVEIL_FACE = {
  front: [100, 94, 29, 23],
  side: [78, 94, 21, 23],
} as const;
/** The dark in the hood, its hem turned back and stitched. */
const opening = (
  k: Kit,
  t: Tones,
  [x, y, rx, ry]: readonly [number, number, number, number],
) =>
  dot(x, y, rx + 4.4, ry + 4.4, t.p.dark) +
  dot(x, y, rx + 3, ry + 3, t.coat) +
  dot(
    x,
    y,
    rx,
    ry,
    k.radial(
      "void",
      [x, y + 4, rx * 1.1],
      [
        [0, mixHex(t.void, t.p.mid, 0.24)],
        [0.75, t.void],
        [1, t.void],
      ],
    ),
  ) +
  line(
    `M${x - rx * 0.74} ${y - ry * 0.76}Q${x} ${y - ry * 1.5} ${x + rx * 0.74} ${y - ry * 0.76}`,
    "#ffffff",
    1.8,
    0.5,
  );
const hood = (k: Kit, t: Tones, dir: RedesignView, skin: string | null) => {
  const side = dir === "left",
    back = dir === "up";
  const folds = back
    ? "M97 30Q102 74 100 122M82 60Q68 84 74 112M116 60Q130 84 126 112"
    : side
      ? "M104 34Q112 74 116 114M118 56Q132 82 128 106"
      : "M103 30Q100 44 101 58M66 74Q59 90 61 104M134 74Q141 90 139 104";
  return (
    k.form(
      // Its tip leans one way: seen from behind, the other way.
      side
        ? DUSKVEIL_HOOD.side
        : back
          ? mirroredPath(DUSKVEIL_HOOD.front)
          : DUSKVEIL_HOOD.front,
      cloth(k, t, "hood", [86, 58, 74]),
      flat("M44 108Q100 146 156 106V136H44Z", t.deep, 0.4) +
        line(folds, t.deep, 2.6, 0.4) +
        // The lantern's light on the cloth that hangs near it.
        lampLight(k, "lamplight", t.p.glow, [back ? 50 : 150, 112, 34], 0.55) +
        sheen(k, "sheen", [82, 66, 15, 8], 0.65),
    ) +
    (back
      ? backMark("moon", moonPatch(t), skin)
      : opening(k, t, DUSKVEIL_FACE[side ? "side" : "front"]) +
        smiling(
          line(
            side ? "M66 108Q69 111 73.4 109" : "M95 108.6Q100 112.6 105 108.6",
            t.p.glow,
            2.2,
          ),
          [side ? 69.6 : 100, 109, 6.4],
          t.p.glow,
        ) +
        star(side ? 114 : 125, side ? 62 : 60, 5.4, t.thread))
  );
};
/** The moon on the back of the hood. */
const DUSKVEIL_MOON =
  "M104 68Q86 72 86 88Q88 105 106 106Q115 105 120 97Q106 99 101 88Q98 77 104 68Z";
/** The room round that patch, its ink and stars in it, for a print to spare. */
export const DUSKVEIL_PATCH_ROOM =
  "M106.8 65.6Q84.6 69.6 84.6 88Q86.6 106.6 106 107.6Q117 106.6 123 94.8Q107.4 97.6 102.6 87.6Q99.8 78 106.8 65.6Z" +
  "M116 75.6L122.4 82L116 88.4L109.6 82Z" +
  "M80 99.8L84.2 104L80 108.2L75.8 104Z";
/** A crescent moon and two stars, sewn on the back of the hood. */
const moonPatch = (t: Tones) =>
  path(DUSKVEIL_MOON, t.thread, ' stroke-width="1.8"') +
  line("M100 75Q92 80 92.4 89Q94 98 103 101", t.p.mid, 1.5, 0.9).replace(
    "/>",
    ' stroke-dasharray="3 3"/>',
  ) +
  star(116, 82, 5.4, t.thread) +
  star(80, 104, 3.4, t.thread);

// ----------------------------------------------------------------------- Robe
export const DUSKVEIL_ROBE = {
  front:
    "M75 116Q100 108 125 116Q135 142 144 165Q141 173 133 165Q130 177 122 177Q115 177 112 167Q107 178 100 178Q93 178 89 167Q85 177 78 176Q70 175 68 165Q60 173 56 165Q66 142 75 116Z",
  // Up under the hood, which a nod lifts off the mantle.
  side: "M80 116Q84 108 84 96H116Q116 108 119 116Q130 140 144 163Q140 171 131 165Q129 176 120 177Q112 177 109 167Q104 178 97 177Q89 177 87 166Q81 173 73 169Q70 166 72 160Q74 136 80 116Z",
};
const robe = (k: Kit, t: Tones, dir: RedesignView) => {
  const side = dir === "left";
  return k.form(
    side ? DUSKVEIL_ROBE.side : DUSKVEIL_ROBE.front,
    k.linear(
      "robe",
      [80, 112, 112, 180],
      [
        [0, t.coat],
        [0.5, t.p.mid],
        [1, t.shade],
      ],
    ),
    flat("M50 104H150V122Q100 144 50 122Z", t.deep, 0.5) +
      line(
        side
          ? "M96 126Q92 146 89 166M108 126Q112 146 109 166M118 130Q126 148 131 164"
          : "M86 128Q80 148 78 166M100 130V168M114 128Q120 148 122 166",
        t.deep,
        2.6,
        0.45,
      ) +
      line(
        side ? "M91 130Q87 146 84 160" : "M81 130Q75 148 72 160M95 132V162",
        t.lit,
        2.2,
        0.55,
      ) +
      lampLight(
        k,
        "robelight",
        t.p.glow,
        [dir === "up" ? 52 : 150, 140, 36],
        0.5,
      ) +
      (dir === "up" ? "" : patch(t, side ? 115 : 109)),
  );
};
/** A square of paler cloth where the robe was mended. */
const patch = (t: Tones, x: number) =>
  path(
    `M${x - 6} 145L${x + 5} 143.6L${x + 6.4} 154.4L${x - 4.6} 156Z`,
    t.lit,
    ' stroke-width="1.2"',
  ) +
  line(
    `M${x - 7.6} 148.4h4M${x - 7} 153h4M${x + 3} 147h4.4M${x + 3.6} 151.6h4.4`,
    t.p.dark,
    1.3,
    0.8,
  );
/** Where a sleeve starts and ends: under the mantle, or over a garment under the hood. */
const SHOULDER = {
  mantle: ["M118 119Q138 124 146 138", ""],
  hood: ["M112 112Q138 120 146 138", "Q111 125 108 112"],
} as const;
type SleeveLine = Pick<OpenSleeve, "cloth" | "edge"> & Partial<OpenSleeve>;
/** A sleeve at rest, its root cut straight where the scarf covers it. */
const resting = ([from, to]: readonly [string, string]): SleeveLine => {
  const edge = `${from}Q150 146 150 152Q142 158 129 154Q127 143 115 134${to}`;
  return { cloth: `${edge}Z`, edge };
};
const RAISED: SleeveLine = openShoulder({
  from: [128.9, 122.8],
  edge: "Q140.4 128.2 146 138Q150 146 150 152Q142 158 129 154Q127 143",
  armpit: [115, 134],
});
/** A wide sleeve with a small pale hand in it. */
const sleeve = (
  k: Kit,
  t: Tones,
  name: string,
  handX: number,
  { cloth, edge, ends = [] }: SleeveLine,
  at = (d: string) => d,
) => {
  return (
    dot(handX, 156, 7, 6.6, t.p.dark) +
    dot(handX, 156, 5.7, 5.3, mixHex(t.p.light, "#ffffff", 0.3)) +
    k.form(
      at(cloth),
      k.linear(
        name,
        [0, 118, 0, 156],
        [
          [0, t.p.mid],
          [0.55, t.coat],
          [1, t.p.mid],
        ],
      ),
      line(at("M129 151Q140 154 150 149"), t.deep, 3.4, 0.55),
      { outline: at(edge) },
    ) +
    ends
      .map((end) => flat(at(swelling(end, CHAMPION_OUTLINE)), t.p.dark))
      .join("")
  );
};
const mantle = (k: Kit, t: Tones, dir: RedesignView) => {
  const side = dir === "left";
  const d = side
    ? "M76 114Q100 124 126 114Q131 120 125 128Q100 139 78 128Q72 121 76 114Z"
    : "M68 114Q100 126 132 114Q138 121 131 128Q100 142 69 128Q62 121 68 114Z";
  return (
    k.form(
      d,
      k.linear(
        "mantle",
        [0, 114, 0, 138],
        [
          [0, t.deep],
          [0.4, mixHex(t.p.dark, t.p.mid, 0.3)],
          [1, t.p.dark],
        ],
      ),
      line(
        side ? "M78 121Q100 131 124 121" : "M70 121Q100 134 130 121",
        t.lit,
        1.8,
        0.5,
      ),
    ) +
    (dir === "up"
      ? ""
      : group(
          path(
            // In profile its middle is the mantle's front edge.
            side
              ? "M3.6 -8Q-3.8 -6 -3.6 2.4Q-3 9.6 4.4 10Q1 6.6 0.8 1Q1 -4.6 3.6 -8Z"
              : "M4 -8Q-9 -6 -8.6 3Q-6 12 5 10Q-1 7 -1.4 1Q-1 -5 4 -8Z",
            metal(k, "clasp", [-8, -8, 6, 10], t.thread, t.p.dark),
            ' stroke-width="1.7"',
          ),
          `translate(${side ? 76.6 : 100} ${side ? 126 : 131})`,
        ))
  );
};

// -------------------------------------------------------------------- Lantern
/** The crook, bent wood, with the lantern hung from its tip. */
const crook = (k: Kit, t: Tones, root: string) => {
  const d = `${root}Q153 142 157 120Q160 98 171 93Q179 91 179 99`;
  return (
    line(d, t.p.dark, 7.6) +
    mark(line(d, mixHex(t.p.dark, t.p.light, 0.3), 4.2), "seam") +
    line("M155 124Q159 101 169 95", mixHex(t.p.dark, t.p.light, 0.65), 1.6) +
    group(lantern(k, t.p, 0, 0), "translate(179 98) scale(.9)")
  );
};

export const duskveilPolished: Redesign = {
  palette: {
    light: "#e8deff",
    mid: "#9a6cf6",
    dark: "#22164a",
    glow: "#7dffe1",
    accent: "#120b26",
  },
  ...WIDE_SLEEVES,
  raisedAsResting: "worn",
  pivots: jointsOf({
    arm: [118, 126],
    tail: [140, 157],
    side: { tail: [120, 158] },
  }),
  // The hand out of its other sleeve; in profile the robe hides it.
  freePaw: { down: framed(60, 156) },
  castHand: {
    down: { part: "armR", at: [140, 157] },
    left: { part: "armR", at: [82, 157] },
    up: { part: "armR", at: [140, 157], out: 17 },
  },
  groundDrop: 6.1,
  draw(ctx: RedesignContext) {
    const { dir, prefix, palette } = ctx;
    const k = definitions(prefix),
      t = tonesOf(palette),
      side = dir === "left",
      back = dir === "up";
    const line =
      ctx.arms === "raised"
        ? RAISED
        : resting(ctx.sleeveless ? SHOULDER.hood : SHOULDER.mantle);
    const arms = side
      ? {
          armL: "",
          armR: sleeve(
            k,
            t,
            "sleeveN",
            82,
            resting([SHOULDER.mantle[0], nearShoulder(119)]),
            nearSleeve,
          ),
        }
      : {
          armL: sleeve(k, t, "sleeveL", 60, line, sided(-1)),
          armR: sleeve(k, t, "sleeveR", 140, line),
        };
    return {
      layers: {
        legL: "",
        legR: "",
        body: robe(k, t, dir),
        ...(ctx.sleeve
          ? duskveilSleeves(k, dir, ctx.sleeve, ctx.arms, arms)
          : side
            ? arms
            : {
                armL: outOfRobe(k, "sleeveL", ctx.arms, arms.armL, true),
                armR: outOfRobe(k, "sleeveR", ctx.arms, arms.armR),
              }),
        scarf: mantle(k, t, dir),
        tail: crook(
          k,
          t,
          side ? "M120 158Q142 160 150 150" : "M138 160Q148 156 152 146",
        ),
        ears: "",
        earFar: "",
        head: hood(k, t, dir, ctx.skin),
        eyes: back
          ? ""
          : side
            ? litEye(k, ctx, 74)
            : litEye(k, ctx, 86) + litEye(k, ctx, 114),
      },
      defs: k.take(),
    };
  },
};
