import { everydayBrow, smiling } from "../../art/mouths";
import { backMark, markShift } from "../back-mark";
import { mark } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import { commonMarks } from "../../skins/common-marks";
import { definitions, dot, flat, line, onItsSide, oval, path } from "../kit";
import { flower, leaf } from "../plants";
import { OVER_CLOTHES } from "../over-clothes";
import { framed } from "../frame";
import type { Redesign, RedesignView } from "../registry";
import { bodyOf, furOf, headOf } from "./base";
import { moss } from "./garden";
import { matte } from "./materials";
import { blush, type Kit } from "./soft";
import { ownArms } from "./own-arms";
import { ARM_POSES } from "./arm-poses";
import { HANGING } from "./limb-motion";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { stoneMarks } from "./terradon-stone";
import { RAISED_NAILS, raisedArms } from "./raised-arm";
import { roundClaws } from "./arm-rest";

/**
 * Terradon, polished: the sleepy tortoise boy who gardens on his own shell:
 * moss, a few flowers, a mushroom and one clear crystal.
 */
const BLUSH = "#ff9a86";
const PINK = "#ff9cc4";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"], skin: string | null) => ({
  p,
  /** What its hide and shell are made of, if a skin says. */
  stone: commonMarks(skin).stone,
  fur: furOf(p, 0.34),
  belly: mixHex(p.light, "#ffffff", 0.3),
  shell: mixHex(p.mid, p.dark, 0.42),
  shellDark: mixHex(p.mid, p.dark, 0.88),
  shellLit: mixHex(p.mid, p.light, 0.1),
  rim: mixHex(p.mid, p.light, 0.42),
  hollow: mixHex(p.dark, "#0c0610", 0.45),
  moss: p.glow,
  mossDeep: mixHex(p.glow, p.dark, 0.46),
  leaf: {
    blade: mixHex(p.glow, p.dark, 0.08),
    vein: mixHex(p.glow, p.dark, 0.5),
  },
});

/** The marks of a skin's stone, in the tones of the shell or of the hide. */
const grain = (t: Tones, place: "head" | "shell", dir: RedesignView) =>
  stoneMarks(t.stone, place, dir, {
    dark: place === "shell" ? t.shellDark : t.shell,
    light: place === "shell" ? t.rim : t.p.light,
  });

// --------------------------------------------------------------------- Garden
const mushroom = (k: Kit, t: Tones, x: number, y: number) =>
  path(
    `M${x - 3} ${y}Q${x - 2.4} ${y - 5} ${x - 2.6} ${y - 9}H${x + 2.6}Q${x + 2.4} ${y - 5} ${x + 3} ${y}Q${x} ${y + 2} ${x - 3} ${y}Z`,
    "#fff2dc",
    ' stroke-width="1.6"',
  ) +
  path(
    `M${x - 9} ${y - 8}Q${x - 8} ${y - 18} ${x} ${y - 18}Q${x + 8} ${y - 18} ${x + 9} ${y - 8}Q${x} ${y - 5.4} ${x - 9} ${y - 8}Z`,
    matte(k, "cap", [x - 6, y - 18, x + 8, y - 6], "#ee5f4c", t.p.dark),
    ' stroke-width="1.8"',
  ) +
  dot(x - 3, y - 13.6, 2, 1.6, "#fff6e8") +
  dot(x + 3.8, y - 11.6, 1.5, 1.2, "#fff6e8");
/** Two crystals: a lit face and a shaded face each. */
const crystal = (x: number, y: number) => {
  const one = (cx: number, h: number, half: number) =>
    path(
      `M${cx - half} ${y}V${y - h * 0.62}L${cx} ${y - h}L${cx + half} ${y - h * 0.62}V${y}Z`,
      "#8fd8f2",
      ' stroke-width="1.8" stroke-linejoin="round"',
    ) +
    flat(
      `M${cx - half + 1} ${y}V${y - h * 0.6}L${cx} ${y - h + 1.6}V${y}Z`,
      "#e6fbff",
    );
  return one(x + 6, 15, 4) + one(x - 1, 22, 5);
};
/** Blades of grass at the moss's edge. */
const grass = (t: Tones, x: number, y: number) =>
  line(
    `M${x - 3} ${y}q-1-5-4-7M${x} ${y}v-9M${x + 3} ${y}q1-5 4-7`,
    t.mossDeep,
    2.2,
  );

