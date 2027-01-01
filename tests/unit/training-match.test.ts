import { describe, expect, it } from "vitest";
import {
  blankInput,
  CHARACTERS,
  TRAINING_STEPS,
  trainingAction,
} from "../../packages/shared/src/index";
import { Arena } from "../../apps/server/src/simulation";
import { TrainingProgress } from "../../apps/server/src/training/progress";
import {
  newcomer,
  playTraining,
  press,
  trainingRoom,
  type Player,
} from "../helpers/training";

/** Runs the room with `player` until the step called `id` stops time. */
function stopAt(id: string) {
  const { room } = trainingRoom(TRAINING_STEPS.findIndex((s) => s.id === id));
  let seq = 0;
  for (let i = 0; i < 600 && !room.snapshot().training!.waiting; i++) {
    room.drainInputs();
    room.tick();
  }
  expect(room.snapshot().training!.waiting, `${id} stops time`).toBe(true);
  const [me, rival] = room.players;
  const send = (input: object) =>
    room.enqueue(me, { ...blankInput(), ...input, seq: ++seq });
  // A phone sends an input every tick, pressed or not.
  const run = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      if (!room.stopped) send({});
      room.drainInputs();
      room.tick();
    }
  };
  return { room, me, rival, send, run };
}
/** Everything in the room that time moves. */
const still = (room: Arena) =>
  JSON.stringify([
    room.time,
    room.players.map((p) => [p.x, p.y, p.hp, p.ult, p.cooldowns, p.statuses]),
    room.zones,
    room.projectiles,
    room.events,
  ]);

describe("the lesson", () => {
  it("is finished by a newcomer who presses only what is lit, and won", () => {
    const { room, reports, steps } = trainingRoom();
    const played = playTraining(room, newcomer);
    expect(room.winner).toBe("me");
    expect(reports).toEqual([
      expect.objectContaining({ result: "done", reached: 8 }),
    ]);
    expect(steps).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(played.stops).toEqual([
      "coals",
      "mortar",
      "curtain",
      "dash",
      "ultimate",
    ]);
    expect(played.seconds).toBeLessThan(60);
  });

  // Each of these once had a way to hang or to lose.
  const players: Record<string, Player> = {
    "walks in circles and only presses what is lit": (room, t) =>
      room.snapshot().training!.waiting
        ? newcomer(room, t)
        : { dx: Math.cos(t / 90), dy: Math.sin(t / 90) },
    "mashes everything": (room, t) => ({
      dx: Math.sin(t / 20),
      dy: Math.cos(t / 33),
      basic: t % 7 < 4,
      skill: t % 11 === 0 ? (t / 11) % 4 : -1,
      dash: t % 50 === 0,
      aimX: room.players[1].x,
      aimY: room.players[1].y,
    }),
    "has the mouse in a corner": (room, t) => ({
      ...newcomer(room, t),
      aimX: 0,
      aimY: 0,
    }),
    "puts the phone down for the last fight": (room, t) =>
      TRAINING_STEPS[room.step]?.id === "finish" ? {} : newcomer(room, t),
  };
  it.each(Object.entries(players))("a player who %s wins", (_name, player) => {
    const { room } = trainingRoom();
    const played = playTraining(room, player);
    expect(room.phase).toBe("finished");
    expect(room.winner).toBe("me");
    expect(played.lowest).toBeGreaterThan(0);
  });

  it("waits for a first walk however long it takes, then goes on", () => {
    const { room, steps } = trainingRoom();
    playTraining(room, () => ({}), 60);
    expect(steps).toEqual([]);
    playTraining(room, newcomer, 10);
    expect(steps).toContain(1);
  });

  it("passes a skill the player already landed, without a stop", () => {
    const { room } = trainingRoom(1);
    const coals = CHARACTERS.pyranda.skills[1].id;
    const { stops } = playTraining(room, (r, t) =>
      t === 0 ? { skill: 1, aimX: r.players[1].x, aimY: 450 } : newcomer(r, t),
    );
    expect(room.players[0].stats.skills).toBeGreaterThan(0);
    expect(stops).not.toContain("coals");
    expect(coals).toBe("hot-coals");
  });
});

