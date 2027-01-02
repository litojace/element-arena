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
import type { FilmTrack, SongPlayer } from "../../music/film-song";
import type { Comic, ComicPanel } from "../comic/comic-types";
import {
  COMIC_SHARPNESS,
  EASED_FILM_SHARPNESS,
  FILM_SHARPNESS,
} from "../comic/sharpness";
import { FilmEase } from "./film-ease";

/** Under the title: no place, only its own notes and how the song ends. */
const TITLE_SOUND = { silent: "The title: only its three notes are heard." };
/** Skipped, the song is gone within this long (s). */
const SKIP_FADE = 0.8;
/** A picture's timer this late was held up (the game was away): the film goes
 *  on from there, and doesn't hurry after its clock (ms). */
const HELD_UP_MS = 250;

/** What a film is made of. */
export interface FilmScript {
  comic: Comic;
  /** Played under the title, with the film's own recordings. */
  titleCues: ComicPanel["cues"];
  /** Its song, cut to the film and its title; without one it has none. */
  song?: FilmTrack;
}

/** What a film plays through. It may have a song of its own; a comic never
 *  has (a tap on Next would cut it about). */
export interface FilmAudio extends ComicAudio {
  readonly filmSong?: SongPlayer;
}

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

/** Make the film's pictures and load its sounds: nothing shows yet. */
export async function makeFilm(
  { comic, titleCues, song: track }: FilmScript,
  you: ComicYou,
  audio?: FilmAudio,
): Promise<Film> {
  const song = track && audio?.filmSong;
  const sharp = !lowGraphics(),
    ease = new FilmEase();
  const open = async () => {
    // (On Low graphics too: a film that showed how each picture ends would
    //  tell before it happens.)
    const opened = await ComicStage.open(comic, you, undefined, {
      castActs: true,
      sharpness: sharp ? FILM_SHARPNESS : COMIC_SHARPNESS,
    });
    // (Every page of it: nothing waits, once it runs.)
    await opened.whole();
    return opened;
  };
  const stage = await withRecordings(
    comic,
    audio,
    open,
    track && song?.prepare(track),
  );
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
  const walks = filmWalks(stage),
    heard = { moving: walks };
  let cues: ComicCues | undefined;
  let soundscape: ComicSoundscape | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** It played to its end: its song goes on to its own. */
  let over = false;
  let stopFitting: (() => void) | undefined;
  /** Show picture `i`, which the film's clock wants at `due`, `at` ms into it. */
  const show = (i: number, due: number, at: number, ended: () => void) => {
    nodes.forEach(({ page, node }, n) => {
      page.classList.toggle("is-current", n === i);
      node.classList.toggle("is-shown", n === i);
      node.classList.toggle("is-playing", n === i);
      if (n !== i) node.classList.remove("is-live", "is-rigged");
    });
    // (The one before may still be fading out.)
    stage.doneWith(i - 2);
    const { node } = nodes[i];
    if (ease.atCut()) stage.drawNextAt(EASED_FILM_SHARPNESS);
    node.classList.toggle(
      "is-rigged",
      stage.play(panels[i], node, {
        still: !walks,
        from: 0,
      }),
    );
    cues?.play(panels[i], heard);
    soundscape?.play(panels[i], heard);
    song?.follow(at / 1000);
    const now = performance.now();
    const began = now - due > HELD_UP_MS ? now : due;
    const ms = panels[i].ms!;
    timer = setTimeout(
      () =>
        i + 1 < panels.length
          ? show(i + 1, began + ms, at + ms, ended)
          : ended(),
      began + ms - now,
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
      if (sharp) ease.watch();
      show(0, performance.now(), 0, () => {
        over = true;
        ended();
      });
    },
    toTitle() {
      clearTimeout(timer);
      ease.stop();
      if (!over) song?.fade(SKIP_FADE);
      // (Skipped to, it has no place: where the film was is not where it is.)
      const title = { ...panels.at(-1)!, cues: titleCues, sound: TITLE_SOUND };
      cues?.play(title, heard);
      soundscape?.play(title, heard);
    },
    close() {
      clearTimeout(timer);
      ease.stop();
      cues?.close();
      soundscape?.close();
      song?.release();
      stopFitting?.();
      stage.close();
    },
  };
}
