/**
 * The comic the trail leads to next, got ready before it opens (27 Dec
 * 2026: on a slow phone the trail stood still for seconds first, with
 * nothing to say a comic was coming). It is painted a little at a time
 * while the page is idle (pace.ts), all at once from the moment it is
 * opened, and let go if the player goes elsewhere. One at a time: a comic's
 * stills and rigs are its cast's whole art.
 */
import { lowGraphics } from "../../graphics-quality";
import { comicZoom } from "./comic-actors";
import { ComicStage, type ComicYou } from "./comic-stage";
import type { Comic } from "./comic-types";
import { Pace } from "./pace";

interface Ahead {
  /** What it was painted for: another comic, look or screen paints anew. */
  key: string;
  pace: Pace;
  stage: Promise<ComicStage>;
}
let ahead: Ahead | undefined;

const keyOf = (comic: Comic, you: ComicYou) =>
  JSON.stringify([comic.id, you, comicZoom(), lowGraphics()]);

function start(comic: Comic, you: ComicYou, pace: Pace): Ahead {
  const stage = ComicStage.open(comic, you, pace);
  // Whoever opens it hears of a failure; nobody may.
  stage.catch(() => undefined);
  return { key: keyOf(comic, you), pace, stage };
}

/** Get `comic` ready for `you` while the page is idle, in place of any other. */
export function prepareStage(comic: Comic, you: ComicYou) {
  if (ahead?.key === keyOf(comic, you)) return;
  dropPrepared();
  ahead = start(comic, you, Pace.quiet());
}

/** Let the comic got ready go, if one is and nobody has opened it. */
export function dropPrepared() {
  if (!ahead) return;
  const { pace, stage } = ahead;
  ahead = undefined;
  drop(pace, stage);
}
function drop(pace: Pace, stage: Promise<ComicStage>) {
  pace.drop();
  void stage.then(
    (made) => made.close(),
    () => undefined,
  );
}

/**
 * The stage of `comic` for `you`, its first page painted as fast as it goes:
 * the one got ready, or a new one. It is the caller's from then on. Throws
 * ComicDropped if `signal` ends it first.
 */
export async function takeStage(
  comic: Comic,
  you: ComicYou,
  signal?: AbortSignal,
): Promise<ComicStage> {
  const mine =
    ahead?.key === keyOf(comic, you)
      ? ahead
      : start(comic, you, Pace.hurried());
  if (ahead === mine) ahead = undefined;
  else dropPrepared();
  mine.pace.hurry();
  const stop = () => mine.pace.drop();
  signal?.addEventListener("abort", stop);
  try {
    const stage = await mine.stage;
    mine.pace.relax();
    return stage;
  } finally {
    signal?.removeEventListener("abort", stop);
  }
}
