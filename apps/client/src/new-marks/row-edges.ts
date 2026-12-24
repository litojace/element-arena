/**
 * A row that scrolls sideways (the Wardrobe's fighters on a phone) can hold
 * a quiet mark past its edge: the same mark then stands at that edge, so a
 * new skin of a fighter off screen isn't missed.
 */
type Side = "left" | "right";
const edge = (side: Side) =>
  `<i class="lobby-badge is-new way-new is-gone row-edge-new is-${side}" aria-hidden="true"></i>`;
/** The row with a mark waiting at either end (watchRowEdges shows them). */
export const newPastEdges = (row: string) =>
  `<div class="new-row">${row}${edge("left")}${edge("right")}</div>`;

/** How near the row's end a mark already counts as past it: the row fades
 * there (themes/poster/shop-stage.css). */
const FADE = 14;

/** Keeps the edges' marks right; sync() after each render. */
export function watchRowEdges() {
  let box: HTMLElement | null = null;
  let seen: IntersectionObserver | undefined;
  /** The marks watched, and which end each is past. */
  const past = new Map<Element, Side | null>();
  const show = () => {
    for (const side of ["left", "right"] as const)
      box
        ?.querySelector(`.row-edge-new.is-${side}`)
        ?.classList.toggle("is-gone", ![...past.values()].includes(side));
  };
  const stop = () => {
    seen?.disconnect();
    past.clear();
  };
  return {
    sync(root: ParentNode) {
      const now = root.querySelector<HTMLElement>(".new-row");
      if (now !== box) {
        stop();
        box = now;
        seen = now?.firstElementChild
          ? new IntersectionObserver(
              (entries) => {
                for (const e of entries)
                  if (past.has(e.target))
                    past.set(
                      e.target,
                      e.isIntersecting || !e.rootBounds
                        ? null
                        : e.boundingClientRect.left < e.rootBounds.left
                          ? "left"
                          : "right",
                    );
                show();
              },
              {
                root: now.firstElementChild,
                rootMargin: `0px -${FADE}px`,
              },
            )
          : undefined;
      }
      if (!box || !seen) return;
      const marks = new Set(
        Array.from(
          box.firstElementChild!.querySelectorAll(".way-new:not(.is-gone)"),
        ),
      );
      for (const m of [...past.keys()])
        if (!marks.has(m)) {
          seen.unobserve(m);
          past.delete(m);
        }
      for (const m of marks)
        if (!past.has(m)) {
          past.set(m, null);
          seen.observe(m);
        }
      show();
    },
    stop,
  };
}
