/**
 * A box that scrolls up and down shows that there is more of it: its edges
 * fade where something is hidden past them (`has-more-above` /
 * `has-more-below`, ui/components.css), as a sideways row's do
 * (ui/scroll-rows.ts). For the middle of a results sheet (sheet-scroll.ts)
 * and the Notebook's lists (story/world/book-list.ts).
 *
 * Its size is read once per scroll frame, and when it or its content resizes
 * (the reward tiles arriving), never every frame of a battle.
 */

/** Mark `el`'s edges from now on; call what it returns to stop. */
export function watchScrollEdges(el: HTMLElement): () => void {
  let frame = 0;
  const mark = () => {
    frame = 0;
    if (!el.isConnected) return;
    const max = el.scrollHeight - el.clientHeight;
    const top = el.scrollTop;
    // toggle() with the state it already has changes nothing (no mutation).
    el.classList.toggle("has-more-above", max > 1 && top > 1);
    el.classList.toggle("has-more-below", max > 1 && top < max - 1);
  };
  const markSoon = () => {
    if (!frame) frame = requestAnimationFrame(mark);
  };
  el.addEventListener("scroll", markSoon, { passive: true });
  let sizes: ResizeObserver | undefined;
  if (typeof ResizeObserver === "function") {
    sizes = new ResizeObserver(markSoon);
    sizes.observe(el);
    for (const child of Array.from(el.children)) sizes.observe(child);
  }
  markSoon();
  return () => {
    cancelAnimationFrame(frame);
    el.removeEventListener("scroll", markSoon);
    sizes?.disconnect();
  };
}
