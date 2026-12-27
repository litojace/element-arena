/**
 * Runs `fit` on what a comic measures on the page (its bubbles, the words
 * lettered on things) while it is open: now, whenever a font comes in, and
 * whenever the comic's size changes. Returns the stop.
 */
export function keepFitted(
  layer: HTMLElement,
  fit: (why: { fonts: boolean }) => void,
): () => void {
  const fontsIn = () => fit({ fonts: true });
  document.fonts?.addEventListener("loadingdone", fontsIn);
  const watch =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(() => fit({ fonts: false }));
  watch?.observe(layer);
  fit({ fonts: false });
  return () => {
    document.fonts?.removeEventListener("loadingdone", fontsIn);
    watch?.disconnect();
  };
}
