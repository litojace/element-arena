import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { closedOn } from "../../closed-paw";
import {
  hangingWord,
  wordOn,
  writingBrush,
  type HangingWord,
} from "../../props/scholar-tools";
import type {
  Kit,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "../../types";
import { PAW } from "./cloth";

/** The brush in one paw; the other holds up, by its cord, the word just written. */
type Word = Omit<HangingWord, "small">;
interface Held {
  brush: { foot: Pt; tip: Pt };
  word: Word;
  /** The wrist that holds it, under the cuff. */
  wrist: Pt;
  /** The side its knuckles are on: 1 the viewer's right. */
  back: 1 | -1;
}
const TALL = 23;
const HELD: Record<RedesignView, Held> = {
  down: {
    brush: { foot: [138, 176], tip: [172, 100] },
    word: { from: [54, 152], tall: TALL },
    wrist: [57, 133],
    back: 1,
  },
  left: {
    brush: { foot: [120, 174], tip: [42, 122] },
    word: { from: [58, 152], tall: TALL, seen: 0.72 },
    wrist: [61, 133],
    back: 1,
  },
  up: {
    brush: { foot: [62, 176], tip: [28, 100] },
    word: { from: [146, 152], tall: TALL, back: true },
    wrist: [143, 133],
    back: -1,
  },
};
/** From the paper's upper rod up to where its cord is held. */
const CORD = 9;
const heldUp = ({ word, wrist, back }: Held, small: boolean): TailoredLayer => {
  const [x, y] = word.from,
    paper = { ...word, small };
  const paw = closedOn(
    { ...PAW, at: [x, y - CORD], lean: -90 * back, back, wrist, size: 0.94 },
    (k) => slungProp("scroll", hangingWord(k, { ...paper, written: false })),
  );
  return {
    ...paw,
    leftSide: () => (word.back ? "" : wordOn(paper)),
    rightSide: () => wordOn(paper, true),
  };
};
export const writing = ({ dir, small }: TailorView): TailoredLayers => {
  const held = HELD[dir],
    { foot, tip } = held.brush;
  const brush: TailoredLayer = {
    under: (k: Kit) => slungProp("brush", writingBrush(k, foot, tip)),
  };
  const word = heldUp(held, small);
  return dir === "up"
    ? { armL: brush, armR: word }
    : { armR: brush, armL: word };
};
