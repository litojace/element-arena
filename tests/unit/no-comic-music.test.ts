// A story comic has no music (owner, 31 Dec): its sounds matter more and are
// hard to hear over it, and a tap on Next would cut it about. The scene's
// song is held down while one is open (comic-cues.ts).
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const COMIC = join(__dirname, "../../apps/client/src/story/comic");

it("no comic reaches for the game's songs", () => {
  const reaching = readdirSync(COMIC, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts"))
    .filter((file) =>
      /from "[./]+\/(?:music\/|music-files|battle-music)/.test(
        readFileSync(join(COMIC, file), "utf8"),
      ),
    );
  expect(reaching).toEqual([]);
});
