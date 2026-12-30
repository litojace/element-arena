/** The film's sound script is made from its scenes and says what they say
 *  (scripts/series). */
import { readFileSync } from "node:fs";
import { format } from "prettier";
import { expect, test } from "vitest";
import { FPS } from "../../scripts/series/engine/scene";
import { EPISODE_1 } from "../../scripts/series/episodes/ep1/episode";
import { changesOf } from "../../scripts/series/seams";
import { SHOTS } from "../../scripts/series/episodes/ep1/shots";
import { episode1SoundScript } from "../../scripts/series/episodes/ep1/sound-script";

test("every shot has a line in the sound script, and only those", () => {
  const { cuts, seams } = changesOf(EPISODE_1);
  expect(SHOTS.map(({ at }) => Math.round(at * FPS))).toEqual(
    [0, ...cuts, ...seams].sort((a, b) => a - b),
  );
});
test("episode 1's sound script is up to date (sound-script.mts)", async () => {
  const written = readFileSync(
    new URL("../../docs/series/episode-1-sound-script.md", import.meta.url),
    "utf8",
  );
  expect(written).toBe(
    await format(episode1SoundScript(), { parser: "markdown" }),
  );
}, 60_000);
