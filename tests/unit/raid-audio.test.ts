import { expect, it } from "vitest";
import type { Snapshot } from "@arena/shared";
import { raidPattern } from "../../packages/shared/src/raid";
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../packages/shared/src/raid-roster";
import { BOSS_SOUNDS } from "../../apps/client/src/game-audio/bosses";
import { GameAudio } from "../../apps/client/src/game-audio/game-audio";
import { RaidAudio } from "../../apps/client/src/game-audio/raid-audio";
import type { ClipCall } from "../../apps/client/src/skill-audio/skill-audio";
import { raid } from "./raid-snapshots";

/** What `me` hears of these snapshots, with every sheet there. */
async function heard(...snapshots: Snapshot[]) {
  const calls: ClipCall[] = [];
  const game = new GameAudio(
    (call) => {
      calls.push(call);
      return { fade() {} };
    },
    async () => new ArrayBuffer(1),
  );
  await game.want(
    {
      decodeAudioData: (_: ArrayBuffer, done: (b: unknown) => void) => done({}),
    } as unknown as BaseAudioContext,
    snapshots[0].raid!.boss,
  );
  const audio = new RaidAudio(game, () => {});
  for (const s of snapshots) audio.observe(s, "me");
  return calls;
}
const keys = (calls: ClipCall[]) => calls.map((c) => c.key);

it("never tells by ear which Inkpurr is real", async () => {
  // Every copy winds up the same pulse on screen; the raid knows which is it.
  const yard = (time: number, x: number, more: object = {}) =>
    raid(time, {
      boss: { x },
      ...more,
      raid: { boss: "gloomshade", decoys: [{ id: 1, x: 200, y: 400 }] },
    });
  for (const kind of ["pulse", "split", "lunge"]) {
    const warned = { warnings: [{ id: 1, kind, at: 2, x: 1500, y: 400 }] };
    const calls = await heard(
      yard(0, 1500),
      yard(1, 1500, warned),
      yard(2, 1500),
    );
    expect(keys(calls)).toEqual([`boss:${kind}:warning`, `boss:${kind}:hit`]);
    expect(calls.map((c) => c.pan)).toEqual([0, 0]);
  }
});
it("gives a fuse only to the raiders it is on", async () => {
  const marked = (...ids: string[]) =>
    raid(1, {
      raid: { boss: "emberwing" },
      warnings: ids.map((targetId, id) => ({
        id,
        kind: "heat-mark",
        at: 3.6,
        targetId,
      })),
    });
  const start = raid(0, { raid: { boss: "emberwing" } });
  expect(keys(await heard(start, marked("p2", "me")))).toEqual([
    "boss:heat-mark:warning",
  ]);
  expect(await heard(start, marked("p2", "p3"))).toEqual([]);
});
it("sounds every other ember of a rain", async () => {
  const sky = { raid: { boss: "emberwing" } };
  const rain = Array.from({ length: 8 }, (_, id) => ({
    id,
    kind: "ember-rain",
    at: 2 + 0.18 * id,
  }));
  const landing = rain.map(({ at }) =>
    raid(at, { ...sky, warnings: rain.filter((w) => w.at > at) }),
  );
  const calls = await heard(
    raid(0, sky),
    raid(1, { ...sky, warnings: rain }),
    ...landing,
  );
  expect(keys(calls)).toEqual([
    "boss:ember-rain:warning",
    ...Array.from({ length: 4 }, () => "boss:ember-rain:hit"),
  ]);
});
it("every boss warns of every attack in its raid, and has its end", () => {
  // Read off the raid's own lists, so a new attack without a sound fails.
  // Three strike nobody: a mark, its own plus or minus, and a dream's start.
  const props = ["polarity", "dream-sequence", "twin-dream"];
  for (const id of Object.keys(RAID_BOSSES) as RaidBossId[]) {
    const { attacks, moments } = BOSS_SOUNDS[id];
    expect(moments.chapter && moments.beaten, id).toBeDefined();
    const kinds = [1, 2, 3].flatMap((phase) => [
      ...raidPattern(phase, 3, 4, id),
      ...raidPattern(phase, 3, 4, id, "ascendant"),
    ]);
    for (const kind of new Set(kinds))
      if (!props.includes(kind))
        expect(attacks[kind]?.warning, `${id} ${kind}`).toBeDefined();
  }
});
it("says at once that a long mark lies on a raider, then counts its end", async () => {
  // Bound Wicks lie on two raiders for longer than their fuse's sound.
  const sky = { raid: { boss: "emberwing", variant: "ascendant" } };
  const wicks = {
    ...sky,
    warnings: ["p2", "p3"].map((targetId, id) => ({
      id,
      kind: "bound-wicks",
      at: 10,
      targetId,
    })),
  };
  const calls = await heard(
    raid(0, sky),
    ...[1, 2, 5, 7.5, 9].map((time) => raid(time, wicks)),
    raid(10, sky),
  );
  expect(keys(calls)).toEqual([
    "boss:bound-wicks:begins",
    "boss:bound-wicks:warning",
    // Both bursts in the same moment: one plays (SkillAudio's gap).
    "boss:bound-wicks:hit",
    "boss:bound-wicks:hit",
  ]);
});
it("chimes once for each step a raider turns Prismell's mirror", async () => {
  // Quick taps: a mirror steps every 0.1 s, with snapshots between the steps.
  const mirrorAt = (time: number, steps: number) =>
    raid(time, {
      raid: {
        boss: "prismatail",
        mirrors: [{ x: 400, y: 300, angle: (steps * Math.PI) / 4 }],
      },
    });
  const calls = await heard(
    mirrorAt(1, 0),
    mirrorAt(1.1, 1),
    mirrorAt(1.15, 1),
    mirrorAt(1.2, 2),
    mirrorAt(1.3, 3),
    mirrorAt(1.35, 3),
  );
  expect(keys(calls)).toEqual(Array(3).fill("boss:turn"));
  // Closer together than this, they would count as one moment.
  for (const call of calls) expect(call.gap).toBeLessThan(0.1);
});
it("says which charge is yours, when it flips, and that both twins are safe", async () => {
  const twins = (time: number, stormMirror?: object, warnings: object[] = []) =>
    raid(time, {
      raid: { boss: "storm-twins", variant: "ascendant", stormMirror },
      warnings,
    });
  const mirror = {
    startedAt: 1,
    until: 9,
    flipAt: 5,
    signs: [
      { playerId: "me", sign: 1 },
      { playerId: "p2", sign: -1 },
    ],
    twins: [],
  };
  const charge = [
    twins(0),
    twins(1, mirror),
    twins(4, mirror),
    twins(5, mirror),
  ];
  const mine = ["boss:plus", "boss:minus"];
  expect(keys(await heard(...charge, twins(6)))).toEqual([
    ...mine,
    "boss:discharged",
  ]);
  // A twin left charged bursts instead, under the charge's own name.
  const burst = { id: 9, kind: "mirror-charge", overload: true, at: 7 };
  expect(
    keys(await heard(...charge, twins(6, undefined, [burst]), twins(7))),
  ).toEqual([...mine, "boss:overload:warning", "boss:overload:hit"]);
});
