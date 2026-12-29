/** Where you and a story's other body touch, on the screen (px). */
import type { Snapshot } from "@arena/shared";
import { wordPlace, type WordScene } from "../floor/story-word";

export function touchPoint(
  scene: Omit<WordScene, "callouts">,
  state: Snapshot | undefined,
  you: string | undefined,
  drawnAt: (id: string) => { x: number; y: number } | undefined,
): { x: number; y: number } | undefined {
  const two = (state?.players ?? [])
    .filter((p) => p.body || p.id === you)
    .flatMap((p) => drawnAt(p.id) ?? []);
  if (two.length !== 2) return undefined;
  const at = wordPlace(
    scene,
    (two[0].x + two[1].x) / 2,
    (two[0].y + two[1].y) / 2,
  );
  return at && { x: at.left, y: at.top };
}
