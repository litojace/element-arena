// The champions the comic stickers show, as the game draws them now
// (championDrawings, story/stickers/paint/sticker-art.ts): one hash each.
// `paint.spec.ts` notes them beside the pictures; tests/unit/stickers.test.ts
// fails for a champion redrawn since, so no sticker keeps an old body
// unnoticed. The drawings are made in the page or by vitest and handed in:
// the comic's cast they come with can't be loaded by Playwright itself.
import { createHash } from "node:crypto";

/**
 * The same drawing with its computed numbers to twelve digits: the page's
 * engine and Node's can differ in the sixteenth of a sine or an angle
 * (Auralynx's wrist, 1 Jan), which nobody can see.
 */
const steady = (drawn: string) =>
  drawn.replace(/-?\d+\.\d{10,}/g, (n) => String(+(+n).toPrecision(12)));

export const championHashes = (
  drawings: Record<string, string>,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(drawings)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([id, drawn]) => [
        id,
        createHash("sha256").update(steady(drawn)).digest("hex"),
      ]),
  );
