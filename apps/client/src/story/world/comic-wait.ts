/**
 * The wait for a comic on the world map: from the moment it is asked for to
 * the moment it shows, a line of bare words says it is coming, and leaving
 * the map or picking something else on it calls it off.
 */
import { comingSign } from "../comic/coming-sign";
import type { ComicOpening } from "../comic/comic-screen";
import type { WorldTab } from "./world-model";

export interface ComicWait {
  /**
   * Open the comic `id` from the map or the Notebook; resolves once it is
   * closed or called off: whether it showed (one that failed to counts).
   * `earlier`: it tells what is over by now (ComicOpening.earlier).
   */
  open(id: string, from: WorldTab, earlier: boolean): Promise<boolean>;
  /**
   * The player goes elsewhere: a comic not on the screen yet won't show
   * (unless it is `picked`, the very stop the player went to).
   */
  callOff(picked?: string): void;
}

export function comicWait(
  layer: HTMLElement,
  read: (id: string, opening: ComicOpening) => Promise<unknown>,
): ComicWait {
  let waiting: { id: string; stop: AbortController } | undefined;
  return {
    async open(id, from, earlier) {
      const stop = new AbortController();
      const wait = (waiting = { id, stop });
      const sign = document.createElement("p");
      sign.className = "wm-wait";
      sign.classList.toggle("is-book", from === "notebook");
      sign.setAttribute("role", "status");
      // (A line of its own under the Notebook's list: it lies on nothing.)
      const column = layer.querySelector(".wm-book-col");
      ((from === "notebook" && column) || layer).append(sign);
      const takeBack = comingSign(sign);
      const over = () => {
        takeBack();
        sign.remove();
        if (waiting === wait) waiting = undefined;
      };
      // (At once: what was being got ready may take a moment to stop.)
      const calledOff = new Promise<void>((done) =>
        stop.signal.addEventListener("abort", () => done()),
      );
      try {
        await Promise.race([
          read(id, { signal: stop.signal, opened: over, earlier }),
          calledOff,
        ]);
        return !stop.signal.aborted;
      } finally {
        over();
      }
    },
    callOff(picked) {
      if (waiting && waiting.id !== picked) waiting.stop.abort();
    },
  };
}
