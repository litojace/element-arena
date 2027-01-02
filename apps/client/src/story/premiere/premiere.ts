/**
 * The story mode's premiere (owner, 26 Dec 2026: players must be told it is
 * there): about half a minute of film (film.ts), then the title with its
 * two buttons (title.ts). Skip, held (hold-skip.ts), or Esc, goes to the
 * title; a tap on the film does nothing, as in every story screen. When it
 * may play is the app's to say (app/story-intro-wiring.ts); this file is
 * loaded only then.
 * Styles: themes/poster/story-premiere.css.
 */
import { selected } from "../../app/app-state";
import { wornSkin } from "../../fighter-selection";
import { locale, t } from "../../i18n";
import { CLOSE_MS } from "../comic/comic-screen";
import { sceneryOf } from "../comic/comic-backdrops";
import { loadPictures, pictureUrl } from "../comic/scenery/pictures";
import { waterFiles } from "../comic/water/water-sheets";
import { holdSkip } from "../hold-skip";
import { PREMIERE_FILM, TITLE_CUES } from "./film";
import { makeFilm, type Film, type FilmAudio } from "./film-player";
import { PREMIERE_SONG } from "./song";
import {
  TITLE_PICTURES,
  titleMarkup,
  type PremiereChoice,
  type PremiereTelling,
} from "./title";

/** The film, made and waiting: nothing of it shows before `show`. */
export interface Premiere {
  /** Whether it still stars who you are, in the words you read. */
  fits(): boolean;
  /** Show it, once; the button the player ended it with. */
  show(telling?: PremiereTelling): Promise<PremiereChoice>;
  /** Let it go unshown. */
  close(): void;
}

/** What a film is made from, and can't change once it is made. */
const starring = () => ({
  champion: selected,
  skin: wornSkin(selected) ?? null,
  words: locale(),
});

const pictureNames = () => [...sceneryOf(PREMIERE_FILM), ...TITLE_PICTURES];
/** The files of its places and waters, once each, to have on the device first
 *  (story-ahead.ts). Its cast's come as it is made: each rig knows its own. */
export const premierePictures = () =>
  [
    ...new Set([
      ...pictureNames().map(pictureUrl),
      ...waterFiles(PREMIERE_FILM.pages),
    ]),
  ].map((src) => ({ src }));

/** Make the film and its title: their pictures, rigs and sounds. Without
 *  all its pictures (offline) there is no film: it fails, and says which. */
export async function makePremiere(
  audio: FilmAudio | undefined,
): Promise<Premiere> {
  const made = starring();
  const pictures = pictureNames();
  const [film, loaded] = await Promise.all([
    makeFilm(
      { comic: PREMIERE_FILM, titleCues: TITLE_CUES, song: PREMIERE_SONG },
      { champion: made.champion, skin: made.skin },
      audio,
    ),
    loadPictures(pictures),
  ]);
  const missing = pictures.filter((name) => !loaded.has(name));
  if (missing.length) {
    film.close();
    throw new Error(`story premiere: no picture ${missing.join(", ")}`);
  }
  return {
    fits: () => JSON.stringify(starring()) === JSON.stringify(made),
    show: (telling = "first") => showFilm(film, audio, telling),
    close: () => film.close(),
  };
}

function showFilm(
  film: Film,
  audio: FilmAudio | undefined,
  telling: PremiereTelling,
): Promise<PremiereChoice> {
  const back = document.activeElement as HTMLElement | null;
  const layer = document.createElement("section");
  layer.className = "story-comic is-premiere";
  layer.classList.toggle("is-moving", film.moving);
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-label", t("storymap.title"));
  layer.tabIndex = -1;
  layer.style.setProperty("--close-ms", `${CLOSE_MS}ms`);
  layer.style.setProperty("--el", `var(--el-${PREMIERE_FILM.element})`);
  layer.append(film.pages);
  document.body.append(layer);

  return new Promise((resolve) => {
    let titled = false,
      closed = false;
    const showTitle = () => {
      if (titled) return;
      titled = true;
      skip.close();
      film.toTitle();
      const title = document.createElement("div");
      title.className = "sp-title";
      title.innerHTML = titleMarkup(telling);
      layer.append(title);
      layer.classList.add("is-titled");
      // Tab goes to its buttons from here; none starts with a ring round it.
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    };
    const skip = holdSkip({ leave: showTitle });
    layer.append(skip.node);
    const close = (choice: PremiereChoice) => {
      if (closed) return;
      closed = true;
      document.removeEventListener("keydown", onKey, true);
      // The Lobby moves again under it from this frame (LOBBY_HIDERS).
      layer.setAttribute("data-ui-leaving", "");
      const gone = () => {
        film.close();
        layer.remove();
        resolve(choice);
      };
      if (choice === "back") back?.focus?.({ preventScroll: true });
      if (!film.moving) return gone();
      layer.classList.add("is-closing");
      setTimeout(gone, CLOSE_MS);
    };
    const onKey = (event: KeyboardEvent) => {
      // The film's one button: Tab goes to it, never to the screen under it.
      if (event.key === "Tab" && !titled) {
        event.preventDefault();
        skip.node.querySelector("button")?.focus({ preventScroll: true });
      }
      // (Enter and Space press the button that has the focus.)
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      if (titled) close("back");
      else showTitle();
    };
    layer.addEventListener("click", (event) => {
      const choice = (event.target as Element).closest<HTMLElement>(
        "[data-premiere]",
      )?.dataset.premiere as PremiereChoice | undefined;
      if (choice) close(choice);
    });
    layer.addEventListener("pointerdown", () => audio?.unlock());
    document.addEventListener("keydown", onKey, true);
    layer.focus({ preventScroll: true });
    film.play(layer, showTitle);
  });
}
