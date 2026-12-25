/** What this needs of a scene object: whether Phaser would draw it now. */
interface Drawable {
  willRender(camera: Phaser.Cameras.Scene2D.Camera): boolean;
}

/**
 * How many objects of a scene's own list show in this frame, for the match
 * report (battle-perf.ts). The list's length says nothing of the work: the
 * effects engine keeps its unused pictures there, hidden, and has more of
 * them match after match.
 */
export function shownObjects(
  list: readonly Drawable[],
  camera: Phaser.Cameras.Scene2D.Camera,
): number {
  let shown = 0;
  for (const object of list) if (object.willRender(camera)) shown++;
  return shown;
}
