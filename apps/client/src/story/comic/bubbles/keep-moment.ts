/**
 * Draw something again without its animations starting over: each one of
 * the new drawing goes on from the moment the same one of the old had
 * reached (they come in the drawing's order). A first drawing has none to
 * go on from; nor has one with other animations than before.
 */
export function keepMoment(drawing: Element, draw: () => void) {
  const all = () => drawing.getAnimations({ subtree: true });
  const reached = all().map((a) => a.currentTime);
  draw();
  if (!reached.length) return;
  const now = all();
  if (now.length !== reached.length) return;
  now.forEach((a, i) => (a.currentTime = reached[i]));
}
