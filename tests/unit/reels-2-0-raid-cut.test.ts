/** Reel 2's cut: its fights on the beats of its song (reels.ts). */
import { describe, expect, it } from "vitest";
import { beatFrames, onBeats } from "../../scripts/instagram/reels-2-0/beats";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { RAID_FIGHTS } from "../../scripts/instagram/reels-2-0/raid-fights";
import { REELS } from "../../scripts/instagram/reels-2-0/reels";
import { cutsOf } from "../../scripts/instagram/reels-2-0/timing";

const { shots, ...rest } = REELS["2-raid-bosses"];
const cuts = cutsOf({ shots, ...rest });

describe("the seven bosses' cut", () => {
  it("shows every fight once, no further than its film goes", () => {
    expect(shots.map((s) => s.film)).toEqual(Object.keys(RAID_FIGHTS));
    for (const { film, from, seconds } of shots)
      expect(from + seconds, film).toBeLessThanOrEqual(
        RAID_FIGHTS[film].seconds,
      );
  });

  it("cuts on beats, without drifting off them", () => {
    for (const { film, start } of cuts) {
      const beats = start / beatFrames("raid");
      const off = Math.abs(beats - Math.round(beats)) * beatFrames("raid");
      expect(off, `${film}: frames off its beat`).toBeLessThanOrEqual(0.5);
    }
  });

  it.each(cuts.slice(0, -1))("lands $film's blow on a half beat", (cut) => {
    const [blow] = play(cut.film, 1).blows;
    const at = cut.start + Math.round(blow * FPS) - cut.from;
    const half = beatFrames("raid") / 2;
    const nearest = Math.round(Math.round(at / half) * half);
    expect(Math.abs(at - nearest), "frames off").toBeLessThanOrEqual(1);
  });

  it("counts each shot from the beat before it, not from its frame", () => {
    // 12.86 frames a beat: 13, 13, 13, 12.
    const frames = onBeats("raid", [1, 1, 1, 1]).map((s) => Math.round(s * 30));
    expect(frames).toEqual([13, 13, 13, 12]);
  });
});
