/** The finale's comics, in the order they are read. */
import { COMICS } from "../../apps/client/src/story/comic/comics";

export const FINALE_COMICS = COMICS.filter(({ id }) => id.startsWith("c8."));
