import { describe, expect, it } from "vitest";
import { callsOnCue, secretsOf } from "../../scripts/instagram/reels-2-0/dream";
import { LUMIWICK } from "../../scripts/instagram/reels-2-0/lumiwick-reel";
import { play } from "../../scripts/instagram/reels-2-0/play";
import {
  PRISMELL,
  SHIELD,
  TAKES,
} from "../../scripts/instagram/reels-2-0/prismell-reel";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { seenBy } from "../../scripts/instagram/reels-2-0/round";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import {
  DREAMER,
  FRIEND,
  SNOOZAKU,
  WRONG,
} from "../../scripts/instagram/reels-2-0/snoozaku-reel";

/** A scene as it is kept, and when (s) something is first so in it. */
function kept(name: string) {
  const { seed = 1, warm } = SCENES[name];
  const snaps: any[] = play(name, seed).snaps;
  const first = (is: (snap: any) => unknown) =>
    (snaps.findIndex((snap) => is(snap)) - warm) / FPS;
  return { snaps, first };
}

describe("Snoozaku's code", () => {
  const dreamer = kept("snoozaku-dreamer-sees");
  const friend = kept("snoozaku-friend-sees");

  it("is in the Dreamer's picture and in nobody else's", () => {
    const codes = dreamer.snaps.flatMap((s) => s.raidDream ?? []);
    expect(codes.length).toBeGreaterThan(5 * FPS);
    for (const code of codes)
      expect(code).toMatchObject({
        runes: ["star", "moon", "star"],
        full: true,
      });
    expect(friend.snaps.some((s) => "raidDream" in s)).toBe(false);
  });

  it("is the same fight through both pairs of eyes", () => {
    const shared = dreamer.snaps.map(({ raidDream: _, ...rest }) => rest);
    expect(seenBy(FRIEND, friend.snaps)).toEqual(seenBy(DREAMER, shared));
  });

  it("is called when the scene says, and solved without a mistake", () => {
    const { snaps, first } = friend;
    expect(first((s) => s.raid.dream)).toBeCloseTo(SNOOZAKU.dreams, 1);
    SNOOZAKU.calls.forEach((at, step) =>
      expect(
        first((s) => s.raid.runeCalls?.some((c: any) => c.step === step)),
      ).toBeCloseTo(at, 1),
    );
    expect(first((s) => s.raid.dreamsSolved)).toBeGreaterThan(
      SNOOZAKU.calls[2],
    );
    expect(snaps.at(-1).raid.dreamMistakes ?? 0).toBe(0);
  });

  it("does not begin with the sign that was wrong just before", () => {
    const { snaps } = kept("snoozaku-wrong");
    const wrong = snaps.findIndex((s) => s.raid.dreamMistakes);
    const lemur = snaps[wrong].players.find((p: any) => p.id === "me");
    expect(Math.hypot(lemur.x - 1100, lemur.y - 630)).toBeLessThan(70);
    const code = dreamer.snaps.find((s) => s.raidDream)!.raidDream;
    expect(code.runes[0]).not.toBe("moon");
  });

  it("costs all four when one of them steps on the wrong sign", () => {
    const { snaps, first } = kept("snoozaku-wrong");
    expect(first((s) => s.raid.dreamMistakes)).toBeCloseTo(WRONG, 1);
    const hp = (snap: any) =>
      snap.players.filter((p: any) => !p.raidBoss).map((p: any) => p.hp);
    const before = hp(snaps[0]);
    expect(before).toHaveLength(4);
    hp(snaps.at(-1)).forEach((now: number, i: number) =>
      expect(now).toBeLessThan(before[i]),
    );
    // Seen through the lemur's eyes, and neither code was the lemur's.
    expect(snaps.some((s) => "raidDream" in s)).toBe(false);
  });

  it("is no secret in a fight that has none, and nobody can call it", () => {
    expect(secretsOf({}, "me")).toEqual({});
    expect(() => callsOnCue({}, [1], () => 0)).toThrow("nobody calls signs");
  });
});

describe("the other bosses' riddles", () => {
  it("Prismell's shield bursts once somebody has carried the light", () => {
    const { first } = kept("prismell-light");
    expect(first((s) => s.raid.lightLinks?.length > 1)).toBeCloseTo(
      PRISMELL.carries,
      1,
    );
    expect(first((s) => s.raid.exposedUntil > s.time)).toBeCloseTo(
      PRISMELL.bursts,
      1,
    );
  });

  it("the same lance takes next to nothing off the shield, and all its worth once it has burst", () => {
    const lance = (name: string) => {
      const { snaps, first } = kept(name);
      const struck = (s: any) =>
        s.events.find(
          (e: any) => e.kind === "hit" && e.abilityId === "skyline-lance",
        );
      return { at: first(struck), takes: struck(snaps.find(struck)).value };
    };
    const shielded = lance("prismell-shield");
    expect(shielded.at).toBeCloseTo(SHIELD.lands, 1);
    expect(shielded.takes).toBe(TAKES.shielded);
    const open = lance("prismell-light");
    expect(open.at).toBeCloseTo(PRISMELL.lands, 1);
    expect(open.takes).toBe(TAKES.open);
  });

  it("Lumiwick flies, and comes down when all three fires burn", () => {
    const { snaps, first } = kept("lumiwick-fires");
    expect(first((s) => s.raid.airborne)).toBeCloseTo(LUMIWICK.flies, 1);
    const down = snaps.findIndex(
      (s, i) => !s.raid.airborne && snaps[i - 1]?.raid.airborne,
    );
    const burning = snaps[down].raid.braziers.filter(
      (b: any) => b.litUntil > snaps[down].time,
    );
    expect(burning).toHaveLength(3);
  });
});
