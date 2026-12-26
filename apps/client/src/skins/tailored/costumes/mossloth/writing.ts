import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  hangingWord,
  writingBrush,
  type HangingWord,
} from "../../props/scholar-tools";
import type { TailoredLayers, TailorView } from "../../types";

/** The brush in one paw, the wish he has just written in the other. */
type Word = Omit<HangingWord, "small">;
interface Held {
  brush: { foot: Pt; tip: Pt };
  word: Word;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    brush: { foot: [138, 176], tip: [172, 100] },
    word: { from: [44, 147], tall: 27 },
  },
  left: {
    brush: { foot: [120, 174], tip: [42, 122] },
    word: { from: [62, 146], tall: 27, seen: 0.72 },
  },
  up: {
    brush: { foot: [62, 176], tip: [28, 100] },
    word: { from: [156, 147], tall: 27, back: true },
  },
};
export const writing = ({ dir, small }: TailorView): TailoredLayers => {
  const { brush, word } = HELD[dir],
    [brushArm, wordArm] =
      dir === "up" ? (["armL", "armR"] as const) : (["armR", "armL"] as const);
  return {
    [brushArm]: { under: (k: never) => writingBrush(k, brush.foot, brush.tip) },
    [wordArm]: { under: (k: never) => hangingWord(k, { ...word, small }) },
  };
};
