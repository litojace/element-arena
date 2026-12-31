/**
 * Whose eyes are something else for a picture or two, and then what they were:
 * shut ones that open, a lid over a squeeze, a look that is there and gone. An
 * open eye that a lid comes down on blinks.
 */
import { runsOf, type ByFrame, type Leap } from "./by-frame";
import type { Standing } from "./jumps";

/** So many pictures are a flash. */
const SHORT = 2;
/** Eyes shut so far are drawn as a lid (the game's closed-lids.ts). */
const LID = 0.55;
/** Lids that go up so far and down again are seen to. */
const LIFTS = 0.1;
/** Its own drawing is of shut eyes. */
const isSqueezed = (eyes = "") => eyes.startsWith("hurt");

const drawingOf = ({ side, eyes = "", shut = 0 }: Standing) =>
  shut > LID ? "lids down" : `${eyes} from the ${side}`;

/** The eyes of one, picture by picture; none while it isn't there, or is seen
 *  from behind. */
type Eyes = readonly (Standing | undefined)[];

function otherDrawings(eyes: Eyes) {
  const runs = runsOf(eyes.map((it) => it && drawingOf(it)));
  return runs.flatMap(({ from, lasts, value }, i) => {
    const before = runs[i - 1]?.value;
    if (!value || !before || before !== runs[i + 1]?.value) return [];
    const blinks = value === "lids down" && !isSqueezed(eyes[from - 1]?.eyes);
    return lasts <= SHORT && !blinks
      ? [{ frame: from, what: `${value} for ${lasts}, between ${before}` }]
      : [];
  });
}
function liftedLids(eyes: Eyes) {
  const runs = runsOf(eyes.map((it) => it?.shut));
  return runs.flatMap(({ from, lasts, value }, i) => {
    const [before, after] = [runs[i - 1]?.value, runs[i + 1]?.value];
    if (value === undefined || before === undefined || after === undefined)
      return [];
    const down = Math.min(before, after);
    return lasts <= SHORT && down - value > LIFTS
      ? [
          {
            frame: from,
            what: `lids go from ${before.toFixed(2)} up to ${value.toFixed(2)} for ${lasts}, and down to ${after.toFixed(2)}`,
          },
        ]
      : [];
  });
}
export function eyeFlashesIn({ shot, frames }: ByFrame): Leap[] {
  const names = new Set(
    frames.flatMap(({ staged }) =>
      staged.filter(({ side }) => side).map(({ who }) => who),
    ),
  );
  return [...names].flatMap((who) => {
    const eyes = frames.map(({ staged }) =>
      staged.find((it) => it.who === who && it.side !== "up"),
    );
    return [...otherDrawings(eyes), ...liftedLids(eyes)].map((it) => ({
      ...{ shot, who },
      ...it,
    }));
  });
}