// ---------------------------------------------------------------------- Shell
interface ShellDrawing {
  edge: string;
  plates: string;
  /** Light along the top of each plate. */
  lit: string;
  rim: string;
  moss: string;
  mossLit: string;
  /** The middle and the size of what shows of it at rest, if not all. */
  shows?: readonly [x: number, y: number, width: number, height: number];
  /** The holes its head and legs come out of, where the body hides them. */
  openings?: readonly { hole: string; lip: string }[];
}
const SHELL: Record<RedesignView, ShellDrawing> = {
  up: {
    edge: "M55 146Q50 112 70 97Q84 86 100 86Q116 86 130 97Q150 112 145 146Q140 166 100 166Q60 166 55 146Z",
    plates:
      "M84 112L100 104L116 112V132L100 141L84 132ZM84 112L66 104M116 112L134 104M84 132L60 142M116 132L140 142M100 141V160",
    lit: "M87 114L100 107.6L112 113.6M66 110L80 116M120 116L133 110M64 146L82 138M104 144L116 138L134 145",
    rim: "M55 143Q60 160 100 160Q140 160 145 143",
    moss: "M63 106Q58 98 68 95Q70 85 82 86Q90 78 100 81Q110 78 118 86Q130 85 132 95Q142 98 137 106Q130 111 124 105Q116 112 109 105Q100 113 91 105Q84 112 76 105Q70 111 63 106Z",
    mossLit: "M70 97Q75 89 83 91Q91 83 100 86Q109 83 116 90",
  },
  // Shell Up tucks the body away in front of it, so what that hides at rest is
  // drawn too: the middle from the front, and the front half side on.
  down: {
    edge: "M57 148Q50 116 68 100Q84 88 100 88Q116 88 132 100Q150 116 143 148Q136 162 100 162Q64 162 57 148Z",
    plates:
      "M54 126L72 122L86 127M56 142L74 138L86 141M146 126L128 122L114 127M144 142L126 138L114 141M86 127L100 120L114 127L114 141L100 149L86 141ZM100 149L100 162",
    lit: "M57 122L68 119M59 138L70 135M132 119L143 122M77 126.6L83 128.6M89 128.8L100 123.4L111 128.8M104 151L114 145",
    rim: "M58 118Q52 134 60 150Q70 158.4 100 158.4Q130 158.4 140 150Q148 134 142 118",
    moss: "M55 121Q49 113 57 108Q58 98 67 96Q70 86 82 88Q90 80 100 83Q110 80 118 88Q130 86 133 96Q142 98 143 108Q151 113 145 121Q139 126 134 119Q129.7 118.1 125.5 117.5Q117 126 108.5 117.5Q100 125 91.5 117.5Q83 126 74.5 117.5Q70.3 118.1 66 119Q61 126 55 121Z",
    mossLit:
      "M58 112Q61 104 68 102M132 102Q139 104 142 111M75 95Q79 91 85 93Q91 86 99 89",
  },
  left: {
    edge: "M84 142Q83 119 100 106.4Q120 94 142 106Q166 115 168 138Q168 155 154 162Q130 168 108 160Q94 160 87 154Q83.6 149 84 142Z",
    plates:
      "M129 122L144 119L153 130L146 144L130 143L122 132ZM144 119L151 110M153 130L168 130M146 144L156 157M130 143L123 160M122 132H106M106 132L99 121M106 132L99 143L104 156M99 143L86 141",
    lit: "M130 125L143 122L150 130M155 134L164 134M132 147L144 148M108 135.6H120M102 146L107 154",
    rim: "M88 141Q88 151 95 154Q101 156 107 155Q134 163 154 154Q164 148 165 134",
    moss: "M112 117Q105 125 98 118Q90 124 87 116Q86 107 95 107Q99 97 110 99Q118 92 127 98Q133 98 140 101Q151 100 155 109Q165 111 164 120Q161 127 154 122Q149 128 142 121Q135 127 129 120Q119 125 112 117Z",
    mossLit:
      "M138 105Q148 103 152 111Q158 112 160 116M93 112Q97 108 101 108Q105 102 112 103",
    shows: [137, 134, 62, 68],
    openings: [
      {
        hole: "M85.6 151Q83 134 92 133Q101 134 99.6 152Q92 158.6 85.6 151Z",
        lip: "M85.6 151Q83 134 92 133Q101 134 99.6 152",
      },
      {
        hole: "M103.4 172Q102 150 111 150Q120 150 119.4 172Z",
        lip: "M103.2 158Q103.4 150 111 150Q118.6 150 119.2 158",
      },
    ],
  },
};
/** What stands in the moss, rooted in it, and the flowers on top of it. */
const garden = (k: Kit, t: Tones, dir: RedesignView, skin: string | null) => {
  // From behind, the crystal is on the side the front shows it on, and the
  // mushroom stands with it: one on each side read as a face's two eyes.
  if (dir === "up")
    return {
      rooted:
        grass(t, 122, 87) +
        backMark("crystal", crystal(77, 91), skin) +
        backMark("mushroom", mushroom(k, t, 101, 84), skin),
      flowers:
        flower(130, 101, PINK, 3.6) +
        flower(107, 97, "#ffffff", 2.8) +
        flower(67, 104, "#ffffff", 3),
    };
  if (dir === "left")
    return {
      rooted:
        // Out of sight at rest, so no costume has to push it aside.
        (markShift("mushroom", skin) ? mushroom(k, t, 118, 98.6) : "") +
        crystal(152, 110),
      flowers:
        flower(146, 113, PINK, 3.4) +
        flower(160, 119, "#ffffff", 2.8) +
        flower(98, 113, "#ffffff", 3),
    };
  return {
    rooted: crystal(133, 106),
    flowers: flower(58, 114, PINK, 3.4) + flower(140, 116, "#ffffff", 3),
  };
};
/** A hole in the shell: dark inside, its pale lip running down into the rim. */
const opening = (t: Tones, { hole, lip }: { hole: string; lip: string }) =>
  line(lip, t.rim, 5) +
  mark(path(hole, t.hollow, ' stroke-width="1.8"'), "opening");
