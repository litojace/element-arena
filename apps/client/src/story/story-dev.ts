/**
 * Development builds only (main.ts imports this under
 * `import.meta.env.DEV`, so production leaves it out): open a story comic
 * to look at it, as your fighter in your skin.
 *
 * - `?story-comic=ch1.opening` opens it once the Lobby is up (your fighter
 *   and its skin are known by then).
 * - `window.__storyComic.open(id)` opens one from a visual test and
 *   resolves with what was picked.
 */
import { selected } from "../app/app-state";
import { wornSkin } from "../fighter-selection";
import { storyScreensAllowed } from "./story-flag";
import { comicById, COMICS } from "./comic/comics";
import { openComic, type ComicResult } from "./comic/comic-screen";
import type { ComicAudio } from "./comic/comic-sounds";

/** Open the comic `id` as you; rejects on an id no comic has. */
export function openStoryComic(
  id: string,
  audio?: ComicAudio,
): Promise<ComicResult> {
  if (!storyScreensAllowed())
    return Promise.reject(
      new Error("story-dev: story screens are off in this build"),
    );
  const comic = comicById(id);
  if (!comic)
    return Promise.reject(
      new Error(
        `story-dev: no comic "${id}" (have: ${COMICS.map((c) => c.id).join(", ")})`,
      ),
    );
  return openComic(
    comic,
    {
      champion: selected,
      skin: wornSkin(selected) ?? null,
    },
    audio,
  );
}

/** The URL's comic, opened when the Lobby first shows. */
/** The game's audio (main.ts), for the comic's sounds. */
export function openComicFromUrl(audio?: ComicAudio) {
  (window as unknown as { __storyComic?: unknown }).__storyComic = {
    open: (id: string) => openStoryComic(id, audio),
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
