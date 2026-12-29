/** What is said in each shot, on the shot's own clock, with its reading. */
import type { CharacterId } from "@arena/shared";
import type { SpokenWords } from "../../../engine/lip-sync";
import {
  withSounds,
  withTake,
  type Line,
  type Said,
  type Take,
} from "../../../engine/speech";
import order from "../../../../../docs/art/story-voices/film-elevenlabs/episode-3/order-final.json";
import type { CutShot } from "../plan/cut";
import sounds from "../takes/sounds.json";
import takes from "../takes/takes.json";

const TAKES = withSounds(
  takes as unknown as Readonly<Record<string, Take>>,
  sounds as unknown as Readonly<Record<string, SpokenWords>>,
);
/** A file's name without its folder and its ending. */
const nameOf = (file: string) =>
  file.replace(/^.*\//, "").replace(/\.mp3$/, "");
const RECORDED = new Map(order.map((it) => [nameOf(it.file), it]));
/** How a line is said, where it isn't simply spoken. */
const SAID: Readonly<Record<string, Said>> = {
  ...{ "ep3-04-pyranda": "shouted", "ep3-09-voltkit": "shouted" },
  "ep3-n1-pyranda-follow": "whispered",
};
/** The middle of its words, where the usual place would cover somebody. */
const MIDDLE: Readonly<Record<string, number>> = { "ep3-25-shadopus": 484 };
/** How long words stay after the last of them is said. */
const LINGERS = 0.35;

export function linesIn({ name, lines, lasts }: CutShot): Line<CharacterId>[] {
  const all = Object.entries(lines);
  return all.map(([id, at], i) => {
    const recorded = RECORDED.get(id);
    if (!recorded) throw new Error(`Shot ${name}: no recording of "${id}"`);
    const line = withTake<Line<CharacterId>>(
      {
        ...{ id, text: recorded.text, at, until: 0, said: SAID[id] },
        captionX: MIDDLE[id],
        who: recorded.who.toLowerCase() as CharacterId,
      },
      TAKES,
    );
    return {
      ...line,
      until: Math.min(
        all[i + 1]?.[1] ?? lasts,
        at + line.take!.seconds + LINGERS,
      ),
    };
  });
}
