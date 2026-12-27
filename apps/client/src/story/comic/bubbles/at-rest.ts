/**
 * Look at a panel as it stands once everything in it has come to rest (its
 * camera, its words), whatever moment it is: its animations are put at
 * their ends, `look` runs, and they go back to where they were, on the same
 * frame. Nothing restarts and nothing shows.
 */
export function atRest<T>(panel: Element, look: () => T): T {
  const moved: [Animation, CSSNumberish | null][] = [];
  for (const animation of panel.getAnimations({ subtree: true })) {
    const end = animation.effect?.getComputedTiming().endTime;
    if (typeof end !== "number" || !Number.isFinite(end)) continue;
    moved.push([animation, animation.currentTime]);
    animation.currentTime = end;
  }
  try {
    return look();
  } finally {
    for (const [animation, time] of moved) animation.currentTime = time;
  }
}
