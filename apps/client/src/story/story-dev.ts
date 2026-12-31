/**
 * Development builds only (main.ts imports this under
 * `import.meta.env.DEV`, so production leaves it out): open a story comic
 * to look at it, as your fighter in your skin.
 *
 * - `?story-comic=ch1.opening` opens it once the Lobby is up (your fighter
 *   and its skin are known by then).
 * - `window.__storyComic.open(id)` opens one from a visual test and
 *   resolves with what was picked; `openData(comic)` one that a test
 *   wrote itself (a layout no chapter has yet).
 */
import { COMICS } from "./comic/comics";
import type { ComicResult } from "./comic/comic-screen";
import type { ComicAudio } from "./comic/comic-sounds";
import type { Comic } from "./comic/comic-types";
import { readAsYou, readComic } from "./comic/read-comic";

/** Open the comic `id` as you; rejects on an id no comic has. */
export const openStoryComic = (
  id: string,
  audio?: ComicAudio,
): Promise<ComicResult> => readComic(id, audio);

/** The URL's comic, opened when the Lobby first shows. */
/** The game's audio (main.ts), for the comic's sounds. */
export function openComicFromUrl(audio?: ComicAudio) {
  (window as unknown as { __storyComic?: unknown }).__storyComic = {
    open: (id: string) => openStoryComic(id, audio),
    openData: (comic: Comic) => readAsYou(comic, audio),
    ids: COMICS.map((c) => c.id),
  };
  const id = new URLSearchParams(location.search).get("story-comic");
  if (!id) return;
  const lobbyUp = () => !!document.querySelector(".lobby-layer");
  const open = () =>
    void openStoryComic(id, audio).catch((error: unknown) =>
      console.error(error),
    );
  if (lobbyUp()) return open();
  const watch = new MutationObserver(() => {
    if (!lobbyUp()) return;
    watch.disconnect();
    open();
  });
  watch.observe(document.body, { childList: true, subtree: true });
}
