/**
 * The premiere watched again, from the story's map (world/world-map.ts). Its
 * code is fetched only then, as for the first time (app/story-intro-wiring.ts).
 */
import { toast } from "../../app/toast";
import { t } from "../../i18n";
import type { FilmAudio } from "./film-player";

/** The map's wait for it (world/comic-wait.ts). */
export interface FilmOpening {
  /** The player went elsewhere: it won't show. */
  signal: AbortSignal;
  /** It is on the screen. */
  opened(): void;
}

/** Resolves once the player is done with it, or it couldn't be made. */
export async function replayPremiere(
  audio: FilmAudio | undefined,
  { signal, opened }: FilmOpening,
): Promise<void> {
  try {
    const { makePremiere } = await import("./premiere");
    const film = await makePremiere(audio);
    if (signal.aborted) return film.close();
    const ended = film.show("again");
    opened();
    await ended;
  } catch (error) {
    console.error("story premiere: could not play again", error);
    if (!signal.aborted) toast(t("hub.toast.didntWork"), "error");
  }
}
