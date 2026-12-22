/** The rings of light in a comic's panel (comic-panel.ts builds the panel). */
import { NOTE_TONES } from "../octave/note-colours";
import type { ComicPanel } from "./comic-types";
import { el } from "./panel-nodes";

/**
 * The rings of the eighth note (ComicPanel.rings): seven going out, one in
 * each Keeper's colour, and one coming back (story-last-note.css).
 */
export function ringsNode(at: NonNullable<ComicPanel["rings"]>) {
  const node = el("div", "sc-rings", {
    left: `${at.x}%`,
    bottom: `${at.bottom}%`,
  });
  NOTE_TONES.forEach((tone, i) =>
    node.append(
      el("i", "", {
        "--i": String(i),
        "--ring": tone,
      }),
    ),
  );
  node.append(el("i", "is-one"));
  node.setAttribute("aria-hidden", "true");
  return node;
}
