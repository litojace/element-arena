/**
 * Whose turn it is at the foot's right: Next while the page's panels play,
 * its replies once all has been said. Next stays till they come (it still
 * finishes what plays), so a reader always has a button to press; and the
 * replies take a press only a moment after they are seen, so a tap meant for
 * Next, or the second of a double tap, answers nothing. They come on the
 * bubbles' own clock: a CSS animation (story.css, sc-reply), never a timer
 * a slow phone would let run ahead of them.
 */
import { DOUBLE_TAP_MS } from "../press-guard";

export interface FootTurn {
  /** Next's turn, no reply on the page. */
  next(): void;
  /** The replies' (`markup`), `at` ms from now: till then their room is kept. */
  replies(markup: string, at: number): void;
  /** They come now, if they are still to come. */
  hurry(): void;
  /** The replies are up: Next has nothing left to do here. */
  readonly answering: boolean;
  close(): void;
}

/** `go`: the foot's right (.sc-go), with Next and the replies' group. */
export function footTurn(go: HTMLElement): FootTurn {
  const replies = go.querySelector<HTMLElement>(".sc-replies")!;
  let answerable: ReturnType<typeof setTimeout> | undefined;
  let coming = false;
  const come = () => {
    if (!coming) return;
    coming = false;
    go.classList.add("is-answering");
    answerable = setTimeout(() => (replies.inert = false), DOUBLE_TAP_MS);
  };
  const turn = (markup: string, at = 0) => {
    clearTimeout(answerable);
    coming = !!markup;
    replies.style.setProperty("--replies-at", `${at}ms`);
    replies.innerHTML = markup;
    replies.hidden = !markup;
    replies.inert = true;
    go.classList.toggle("is-asking", !!markup);
    go.classList.remove("is-answering");
    if (!at) come();
  };
  replies.addEventListener("animationstart", come);
  return {
    next: () => turn(""),
    replies: turn,
    hurry() {
      for (const a of replies.getAnimations({ subtree: true })) a.finish();
      come();
    },
    get answering() {
      return !replies.hidden && !coming;
    },
    close: () => clearTimeout(answerable),
  };
}
