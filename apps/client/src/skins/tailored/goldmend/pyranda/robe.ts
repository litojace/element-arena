import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { cutWhole } from "../../over-tail/cut-whole";
import { flapOverTail } from "../../over-tail/flap";
import type { Kit, Piece, TailorView } from "../../types";
import { goldCollar, heartOf } from "../../vestment/mantle";
import { gloss, goldLine, goldwork, tile } from "../../vestment/porcelain";
import { pleatedRobe } from "../../vestment/robe";
import { stone } from "../../vestment/stone";
import { CREAM, HEARTH_FIRE, PERSIMMON, WARE } from "./ware";

/** A host's sash, wide and tied behind in a great bow. */
const SASH = {
  round: "M69 139Q100 148 131 139L133 154Q100 163 67 154Z",
  left: "M71 139Q100 148 129 139L131.6 153.6Q100 163 69.4 153.6Z",
};
const CORD = {
  round: "M66 147Q100 156 134 147",
  left: "M68 147Q100 156 133 147",
};
const LOOP =
    "M100 143Q110 126 128 126Q140 128 139 141Q138 155 126 156Q111 155 100 146Z",
  ENDS =
    "M102 146Q112 154 116 171L107 167L99 173Q99 158 98 148ZM98 146Q88 154 84 171L93 167L101 173Q101 158 102 148Z",
  LONG =
    "M103 146Q124 154 134 172L122 170L116 178Q108 162 99 149ZM97 146Q76 154 66 172L78 170L84 178Q92 162 101 149Z";
const loop = (k: Kit, name: string) =>
  k.form(
    LOOP,
    clothFill(k, name, PERSIMMON, [102, 128, 136, 154]),
    fold(
      k,
      `${name}f`,
      [
        [104, 144],
        [118, 138],
        [132, 134],
      ],
      7,
      PERSIMMON,
      {
        depth: 0.9,
      },
    ) + goldLine(LOOP, 2.4),
  );
const knot = (k: Kit) =>
  goldwork(
    k,
    "knot",
    "M92 137Q100 134 108 137V152Q100 155 92 152Z",
    [93, 136, 107, 152],
  );
/** The sash's own broad end, from under the knot over the root of its tail. */
export const BOW_END = flapOverTail({
  top: 149,
  foot: 164,
  wide: [8.4, 18.6],
  cut: "point",
  cloth: PERSIMMON,
  worn: (_, _on, edge) =>
    goldLine(edge, 6) +
    group(
      flat(HEARTH_FIRE, WARE.light) + line(HEARTH_FIRE, "#eab03a", 1.6),
      "translate(100 162) scale(.42)",
    ),
  // What of the knot is seen under the cape.
  hungBy: (k) => cutWhole(k, knot(k), "M80 147H120V170H80Z"),
});
const bow = (k: Kit, stage: number) => {
  const ends = stage > 1 ? LONG : ENDS;
  return (
    k.form(
      ends,
      clothFill(k, "ends", PERSIMMON, [76, 148, 124, 172]),
      goldLine(ends, 2.4),
    ) +
    loop(k, "br") +
    mirrored(loop(k, "bl")) +
    knot(k)
  );
};
export const hostRobe =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round";
    return (
      pleatedRobe(k, dir, CREAM, WARE.glaze) +
      k.form(
        SASH[cut],
        clothFill(k, "sash", PERSIMMON, [72, 140, 128, 156]),
        goldLine(CORD[cut], 2.6),
      ) +
      (dir === "up"
        ? bow(k, stage)
        : dir === "left"
          ? group(
              loop(k, "bn"),
              "translate(127 144) scale(.62 .92) translate(-100 -144)",
            )
          : "")
    );
  };

/** Its cape: the glaze run over the shoulders and stopped in drops. */
const CAPE = {
  round:
    "M70 114Q100 125 130 114Q143 119 148 131Q148 139 142 139Q138 136 136 140Q134 148 128 147Q123 145 122 140Q119 138 117 142Q114 149 108 148Q103 146 102 141Q100 138 97 141Q96 146 91 146Q86 145 85 140Q82 137 79 142Q76 149 71 147Q66 145 65 139Q62 136 59 139Q53 140 52 131Q57 119 70 114Z",
  left: "M76 115Q100 125 122 114Q133 118 137 130Q137 138 131 138Q127 135 125 140Q123 147 117 146Q112 144 111 139Q108 137 106 141Q103 148 97 147Q92 145 91 140Q88 137 85 141Q82 145 77 143Q71 140 70 131Q71 120 76 115Z",
};
/** From Stage II, a saucer on each shoulder, painted like the lid. */
const SAUCER = "M-21 0A21 13 0 1 1 21 0A21 13 0 1 1 -21 0Z",
  WELL = "M-11 1A11 6.4 0 1 1 11 1A11 6.4 0 1 1 -11 1Z";
const saucer = (k: Kit, name: string, at: string) =>
  group(
    tile(k, name, SAUCER, WARE, {
      span: [-16, -10, 16, 11],
      rim: 1.7,
      inner:
        flat(WELL, WARE.glaze) +
        line(WELL, WARE.pool, 1.4, 0.8) +
        gloss("M-15 -3Q-11 -8.6 -3 -9.4", 2),
    }),
    at,
  );
export const cape =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round";
    return (
      tile(k, "cape", CAPE[cut], WARE, {
        span: [58, 116, 142, 148],
        colored: true,
        rim: 1.4,
        inner: gloss(
          cut === "left"
            ? "M73 129Q73 122.6 78 120"
            : "M57 131Q59 123 67 119.6",
          2.6,
        ),
      }) +
      (stage < 2
        ? ""
        : dir === "left"
          ? saucer(k, "sn", "translate(108 128) rotate(4) scale(.9)")
          : saucer(k, "sr", "translate(136 121) rotate(30)") +
            mirrored(saucer(k, "sl", "translate(136 121) rotate(30)")))
    );
  };
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4.2 + stage * 0.5));
