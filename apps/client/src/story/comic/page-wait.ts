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
  /** Wait for `ready`, then `go`, unless it is over before. */
  until(ready: Promise<void>, go: () => void): void;
  /** It is over: the page came, or the reader went elsewhere. */
  over(): void;
}

/** `sign`: the words' place in the comic's foot. */
export function pageWait(sign: HTMLElement): PageWait {
  let waiting: { takeBack: () => void } | undefined;
  const over = () => {
    waiting?.takeBack();
    waiting = undefined;
  };
  return {
    get on() {
      return waiting !== undefined;
    },
    until(ready, go) {
      over();
      const mine = (waiting = { takeBack: comingSign(sign) });
      ready.then(
        () => {
          if (waiting !== mine) return;
          over();
          go();
        },
        (error: unknown) => {
          // (Dropped: the comic is being left.)
          if (!(error instanceof ComicDropped)) throw error;
        },
      );
    },
    over,
  };
}
