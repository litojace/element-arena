import { expect, it } from "vitest";
import type { GameEvent, Snapshot } from "@arena/shared";
import { eventSound } from "../../apps/client/src/battle-sounds";
import { roundOutcome } from "../../apps/client/src/battle/round-outcome";
import { GAME_LEVEL } from "../../apps/client/src/game-audio/levels";
import { MATCH_SOUNDS } from "../../apps/client/src/game-audio/match-sounds";
import { MatchTracker } from "../../apps/client/src/game-audio/match-tracker";
import { raid } from "./raid-snapshots";

const cues = (...snapshots: Snapshot[]) => {
  const tracker = new MatchTracker();
  return snapshots.flatMap((s) => tracker.observe(s, "me")).map((c) => c.part);
};
/** What `me` hears of a server's event. */
const hears = (event: object, view: object = {}) =>
  eventSound({ id: 1, x: 0, y: 0, ...event } as unknown as GameEvent, {
    me: "me",
    ...view,
  })?.recorded?.sounds.map((s) => s.part);

/** A Spire floor; what matters to a test is set over it. */
const floor = (time: number, spire: object, more: object = {}) => {
  const s = raid(time, {
    raid: {
      bossId: "raid-boss",
      rites: {},
      spire: {
        floor: 1,
        kind: "wave",
        wave: 1,
        waves: 2,
        echoesLeft: 1,
        spawns: [],
        blessings: {},
        ...spire,
      },
    },
  });
  return Object.assign(s, more);
};
const echo = (hp: number, id = "echo-1") =>
  ({ players: [{ id, echo: true, hp, x: 900, y: 400 }] }) as object;

it("a round ends as it went for you", () => {
  const duel = (roundWinner: string | null, more: object = {}) =>
    ({
      phase: "intermission",
      players: [{ id: "me" }, { id: "p2" }],
      roundWinner,
      roundWinnerTeam: roundWinner && (roundWinner === "me" ? 0 : 1),
      ...more,
    }) as unknown as Snapshot;
  expect(roundOutcome(duel("me"), "me")).toEqual({ went: "won", last: false });
  expect(roundOutcome(duel("p2"), "me")?.went).toBe("lost");
  expect(roundOutcome(duel(null), "me")?.went).toBe("drawn");
  expect(roundOutcome(duel("p2"), "watcher")?.went).toBe("won");
  // A team-mate's round is yours, though the server names them.
  const pair = {
    players: [
      { id: "me", team: 1 },
      { id: "p2", team: 1 },
    ],
  };
  expect(roundOutcome(duel("p2", pair), "me")?.went).toBe("won");
  const round = (last: boolean) =>
    eventSound({ kind: "round", id: 1, x: 0, y: 0 } as unknown as GameEvent, {
      me: "me",
      round: { went: "lost", last },
    })!.recorded!;
  expect(round(false).sounds[0].part).toBe("round-lost");
  expect(round(true).volume).toBeLessThan(round(false).volume);
});
it("tells what you picked up, and hears nobody else's", () => {
  const heal = { kind: "heal", owner: "me", value: 12 };
  expect(hears(heal)).toEqual(["heal"]);
  expect(hears({ ...heal, abilityId: "energy-orb" })).toEqual(["energy"]);
  expect(hears({ ...heal, owner: "p2" })).toBeUndefined();
  // In a raid, a heal of nothing is a step of the boss's puzzle.
  expect(hears({ ...heal, value: 0 }, { raid: true })).toEqual(["step"]);
  expect(hears({ kind: "orb", color: 0x7dffb0 })).toEqual(["orb"]);
  expect(hears({ kind: "orb", color: 0xffd166 })).toEqual(["orb-energy"]);
  expect(hears({ kind: "orb", owner: "me" })).toEqual(["energy"]);
  expect(hears({ kind: "orb", owner: "p2" })).toBeUndefined();
});
it("keeps what comes often under every hit and warning", () => {
  const often = ["orb", "orb-energy", "gem", "heal", "energy", "step"] as const;
  const loud = Math.min(
    GAME_LEVEL.warning,
    GAME_LEVEL.taken,
    GAME_LEVEL.dealtHeavy,
  );
  for (const part of often)
    expect(MATCH_SOUNDS.parts[part].db, part).toBeLessThan(loud - 4);
});
it("follows a floor of the Spire from its Echoes to its stairs", () => {
  const ring = { id: 7, x: 900, y: 400, at: 2, character: "voltkit" };
  expect(
    cues(
      floor(1, { spawns: [] }),
      floor(1.1, { spawns: [ring, { ...ring, id: 8 }] }),
      floor(1.2, { spawns: [ring, { ...ring, id: 8 }] }),
      floor(1.9, {}, echo(50)),
      floor(2.0, { echoesLeft: 0 }, echo(0)),
      floor(2.1, { echoesLeft: 0 }, echo(0)),
      floor(2.2, { wave: 2, echoesLeft: 1 }, echo(50, "echo-2")),
      floor(2.3, { wave: 2, echoesLeft: 0, clearedAt: 2.3 }),
    ),
  ).toEqual(["echo-soon", "echo-beaten", "wave-cleared", "floor-cleared"]);
});
it("a captain's call is heard once, and its own fall is not an Echo's", () => {
  const ring = (id: number) => ({ id, x: 1, y: 2 });
  const elite = { kind: "elite", waves: 1, eliteId: "echo-1" };
  expect(
    cues(
      floor(1, elite, echo(500)),
      floor(1.1, { ...elite, spawns: [ring(1)] }, echo(200)),
      floor(1.2, { ...elite, spawns: [ring(2)] }, echo(200)),
      floor(1.3, elite, echo(0)),
    ),
  ).toEqual(["escorts", "echo-soon"]);
});
it("leaves a boss's floor to the boss's own fall", () => {
  expect(
    cues(
      floor(1, { kind: "boss" }),
      floor(1.1, { kind: "boss", clearedAt: 1 }),
    ),
  ).toEqual([]);
});
it("hears your choice, a party's ping and the raid's horn, once each", () => {
  const at = (time: number, more: object) =>
    raid(time, { raid: { rites: {}, ...more } });
  const ping = (id: number, playerId: string) => ({
    pings: [{ id, playerId, kind: "go", until: 9 }],
  });
  expect(
    cues(
      at(1, {}),
      at(1.1, { rites: { me: ["core"] } }),
      at(1.2, { rites: { me: ["core"], p2: ["core"] }, ...ping(1, "p2") }),
      at(1.3, { rites: { me: ["core"], p2: ["core"] }, ...ping(1, "p2") }),
      at(1.4, { rites: { me: ["core"] }, ...ping(2, "me") }),
      at(1.5, { rites: { me: ["core"] }, enrage: 1 }),
    ),
  ).toEqual(["chosen", "ping", "enrage"]);
});
it("starts fresh in another room, or after a gap", () => {
  const cleared = { clearedAt: 1 };
  expect(cues(floor(1, {}), floor(9, cleared))).toEqual([]);
  expect(
    cues(floor(1, {}, { code: "A" }), floor(1.1, cleared, { code: "B" })),
  ).toEqual([]);
});
