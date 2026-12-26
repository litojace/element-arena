import {
  dot,
  flat,
  group,
  line,
  mirrored,
} from "../../../../champion-redesign/kit";
import { opening, plate, rivets, rune } from "../../armor/steel";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { CRIMSON, INK, STEEL, thorn, VELVET } from "./crimson";
import { crook } from "./lantern";

/**
 * Its cape and the collar that stands up behind its hood, black without and
 * crimson within; at Stage III it brings its throne: two posts wound in briar, a
 * buttoned cushion between them, and a back of thorned steel.
 */
const CAPE = {
  1: "M74 116Q56 138 47 164L56 160L61 170L70 163L78 172L88 165H112L122 172L130 163L139 170L144 160L153 164Q144 138 126 116Z",
  2: "M74 116Q50 136 30 160L42 158L46 170L58 163L68 174L82 166H118L132 174L142 163L154 170L158 158L170 160Q150 136 126 116Z",
  left1:
    "M102 114Q120 112 128 120Q144 138 152 160L143 158L141 169L131 163L125 173L116 166L108 170Q102 142 102 114Z",
  left2:
    "M102 114Q120 112 128 120Q152 136 170 156L159 157L158 168L146 163L140 174L129 166L121 174L108 170Q102 142 102 114Z",
};
const COLLAR = {
  round:
    "M72 128Q44 116 24 74Q36 82 46 82Q70 110 100 112Q130 110 154 82Q164 82 176 74Q156 116 128 128Q100 138 72 128Z",
  left: "M92 126Q112 116 124 96Q138 92 164 70Q168 104 132 130Q112 138 92 126Z",
};
const cape = (k: Kit, { dir, stage }: TailorView) => {
  const wide = stage < 2 ? 1 : 2,
    outer = dir === "down" ? CRIMSON : VELVET;
  if (dir === "left")
    return (
      k.form(
        CAPE[`left${wide}`],
        clothFill(k, "cape", VELVET, [106, 120, 158, 164]),
        [
          [118, 124, 136, 146, 142, 172] as const,
          [124, 120, 148, 140, 160, 164] as const,
        ]
          .map(([a, b, c, d, e, f], i) =>
            fold(
              k,
              `cf${i}`,
              [
                [a, b],
                [c, d],
                [e, f],
              ],
              9,
              VELVET,
            ),
          )
          .join("") + line(CAPE[`left${wide}`], CRIMSON.base, 4.4),
      ) +
      k.form(
        COLLAR.left,
        clothFill(k, "collar", CRIMSON, [104, 90, 158, 128]),
        line(COLLAR.left, STEEL.light, 3.4) + line(COLLAR.left, VELVET.deep, 1),
      )
    );
  const collar = k.form(
    COLLAR.round,
    clothFill(k, "collar", outer, [40, 80, 150, 126]),
    line("M34 86Q56 116 80 128M166 86Q144 116 120 128", outer.deep, 3, 0.7) +
      line(COLLAR.round, STEEL.light, 3.4),
  );
  const cloth = k.form(
    CAPE[wide],
    clothFill(k, "cape", outer, [52, 122, 146, 166]),
    [62, 82, 118, 138]
      .map((x, i) =>
        fold(
          k,
          `cf${i}`,
          [
            [100 + (x - 100) * 0.6, 120],
            [100 + (x - 100) * 0.9, 144],
            [100 + (x - 100) * (wide === 1 ? 1.1 : 1.4), 172],
          ],
          9,
          outer,
        ),
      )
      .join("") +
      line(CAPE[wide], dir === "down" ? VELVET.base : CRIMSON.base, 4.4) +
      (dir === "down"
        ? ""
        : flat("M100 130Q110 144 100 158Q90 144 100 130Z", CRIMSON.base) +
          line(
            "M88 136Q80 146 84 160M112 136Q120 146 116 160",
            CRIMSON.base,
            2.4,
          )),
  );
  return dir === "down" ? cloth + collar : collar + cloth;
};

/** A rose of red light on the briar. */
const rose = (x: number, y: number, r: number) =>
  dot(x, y, r + 1.4, r + 1.4, INK) +
  dot(x, y, r, r, CRIMSON.base) +
  dot(x - r * 0.2, y - r * 0.2, r * 0.66, r * 0.66, STEEL.rune) +
  line(
    `M${x - r * 0.4} ${y}Q${x} ${y - r * 0.8} ${x + r * 0.4} ${y - r * 0.1}Q${x + r * 0.2} ${y + r * 0.5} ${x - r * 0.1} ${y + r * 0.1}`,
    STEEL.hot,
    1.1,
    0.9,
  );
const BRIAR =
  "M166 166Q184 158 172 146Q160 136 174 124Q188 114 174 102Q160 92 174 80Q188 70 174 58";