const shell = (k: Kit, t: Tones, dir: RedesignView, skin: string | null) => {
  const s = SHELL[dir],
    { rooted, flowers } = garden(k, t, dir, skin);
  return (
    k.form(
      s.edge,
      k.radial("shell", dir === "left" ? [126, 112, 54] : [90, 104, 72], [
        [0, t.shellLit],
        [0.5, t.shell],
        [1, t.shellDark],
      ]),
      grain(t, "shell", dir) +
        mark(line(s.plates, t.shellDark, 4.4, 0.85), "seam") +
        line(s.lit, t.p.light, 2.2, 0.55) +
        line(s.rim, t.shellDark, 11, 0.6) +
        line(s.rim, t.rim, 7) +
        (s.openings ?? []).map((o) => opening(t, o)).join(""),
      { kind: "lobe", at: s.shows },
    ) +
    rooted +
    moss(k, "moss", [t.moss, t.mossDeep], s.moss, s.mossLit, [74, 108]) +
    flowers
  );
};
/** A mossy stone on the shoulder. */
const pauldron = (k: Kit, t: Tones, x: number, y: number, name: string) =>
  path(
    `M${x - 10} ${y + 3}Q${x - 11} ${y - 7} ${x} ${y - 7}Q${x + 11} ${y - 7} ${x + 10} ${y + 3}Q${x} ${y + 7} ${x - 10} ${y + 3}Z`,
    matte(k, name, [x - 6, y - 7, x + 6, y + 7], "#a59a8c", t.p.dark),
    ' stroke-width="1.9"',
  ) +
  path(
    `M${x - 9.4} ${y - 1}Q${x - 9} ${y - 9} ${x} ${y - 9}Q${x + 9} ${y - 9} ${x + 9.4} ${y - 1}Q${x + 5} ${y + 2} ${x + 2} ${y - 1.6}Q${x - 2} ${y + 2.4} ${x - 5} ${y - 1}Q${x - 8} ${y + 1.4} ${x - 9.4} ${y - 1}Z`,
    t.moss,
    ' stroke-width="1.5"',
  );

// ----------------------------------------------------------------------- Head
/** The sprout on its crown: two leaves and a flower that opened today. */
const sprout = (t: Tones, x: number) =>
  line(`M${x} 57Q${x - 2} 46 ${x + 1} 36`, t.p.dark, 6) +
  line(`M${x} 58Q${x - 2} 46 ${x + 1} 36`, t.leaf.blade, 3.2) +
  leaf([x - 0.6, 48], [x - 26, 40], 5.6, t.leaf) +
  leaf([x, 43], [x + 27, 30], 5.8, t.leaf) +
  [0, 1, 2, 3, 4]
    .map((i) => {
      const a = ((i * 72 - 90) * Math.PI) / 180;
      return oval(
        x + 1 + Math.cos(a) * 5,
        31 + Math.sin(a) * 5,
        4.2,
        4.2,
        PINK,
        ' stroke-width="1.6"',
      );
    })
    .join("") +
  dot(x + 1, 31, 5.4, 5.4, PINK) +
  dot(x + 1, 31, 3.2, 3.2, "#fff0a0");
