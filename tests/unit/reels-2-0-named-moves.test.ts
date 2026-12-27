import { describe, expect, it } from "vitest";
import { CHARACTERS } from "../../packages/shared/src/index";
import { SKILL_ART_NAMES } from "../../apps/client/src/skill-art";
import { CHAMPION_REELS } from "../../scripts/instagram/reels-2-0/champion-reels";
import { movesCast } from "../../scripts/instagram/reels-2-0/named-moves";
import { wordsOver } from "../../scripts/instagram/reels-2-0/overlays";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import { cutsOf } from "../../scripts/instagram/reels-2-0/timing";
import { EDITS } from "../../scripts/instagram/reels-2-0/trials";

// The owner, 26 Dec: the moves are fine, "nhưng có kèm icon skill là gì sẽ hữu
// ích hơn".
describe.each(Object.entries(CHAMPION_REELS))("Reel %s", (_, reel) => {
  it("names one move in each shot, each with the game's own icon", () => {
    const first = reel.opening ? 1 : 0;
    expect(reel.moves!.map(({ shot }) => shot)).toEqual(
      [0, 1, 2, 3].map((i) => first + i),
    );
    for (const { move } of reel.moves!) expect(SKILL_ART_NAMES).toContain(move);
  });

  // The owner, 26 Dec: "bị thiếu skill đúng ko?"
  it("shows its champion's whole kit: three skills and the ultimate", () => {
    const { skills } = Object.values(CHARACTERS).find(
      ({ name }) => name === reel.opening!.name,
    )!;
    expect(reel.moves!.map(({ move }) => move).sort()).toEqual(
      skills.map(({ name }) => name).sort(),
    );
  });

  it("keeps each name up long enough to read, within its shot", () => {
    const cuts = cutsOf(reel);
    for (const { move, shot, after, stays } of reel.moves!) {
      expect(after, move).toBeGreaterThan(0);
      const left = cuts[shot].frames / FPS - after;
      expect(Math.min(left, stays), move).toBeGreaterThanOrEqual(1.75);
    }
  });
});

it("shows only one of a Reel's words at a time: a line makes way for a move", () => {
  for (const [name, reel] of Object.entries(EDITS)) {
    const words = wordsOver(name, reel).sort((a, b) => a.from - b.from);
    words.slice(1).forEach(({ picture, from }, i) => {
      expect(from, `${words[i].picture}, ${picture}`).toBeGreaterThanOrEqual(
        words[i].until,
      );
    });
  }
});

it("takes a move from the seat that casts it, till a moment after its blow", () => {
  const storm = SCENES["pyranda-storm"];
  const [named, ...more] = movesCast(storm, 0, { shot: 2, from: 0.5 });
  expect(more).toEqual([]);
  expect(named).toMatchObject({ move: "Chestnut Storm", shot: 2 });
  expect(named.after).toBeCloseTo(1.05);
  expect(named.stays).toBeCloseTo(2);
  expect(movesCast(storm, 1, { shot: 2, from: 0.5 })).toEqual([]);
});

it("names a boss film's ultimates, in order, and nothing else", () => {
  for (const [name, moves] of [
    ["cragmuff", ["Skyline Lance", "Full Moon", "Whiteout"]],
    ["tidelotl", ["Leaf Storm", "Thunderstorm"]],
  ] as const)
    expect(EDITS[name].moves!.map(({ move }) => move)).toEqual(moves);
});
