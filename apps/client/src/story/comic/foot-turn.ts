/**
 * Whose turn it is at the foot's right: Next while the page's panels play,
 * its replies once all has been said. Next stays till they come (it still
 * finishes what plays), so a reader always has a button to press; and the
 * replies take a press only a moment after they are seen, so a tap meant for
 * Next, or the second of a double tap, answers nothing.
 */
import { DOUBLE_TAP_MS } from "../press-guard";

export interface FootTurn {
  /** Next's turn, no reply on the page. */
  next(): void;
  /** The replies' (`markup`), `at` ms from now: till then their room is kept. */
  replies(markup: string, at: number): void;
  /** They come now, if they are still to come. */
  hurry(): void;
  close(): void;
}

/** `go`: the foot's right (.sc-go), with Next and the replies' group. */
export function footTurn(go: HTMLElement): FootTurn {
  const replies = go.querySelector<HTMLElement>(".sc-replies")!;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let coming = false;
  const come = () => {
    clearTimeout(timer);
    coming = false;
    go.classList.add("is-answering");
    timer = setTimeout(() => (replies.inert = false), DOUBLE_TAP_MS);
  };
  const turn = (markup: string) => {
    clearTimeout(timer);
    coming = !!markup;
    replies.innerHTML = markup;
    replies.hidden = !markup;
    replies.inert = true;
    go.classList.toggle("is-asking", !!markup);
    go.classList.remove("is-answering");
  };
  return {
    next: () => turn(""),
    replies(markup, at) {
      turn(markup);
      if (at > 0) timer = setTimeout(come, at);
      else come();
    },
    hurry: () => coming && come(),
    close: () => clearTimeout(timer),
  };
}
