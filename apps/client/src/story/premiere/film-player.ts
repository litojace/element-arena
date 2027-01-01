/**
 * Plays a film: a story comic whose panels turn by themselves, each after
 * its own time (its `ms`), edge to edge and without the reader's bars. It uses the
 * comic's own parts (its stage, panels, cues and places); what is its own is
 * only the clock.
 */
import { lowGraphics } from "../../graphics-quality";
import { ComicCues, withRecordings } from "../comic/comic-cues";
import { ComicSoundscape } from "../comic/comic-soundscape";
import { fitLettering } from "../comic/comic-lettering";
import { keepFitted } from "../comic/comic-fit";
import type { ComicAudio } from "../comic/comic-sounds";
import { ComicStage, type ComicYou } from "../comic/comic-stage";
import type { Comic, ComicPanel } from "../comic/comic-types";

/** Under the title: nothing but its own notes. */
const TITLE_SOUND = { silent: "The title: only its three notes are heard." };

export interface Film {
  /** The film's panels, to put in the layer that shows it. */
  readonly pages: HTMLElement;
  /** Whether it moves (Reduce motion: its panels only fade). */
  readonly moving: boolean;
  /** Start it in `layer`, which is in the document; `ended` comes once. */
  play(layer: HTMLElement, ended: () => void): void;
  /** The title takes over: the clock stops, the panel on show stays, and
   *  the title's sounds follow the film's. */
  toTitle(): void;
  /** Let its pictures and rigs go, and give the game its song back. */
  close(): void;
}

/** Whether anybody walks in it, and is heard to: not with Reduce motion, nor
 *  on Low graphics, where faces and poses still change in their time. */
export const filmWalks = ({ moving }: Pick<ComicStage, "moving">) =>
  moving && !lowGraphics();

/**
 * Make the film's pictures and load its sounds: nothing shows yet.
 * `titleCues`, played under the title, use the film's own recordings.
 */
export async function makeFilm(
  comic: Comic,
  you: ComicYou,
  audio?: ComicAudio,
  titleCues: ComicPanel["cues"] = [],
): Promise<Film> {
  const stage = await withRecordings(comic, audio, async () => {
    // (On Low graphics too: a film that showed how each picture ends would
    //  tell before it happens.)
    const opened = await ComicStage.open(comic, you, undefined, {
      castActs: true,
    });
    // (Every page of it: nothing waits, once it runs.)
    await opened.whole();
    return opened;
  });
  const panels = stage.comic.pages.flatMap((page) => page.panels);
  const pages = document.createElement("div");
  pages.className = "sc-pages";
  const built = stage.comic.pages.flatMap((_, i) => stage.panelNodes(i));
  const nodes = built.map((node) => {
    const page = document.createElement("div");
    page.className = "sc-page";
    page.append(node);
    pages.append(page);
    return { page, node };
  });
  const walks = filmWalks(stage);
  let cues: ComicCues | undefined;
  let soundscape: ComicSoundscape | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopFitting: (() => void) | undefined;
  const show = (i: number, ended: () => void) => {
    nodes.forEach(({ page, node }, n) => {
      page.classList.toggle("is-current", n === i);
      node.classList.toggle("is-shown", n === i);
      node.classList.toggle("is-playing", n === i);
      if (n !== i) node.classList.remove("is-live", "is-rigged");
    });
    const { node } = nodes[i];
    node.classList.toggle(
      "is-rigged",
      stage.play(panels[i], node, {
        still: !walks,
        from: 0,
      }),
    );
    cues?.play(panels[i], { moving: walks });
    soundscape?.play(panels[i]);
    timer = setTimeout(
      () => (i + 1 < panels.length ? show(i + 1, ended) : ended()),
      panels[i].ms,
    );
  };
  return {
    pages,
    moving: stage.moving,
    play(layer, ended) {
      cues = new ComicCues(audio);
      soundscape = new ComicSoundscape(audio);
      stage.paintBackdrops(layer);
      stopFitting = keepFitted(layer, () => fitLettering(layer));
      show(0, ended);
    },
    toTitle() {
      clearTimeout(timer);
      // (Skipped to, it has no place: where the film was is not where it is.)
      const title = { ...panels.at(-1)!, cues: titleCues, sound: TITLE_SOUND };
      cues?.play(title, { moving: walks });
      soundscape?.play(title);
    },
    close() {
      clearTimeout(timer);
      cues?.close();
      soundscape?.close();
      stopFitting?.();
      stage.close();
    },
  };
}