const brow = (t: Tones, x: number, tilt: number) =>
  everydayBrow(browLine(t, x, tilt));
const browLine = (t: Tones, x: number, tilt: number) =>
  line(
    `M${x - 9} ${75 + tilt}Q${x} ${71.4} ${x + 9} ${75 - tilt}`,
    t.p.dark,
    2.2,
    0.5,
  );
const smile = (t: Tones, x: number, half: number) =>
  smiling(
    line(`M${x - half} 107.4Q${x} 113.6 ${x + half} 107.4`, t.p.dark, 2.3),
    [x, 109, half],
    t.p.dark,
  );
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      grain(t, "head", dir) +
        [
          [82, 76, 5],
          [94, 70, 3.6],
          [118, 80, 4.4],
          [107, 74, 2.8],
        ]
          .map(([x, y, r]) => dot(x, y, r, r * 0.8, t.fur.deep, 0.4))
          .join(""),
    );
  const nose = (x: number) => dot(x, 102, 1.4, 1.1, t.p.dark, 0.65);
  if (dir === "left")
    return (
      headOf(
        k,
        t.fur,
        "muzzle",
        grain(t, "head", dir) +
          dot(62, 114, 24, 12, t.belly, 0.7) +
          brow(t, 79, 1) +
          blush(k, [[101, 107]], BLUSH, [10, 6.4]),
      ) +
      nose(57) +
      smile(t, 65, 6)
    );
  return (
    headOf(
      k,
      t.fur,
      "front",
      grain(t, "head", dir) +
        dot(100, 116, 28, 12, t.belly, 0.7) +
        brow(t, 79, 1) +
        brow(t, 121, -1) +
        blush(
          k,
          [
            [67, 108],
            [133, 108],
          ],
          BLUSH,
          [10, 6.4],
        ),
    ) +
    nose(97.4) +
    nose(102.6) +
    smile(t, 100, 8)
  );
};

export const terradonPolished: Redesign = {
  palette: {
    light: "#fbe8c4",
    mid: "#d2a061",
    dark: "#4f2d17",
    glow: "#8ed066",
    accent: "#7e6a55",
  },
  ...ownArms(ARM_POSES.terradon, HANGING, { tail: [122, 159] }),
  shoulderPiece: { share: 1 / 3 },
  tuckedShell: { foot: framed(126, 164), size: 1.1 },
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  groundDrop: 4.2,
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
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette, skin),
      side = dir === "left",
      back = dir === "up";
    const plastron = (x: number) =>
      line(
        `M${x - 17} 142Q${x} 146 ${x + 17} 142M${x - 18} 153Q${x} 157 ${x + 18} 153`,
        t.p.mid,
        2.2,
        0.6,
      );
    const look = (x: number) => eye(x, palette.glow, 10, 12);
    return {
      layers: {
        ...bodyOf(k, dir, {
          fur: t.fur,
          belly: t.belly,
          sleeve,
          sleeveless,
          rest: ARM_POSES.terradon,
          marks: { down: plastron(100), left: plastron(80) },
          onShoulders: back
            ? ""
            : pauldron(k, t, 73.6, 123, "stoneL") +
              pauldron(k, t, 126.4, 123, "stoneR"),
        }),
        ...(arms === "raised" &&
          raisedArms(k, dir, {
            fur: t.fur,
            pad: t.belly,
            sleeve,
            sleeveless,
            across,
            under: roundClaws(RAISED_NAILS, t.fur, "horn"),
          })),
        shoulder: side
          ? `<g ${OVER_CLOTHES}>${pauldron(k, t, 104.6, 125, "stone")}</g>`
          : "",
        tail: back
          ? ""
          : path(
              side
                ? "M124 154Q142 156 152 166Q138 171 122 164Z"
                : "M122 154Q138 157 147 167Q134 171 120 164Z",
              t.fur.mid,
            ),
        wings: shell(k, t, dir, skin),
        head: head(k, t, dir),
        eyes: back ? "" : side ? look(78) : look(79) + look(121),
        flame: replaced.includes("flame")
          ? ""
          : onItsSide(sprout(t, side ? 97 : 100), dir),
      },
      defs: k.take(),
    };
  },
};
