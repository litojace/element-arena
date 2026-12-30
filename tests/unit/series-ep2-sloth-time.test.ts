/** Sloth Time's tune in episode 2: the spoon's clonk is its last note. */
import { expect, it } from "vitest";
import { EPISODE_2 } from "../../scripts/series/episodes/ep2/sound/script";
import { playMusic } from "../../scripts/series/sound/music";
import { theShot } from "../../scripts/series/episodes/ep2/plan/timed";
import { SOUNDS } from "../../scripts/series/episodes/ep2/plan/sounds";

it("falls so that the clonk comes where its last note would", () => {
  const clonk = SOUNDS[43].find(([what]) => what.includes("clonk"))!;
  const at = theShot(43).at + clonk[1];
  const cue = EPISODE_2.music.find(({ piece }) => piece === "slow-fall")!;
  expect(cue.to).toBeCloseTo(at, 2);
  expect(cue.from + playMusic(cue).lastNote).toBeCloseTo(at, 2);
});
