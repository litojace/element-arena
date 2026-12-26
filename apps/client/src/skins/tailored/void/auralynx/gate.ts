import {
  flat,
  group,
  inTheAir,
  line,
  mirrored,
} from "../../../../champion-redesign/kit";
import { plate, rivets, rune } from "../../armor/steel";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailoredLayer, TailorView } from "../../types";
import { INK, IRON, SHROUD } from "./iron";

/**
 * Its shroud, from Stage II: a watchman's cape, worn to rags at the hem. It
 * falls straight down the back, so from the front the body hides it.
 */
const CAPE = {
  up: "M78 116Q100 126 122 116Q130 138 135 160L128 156L124 168L115 160L108 170L100 162L92 170L85 160L76 168L72 156L65 160Q70 138 78 116Z",
  left: "M100 114Q120 112 128 121Q142 138 154 158L146 156L147 168L137 162L133 171L124 163L117 171L110 165Q101 142 100 114Z",
};
export const cape = (k: Kit, dir: keyof typeof CAPE) =>
  k.form(
    CAPE[dir],
    clothFill(k, "shroud", SHROUD, [60, 126, 142, 162]),
    (dir === "left" ? [122, 136] : [76, 100, 124])
      .map((x, i) =>
        fold(
          k,
          `sh${i}`,
          [
            [dir === "left" ? x - 8 : 100 + (x - 100) * 0.6, 122],
            [x, 146],
            [dir === "left" ? x + 8 : 100 + (x - 100) * 1.2, 172],
          ],
          9,
          SHROUD,
          { depth: 0.8 },
        ),
      )
      .join(""),
  );

/**
 * Stage III: the gate it keeps, borne on its back. A pointed arch, spiked,
 * with its portcullis drawn up: the way is open, and no ghost wants to leave.
 */
const HALF_ARCH =
  "M171 112L177 121L183 112V60Q181 8 100 -35V-20Q169 18 171 62Z";
/** The drawn-up bars: where each hangs, and how far down its point is. */
const BARS = [
  [158, 26, 52],
  [140, 6, 40],
  [120, -8, 28],
] as const;
const SPIKE = "M-5.4 1L0 -15L5.4 1Z";
const SPIKES = [
  [165, 12, 44],
  [134, -16, 32],
] as const;
const bar = (x: number, y: number, tip: number) => {
  const d = `M${x} ${y}V${tip}`;
  return (
    line(d, INK, 7.4) +
    flat(`M${x - 6} ${tip - 2}H${x + 6}L${x} ${tip + 13}Z`, INK) +
    line(d, IRON.base, 4) +
    flat(`M${x - 3} ${tip - 0.4}H${x + 3}L${x} ${tip + 8.6}Z`, IRON.light) +
    line(`M${x - 1} ${y}V${tip}`, IRON.light, 1.1, 0.8)
  );
};
const half = (k: Kit, name: string) =>
  BARS.map(([x, y, tip]) => bar(x, y, tip)).join("") +
  SPIKES.map(([x, y, turn], i) =>
    group(
      plate(k, `${name}s${i}`, SPIKE, IRON, { span: [-4, -13, 4, 0], rim: 1 }),
      `translate(${x} ${y}) rotate(${turn})`,
    ),
  ).join("") +
  plate(k, name, HALF_ARCH, IRON, { span: [110, 0, 184, 90], rim: 1.8 }) +
  rune(IRON, "M177 98V64Q176 30 132 1", 1.6) +
  rivets(IRON, [[177, 108]], 2.2);
const gate = (k: Kit) =>
  bar(100, -20, 18) +
  line("M112 8H160M88 8H40", INK, 6.4) +
  line("M112 8H160M88 8H40", IRON.base, 3.4) +
  half(k, "gr") +
  mirrored(half(k, "gl")) +
  plate(k, "key", "M100 -40L111 -28L100 -14L89 -28Z", IRON, {
    span: [90, -36, 110, -16],
    rim: 1.3,
  }) +
  rune(IRON, "M100 -34V-20", 1.6);
/** What is on its back: the gate, and in profile the shroud. */
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const behind =
      stage < 3
        ? ""
        : dir === "left"
          ? group(gate(k), "translate(124 0) scale(.27 1)")
          : fromBehindToo(dir, gate(k));
    return behind + (dir === "left" ? cape(k, "left") : "");
  };

/**
 * In place of its crystals, on the layer the rig turns: ghost blades that
 * chase each other round it, more at each stage.
 */
const BLADE = "M-15 -1.6L8 -4.4L19 0L8 3.4L-15 1.6Z";
export const ghostBlades = ({ dir, stage }: TailorView): TailoredLayer => ({
  keep: "",
  over: (k) => {
    const count = 2 + stage * 2,
      fill = k.linear(
        "ghost",
        [-14, 0, 18, 0],
        [
          [0, IRON.rune],
          [0.6, IRON.hot],
          [1, "#ffffff"],
        ],
      );
    return fromBehindToo(
      dir,
      inTheAir(
        line(
          "M54 115A46 46 0 1 1 146 115A46 46 0 1 1 54 115Z",
          IRON.rune,
          1.6,
          0.4,
        ) +
          Array.from({ length: count }, (_, i) =>
            group(
              k.form(BLADE, fill, line("M-13 0H15", "#ffffff", 1, 0.9)) +
                line("M-15 -5V5M-15 0H-21", INK, 4.4) +
                line("M-15 -4.4V4.4M-15 0H-20", IRON.light, 2),
              `translate(100 115) rotate(${(i * 360) / count + 20}) translate(0 -46)`,
            ),
          ).join(""),
      ),
    );
  },
});
