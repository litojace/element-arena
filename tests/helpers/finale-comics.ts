import { COMICS } from "../../apps/client/src/story/comic/comics";

/** Trial: the finale's comics are in comics.ts now. */
export const FINALE_COMICS = COMICS.filter(({ id }) => id.startsWith("c8."));