describe("the stop", () => {
  const waits = TRAINING_STEPS.filter((s) => "action" in s).map((s) => s.id);
  it.each(waits)("%s: nothing moves, whatever else is pressed", (id) => {
    const { room, me, send, run } = stopAt(id);
    const before = still(room);
    const action = trainingAction(room.step)!;
    for (const other of [
      "basic",
      "dash",
      "skill0",
      "skill1",
      "skill2",
      "skill3",
    ] as const)
      if (other !== action) send({ dx: 1, jump: true, ...press(other) });
    run(300);
    expect(still(room)).toBe(before);
    // Answered all the same, or the phone would send them again for ever.
    expect(me.ack).toBe(5);
  });
  it.each(waits)("%s: the press that is lit starts time and works", (id) => {
    const { room, me, send, run } = stopAt(id);
    const casts = me.stats.skills;
    const action = trainingAction(room.step)!;
    send({ skill: action === "skill0" ? 1 : 0 });
    send(press(action));
    run(1);
    expect(room.stopped).toBe(false);
    if (action === "basic")
      expect(room.projectiles.some((p) => p.owner === me.id)).toBe(true);
    else if (action === "dash") expect(me.dashAt).toBeGreaterThan(room.time);
    else {
      // The ultimate winds up first.
      for (let i = 0; i < 40 && me.stats.skills === casts; i++) run(1);
      expect(me.stats.skills).toBe(casts + 1);
      if (action === "skill3") expect(me.ult).toBeLessThan(50);
      else
        expect(me.cooldowns[Number(action.slice(5))]).toBeGreaterThan(
          room.time,
        );
    }
  });
  it("a dash in any direction, or none, leaves the Bloom", () => {
    for (let turn = -1; turn < 8; turn++) {
      const { room, me, send, run } = stopAt("dash");
      const angle = (turn * Math.PI) / 4;
      send({
        dash: true,
        dx: turn < 0 ? 0 : Math.cos(angle),
        dy: turn < 0 ? 0 : Math.sin(angle),
      });
      run(20);
      expect(me.statuses.some((s) => s.kind === "freeze")).toBe(false);
      expect(TRAINING_STEPS[room.step].id).toBe("ultimate");
    }
  });
  it("holds for the skip question, even for the press that is lit", () => {
    const { room, send, run } = stopAt("mortar");
    room.hold(true);
    send(press("skill0"));
    run(30);
    expect(room.stopped).toBe(true);
    room.hold(false);
    send(press("skill0"));
    run(1);
    expect(room.stopped).toBe(false);
  });
  it("a lost connection drops the hold and plays the step again", () => {
    const { room } = trainingRoom(5);
    for (let i = 0; i < 20; i++) room.tick();
    expect(room.stopped).toBe(false);
    room.hold(true);
    room.phase = "paused";
    room.tick();
    room.phase = "playing";
    room.tick();
    expect(room.stopped).toBe(false);
    expect(room.zones).toEqual([]);
    expect(TRAINING_STEPS[room.step].id).toBe("dash");
  });
  it("is in no other room", () => {
    for (const key of ["stopped", "hold", "skip"])
      expect(key in new Arena("X"), key).toBe(false);
    expect(new Arena("X").snapshot().training).toBeUndefined();
  });
});

it("remembers the step reached for a day, per account", () => {
  let now = 0;
  const kept = new TrainingProgress(() => now);
  kept.reached("a", 4);
  expect([kept.from("a"), kept.from("b")]).toEqual([4, 0]);
  now = 25 * 3600 * 1000;
  expect(kept.from("a")).toBe(0);
});
