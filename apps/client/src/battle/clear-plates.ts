/** What stands over the fighters as page elements, not on the canvas. */
interface OverFighters {
  labels: ReadonlyMap<string, HTMLElement>;
  headMarks: { clear(): void };
  pingBadges: { clear(): void };
}
/**
 * Takes the name plates and the raiders' signals off the court when nothing
 * will draw them on: the canvas's last frame would leave each as it stood.
 * The scene's next frame of a fight shows again those that belong there.
 */
export function clearPlates({ labels, headMarks, pingBadges }: OverFighters) {
  for (const label of labels.values()) label.hidden = true;
  headMarks.clear();
  pingBadges.clear();
}
