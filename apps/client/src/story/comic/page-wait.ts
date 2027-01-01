/**
 * The wait for a comic's page that isn't ready yet: the reader stays on the
 * page they are on, which goes on playing, and where Next was a line of bare
 * words says the next is coming, as on the map (story/world/comic-wait.ts).
 */
import { comingSign } from "./coming-sign";
import { ComicDropped } from "./pace";

export interface PageWait {
  /** Whether a page is being waited for. */
  readonly on: boolean;
  /** Wait for what `ready` promises, then `go`, unless it is over before:
   *  the signal `ready` is given says so. */
  until(ready: (signal: AbortSignal) => Promise<void>, go: () => void): void;
  /** It is over: the page came, or the reader went elsewhere. */
  over(): void;
}

/** `sign`: the words' place in the comic's foot. */
export function pageWait(sign: HTMLElement): PageWait {
  let waiting: { takeBack: () => void; off: AbortController } | undefined;
  const over = () => {
    waiting?.takeBack();
    waiting?.off.abort();
    waiting = undefined;
  };
  return {
    get on() {
      return waiting !== undefined;
    },
    until(ready, go) {
      over();
      const off = new AbortController();
      const mine = (waiting = { takeBack: comingSign(sign), off });
      ready(off.signal).then(
        () => {
          if (waiting !== mine) return;
          over();
          go();
        },
        (error: unknown) => {
          // (Dropped: the comic is being left.)
          if (!off.signal.aborted && !(error instanceof ComicDropped))
            throw error;
        },
      );
    },
    over,
  };
}