const post = (k: Kit, name: string) =>
  thorn(k, `${name}a`, 174, 34, 38, 3, 7) +
  thorn(k, `${name}b`, 180, 36, 21, 40, 4.6) +
  thorn(k, `${name}c`, 168, 36, 19, -34, 4.6) +
  plate(k, `${name}p`, "M167 38H181L182 168H165Z", STEEL, {
    span: [166, 60, 182, 64],
    rim: 1.4,
  }) +
  plate(k, `${name}h`, "M163 32H185L182 42H166Z", STEEL, {
    span: [164, 32, 184, 42],
    rim: 1.2,
  }) +
  line(BRIAR, INK, 7) +
  line(BRIAR, STEEL.base, 4) +
  line(BRIAR, STEEL.edge, 1.1, 0.8) +
  [
    [184, 152, 64],
    [163, 136, -70],
    [186, 113, 60],
    [162, 92, -66],
    [186, 70, 56],
  ]
    .map(([x, y, turn], i) => thorn(k, `${name}t${i}`, x!, y!, 9, turn!, 2.6))
    .join("") +
  rose(172, 145, 5.4) +
  rose(176, 101, 6) +
  rose(170, 60, 5.4);
const PANEL = "M32 168V58Q36 34 100 28Q164 34 168 58V168Z";
const BUTTONS = [
  [44, 76],
  [44, 104],
  [44, 132],
  [36, 90],
  [36, 118],
  [36, 146],
] as const;
/** From the front its cushion; from behind the bare steel of its back. */
const throne = (k: Kit, dir: "down" | "up") =>
  (dir === "down"
    ? k.form(
        PANEL,
        clothFill(k, "cushion", CRIMSON, [36, 40, 164, 160]),
        line(
          "M24 68L56 96M24 96L56 124M24 124L56 152M56 68L24 96M56 96L24 124M56 124L24 152",
          CRIMSON.deep,
          2,
          0.9,
        ) +
          mirrored(
            line(
              "M24 68L56 96M24 96L56 124M24 124L56 152M56 68L24 96M56 96L24 124M56 124L24 152",
              CRIMSON.deep,
              2,
              0.9,
            ),
          ) +
          line(PANEL, STEEL.light, 6),
      ) +
      rivets(
        STEEL,
        BUTTONS.flatMap(([x, y]) => [[x, y] as const, [200 - x, y] as const]),
        1.8,
      )
    : k.form(
        PANEL,
        clothFill(k, "hide", VELVET, [36, 40, 164, 160]),
        line("M52 168V64Q56 48 100 44Q144 48 148 64V168", INK, 5.4) +
          line("M52 168V64Q56 48 100 44Q144 48 148 64V168", CRIMSON.base, 2.6) +
          line(PANEL, STEEL.light, 6),
      ) +
      opening(
        k,
        "seal",
        STEEL,
        "M100 56Q121 86 100 112Q79 86 100 56Z",
        [100, 88, 30],
      ) +
      rune(
        STEEL,
        "M80 66Q67 88 84 110M120 66Q133 88 116 110M72 74L62 66M128 74L138 66",
        2,
      )) +
  post(k, "pr") +
  mirrored(post(k, "pl"));
const PROFILE = "M150 166L160 44Q168 36 178 44L176 168Z";
const throneSide = (k: Kit) =>
  group(
    thorn(k, "ta", 170, 40, 36, 8, 7) +
      thorn(k, "tb", 178, 46, 20, 46, 4.6) +
      k.form(
        "M136 164Q134 100 156 52L166 54L160 166Z",
        clothFill(k, "cushion", CRIMSON, [136, 80, 164, 100]),
        "",
      ) +
      plate(k, "tp", PROFILE, STEEL, { span: [154, 60, 180, 70], rim: 1.5 }) +
      group(
        line(BRIAR, INK, 7) +
          line(BRIAR, STEEL.base, 4) +
          line(BRIAR, STEEL.edge, 1.1, 0.8) +
          rose(172, 145, 5.4) +
          rose(176, 101, 6) +
          rose(170, 60, 5.4),
        "translate(-6 0)",
      ) +
      thorn(k, "tc", 178, 113, 11, 66, 3) +
      thorn(k, "td", 180, 72, 11, 60, 3),
    "translate(-3 0)",
  );

export const back = (view: TailorView): TailoredLayer => ({
  over: (k) => {
    const { dir, stage } = view,
      cloth = cape(k, view);
    if (stage < 3) return cloth;
    if (dir === "up") return cloth + throne(k, dir);
    // The lantern hangs in front of the throne, which would hide it.
    return (
      (dir === "left" ? throneSide(k) : throne(k, dir)) + crook(k, view) + cloth
    );
  },
});
