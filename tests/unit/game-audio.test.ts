import { expect, it } from "vitest";
import type { GameEvent } from "@arena/shared";
import {
  SPIRE_ELITE_MECHANICS,
  SPIRE_FLOORS,
  SPIRE_ZONES,
  spireEliteFloor,
} from "../../packages/shared/src/spire";
import { eventSound } from "../../apps/client/src/battle-sounds";
import { BOSS_SOUNDS } from "../../apps/client/src/game-audio/bosses";
import { COURT_SOUNDS } from "../../apps/client/src/game-audio/court-sounds";
import { FIGHT_SOUNDS } from "../../apps/client/src/game-audio/fight-sounds";
import { GameAudio } from "../../apps/client/src/game-audio/game-audio";
import { GAME_LEVEL } from "../../apps/client/src/game-audio/levels";
import { MATCH_SOUNDS } from "../../apps/client/src/game-audio/match-sounds";
import { MENU_SOUNDS } from "../../apps/client/src/game-audio/menu-sounds";
import type { ClipCall } from "../../apps/client/src/skill-audio/skill-audio";

const hit = (o: Partial<GameEvent>, view: object = {}) =>
  eventSound({ kind: "hit", id: 1, x: 0, y: 0, value: 10, ...o } as GameEvent, {
    me: "me",
    ...view,
  });
const parts = (call: ReturnType<typeof hit>) =>
  call?.recorded?.sounds.map((s) => s.part);

it("every part names clips its sheet has", () => {
  const bosses = Object.values(BOSS_SOUNDS).map((b) => ({
    sheet: b.sheet,
    parts: [
      ...Object.values(b.attacks).flatMap((a) =>
        [a.warning, a.hit, a.run].filter((part) => part !== undefined),
      ),
      ...Object.values(b.moments),
      ...Object.values(b.props ?? {}),
    ],
  }));
  for (const { sheet, parts } of [
    FIGHT_SOUNDS,
    COURT_SOUNDS,
    MATCH_SOUNDS,
    MENU_SOUNDS,
    ...bosses,
  ])
    for (const part of Object.values(parts))
      for (const id of part.clips) expect(sheet.clips).toHaveProperty(id);
});
it("every Spire captain's borrowed attack has a sound, from its zone's boss", () => {
  for (const zone of Object.values(SPIRE_ZONES)) {
    const { elite } = SPIRE_FLOORS[spireEliteFloor(zone.id)!];
    const { attack } = SPIRE_ELITE_MECHANICS[elite!.mechanic];
    const sounds = BOSS_SOUNDS[zone.boss];
    // Polarity warns each raider with their own mark's sign.
    expect(
      attack === "polarity"
        ? sounds.props?.plus && sounds.props.minus
        : sounds.attacks[attack]?.warning,
      `${zone.boss} ${attack}`,
    ).toBeDefined();
  }
});
it("ranks a hit on you over your own, and yours over others'", () => {
  expect(GAME_LEVEL.taken).toBeGreaterThan(GAME_LEVEL.dealtHeavy);
  expect(GAME_LEVEL.dealtHeavy).toBeGreaterThan(GAME_LEVEL.dealt);
  expect(GAME_LEVEL.dealt).toBeGreaterThan(GAME_LEVEL.others);
  expect(hit({ target: "me", source: "p2" })!.priority).toBe(3);
  expect(hit({ target: "p2", source: "me" })!.priority).toBe(2);
  expect(hit({ target: "p2", source: "p3" })!.priority).toBe(1);
});
it("plays a hit by who is hit and how hard", () => {
  expect(parts(hit({ target: "me", source: "p2" }))).toEqual(["taken"]);
  expect(parts(hit({ target: "p2", source: "me" }))).toEqual(["land-light"]);
  // Boulder Swipe's 15 has weight; a lighter hit has not.
  const mine = (value: number) =>
    parts(hit({ target: "p2", source: "me", value }));
  expect(mine(15)).toEqual(["land-heavy"]);
  expect(mine(14)).toEqual(["land-light"]);
  const heavy = hit({ target: "p2", source: "me", value: 30, combo: true });
  expect(parts(heavy)).toEqual(["land-heavy", "combo"]);
  expect(parts(hit({ target: "p2", source: "me", ko: true }))).toEqual([
    "ko-yours",
  ]);
});
it("keeps the party's hits out of a raid, and your ticks to those on you", () => {
  expect(hit({ target: "boss", source: "p2" }, { raid: true })).toBeNull();
  expect(hit({ target: "boss", source: "me" }, { raid: true })).not.toBeNull();
  expect(hit({ target: "p2", source: "me", value: 2 })).toBeNull();
  expect(hit({ target: "me", source: "p2", value: 2 })).not.toBeNull();
});
it("fits a warning to its time by its speed, never past a limit", async () => {
  const played: ClipCall[] = [];
  const game = new GameAudio(
    (call) => void played.push(call),
    async () => new ArrayBuffer(1),
  );
  const context = {
    decodeAudioData: (_: ArrayBuffer, done: (b: unknown) => void) => done({}),
  } as unknown as BaseAudioContext;
  await game.want(context, "grumblecrag");
  expect(game.hasBoss("grumblecrag")).toBe(true);
  const slam = BOSS_SOUNDS.grumblecrag.attacks.slam!.warning!;
  const length = BOSS_SOUNDS.grumblecrag.sheet.clips[slam.clips[0]].length;
  for (const fit of [length / 1.1, 0.1])
    game.playPart("grumblecrag", "slam", slam, {
      key: "k",
      gap: 0,
      priority: 3,
      pan: 0,
      volume: 1,
      fit,
    });
  expect(played.map((c) => c.rate)).toEqual([expect.closeTo(1.1), 1.25]);
  // Back in the Lobby the boss's go.
  await game.want(context);
  expect(game.hasBoss("grumblecrag")).toBe(false);
});
it("never gives a hidden rival away: only what is on screen sounds", () => {
  // In stealth, underground or as a mine laid, a rival does all of these
  // unseen. (Their skills' own check is skill-audio's; a hit ends stealth.)
  for (const kind of [
    "dash",
    "jump",
    "land",
    "heal",
    "burst",
    "impact",
  ] as const)
    for (const raid of [false, true])
      expect(
        hit({ kind, owner: "p2", target: undefined } as object, { raid }),
        kind,
      ).toBeNull();
});
