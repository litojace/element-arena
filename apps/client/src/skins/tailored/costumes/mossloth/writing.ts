import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { closedOn, hangingFrom, gripOn, type HandOf } from "../../closed-paw";
import {
  hangingWord,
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
  brush: { foot: Pt; tip: Pt; grip: number; wrist: Pt };
  word: Word;
  /** The wrist that holds it, under the cuff. */
  wrist: Pt;
}
const TALL = 23;
const HELD: Record<RedesignView, Held> = {
  down: {
    brush: {
      foot: [131, 161.8],
      tip: [170.5, 88.8],
      grip: 0.235,
      wrist: [133.3, 131.4],
    },
    word: { from: [54, 152], tall: TALL },
    wrist: [57, 133],
  },
  left: {
    // In its claws, near the end: there it stays held as the arm swings out.
    brush: {
      foot: [107.5, 159],
      tip: [45, 108],
      grip: 0.1,
      wrist: [103.4, 137.7],
    },
    word: { from: [58, 152], tall: TALL, seen: 0.72 },
    wrist: [61, 133],
  },
  up: {
    brush: {
      foot: [69, 161.8],
      tip: [29.5, 88.8],
      grip: 0.235,
      wrist: [66.7, 131.4],
    },
    word: { from: [146, 152], tall: TALL, back: true },
    wrist: [143, 133],
  },
};
/** From the paper's upper rod up to where its cord is held. */
const CORD = 9;
const paperIn = (
  { dir, small }: Pick<TailorView, "dir" | "small">,
  arm: HandOf["arm"],
): TailoredLayer => {
  const { word, wrist } = HELD[dir],
    [x, y] = word.from;
  return closedOn(
    { dir, arm },
    // Over the cord with its knuckles up.
    {
      ...PAW,
      at: [x, y - CORD],
      lean: hangingFrom({ dir, arm }),
      wrist,
    },
    // Its paw stays low in a strike: raised, the paper came up behind the face.
    (k) => heldUp(slungProp("scroll", hangingWord(k, { ...word, small }))),
  );
};
export const writing = ({ dir, small }: TailorView): TailoredLayers => {
  const { foot, tip, grip, wrist } = HELD[dir].brush;
  const brush = (arm: HandOf["arm"]) =>
    closedOn(
      { dir, arm },
      { ...PAW, ...gripOn(foot, tip, grip), wrist },
      (k: Kit) => slungProp("brush", writingBrush(k, foot, tip)),
    );
  const word = (arm: HandOf["arm"]) => paperIn({ dir, small }, arm);
  return dir === "up"
    ? { armL: brush("armL"), armR: word("armR") }
    : { armR: brush("armR"), armL: word("armL") };
};
