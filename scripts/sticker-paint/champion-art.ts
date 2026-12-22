// The champions the comic stickers show, as the game draws them now: one hash
// each over the drawing in the moods its stickers use. `paint.spec.ts` notes
// them beside the pictures; tests/unit/stickers.test.ts fails for a champion
// redrawn since, so no sticker keeps an old body unnoticed.
import { createHash } from "node:crypto";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { championsShown } from "../../apps/client/src/story/stickers/paint/sticker-art";

export function championArt(): Record<string, string> {
  return Object.fromEntries(
    [...championsShown()]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([id, { moods }]) => {
        const hash = createHash("sha256");
        for (const mood of [...moods].sort())
          hash.update(`${mood}\0${creatureSvgRenderer(id, "down", mood)()}\0`);
        return [id, hash.digest("hex")];
      }),
  );
}
