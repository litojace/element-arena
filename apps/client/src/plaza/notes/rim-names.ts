/**
 * The names under the notes on the fountain's rim give way to the walkers'
 * name plates (docs/keeper-notes.md, "What you see"): "Do" beside "Nova"
 * read as one word, "DoNova". While a plate lies over a note's name or
 * touches it, that name fades out; its note stays, in its color.
 */
import {
  NOTE_IDS,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { stepTagAlpha, underCover, type CoverRect } from "../plaza-hud-cover";
import { rimNameBox, type Basin } from "./note-places";

export function rimNames(F: Basin) {
  const boxes = NOTE_IDS.map((id) => [id, rimNameBox(F, id)] as const);
  /** How plainly each name is seen (0..1); none: not on the rim now. */
  const seen = new Map<KeeperNoteId, number>();
  return {
    /** Each frame the marks show, `plates`: the walkers' name plates. */
    step(plates: readonly CoverRect[], dt: number) {
      for (const [id, box] of boxes) {
        const under = underCover(box, plates);
        // (Coming up with its mark, it is simply there or not.)
        seen.set(id, stepTagAlpha(seen.get(id) ?? (under ? 0 : 1), under, dt));
      }
    },
    /** The marks are gone. */
    rest: () => seen.clear(),
    of: (id: KeeperNoteId) => seen.get(id) ?? 1,
  };
}
export type RimNames = Pick<ReturnType<typeof rimNames>, "of">;
