/** Who fights the seven bosses in Reel 2 (raid-fights.ts). */
import { describe, expect, it } from "vitest";
import { CHARACTERS } from "../../packages/shared/src/index";
import { RAID_FIGHTS } from "../../scripts/instagram/reels-2-0/raid-fights";

const shots = Object.entries(RAID_FIGHTS).map(([film, scene]) => ({
  film,
  party: scene.battle.fighters.map(([, champion], seat) => ({
    champion,
    casts: scene.script![seat].flatMap((act) =>
      "cast" in act ? [`${champion} ${act.cast}`] : [],
    ),
  })),
}));
const parts = shots.flatMap(({ party }) => party);

describe("the cast of the seven bosses' Reel", () => {
  it("has four friends in each fight, each with an answer", () => {
    expect(shots).toHaveLength(7);
    for (const { film, party } of shots) {
      expect(party, film).toHaveLength(4);
      for (const { champion, casts } of party)
        expect(casts.length, `${film}: ${champion}`).toBeGreaterThan(0);
    }
  });

  it("shows every champion, nobody more than twice", () => {
    const times = new Map<string, number>();
    for (const { champion } of parts)
      times.set(champion, (times.get(champion) ?? 0) + 1);
    expect([...times.keys()].sort()).toEqual(Object.keys(CHARACTERS).sort());
    expect([...times].filter(([, n]) => n > 2)).toEqual([]);
  });

  it("never shows the same move twice", () => {
    const casts = parts.flatMap((part) => part.casts);
    expect(casts.filter((move, i) => casts.indexOf(move) !== i)).toEqual([]);
  });
});
