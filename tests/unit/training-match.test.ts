import { describe, expect, it } from "vitest";
import {
  blankInput,
  CHARACTERS,
  leadsOut,
  RULES,
  TRAINING_STEPS,
  trainingAction,
  useObstacles,
  wayMove,
  WAYS,
} from "../../packages/shared/src/index";
import { Arena } from "../../apps/server/src/simulation";
import { findWayOut } from "../../apps/server/src/training/way-out";
import { TrainingProgress } from "../../apps/server/src/training/progress";
import {
  newcomer,
  playTraining,
  press,
  trainingRoom,
  type Player,
} from "../helpers/training";

/** Runs the room with `player` until the step called `id` stops time. */
function stopAt(id: string, player: Player = () => undefined) {
  const { room } = trainingRoom(TRAINING_STEPS.findIndex((s) => s.id === id));
  let seq = 0;
  for (let i = 0; i < 600 && !room.snapshot().training!.waiting; i++) {
    const input = player(room, i);
    if (input)
      room.enqueue(room.players[0], {
        ...blankInput(),
        ...input,
        seq: ++seq,
      });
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

describe("the curtain", () => {
  /** Raises it, then plays `player` until the next step; says what came. */
  const raise = (player: () => object) => {
    const { room, me, send } = stopAt("curtain");
    const hp = me.hp,
      raised = room.time,
      died: number[] = [],
      flying = new Set<number>();
    let stops = 0;
    send(press("skill2"));
    while (TRAINING_STEPS[room.step].id === "curtain") {
      for (const p of room.projectiles) if (p.owner !== me.id) flying.add(p.id);
      room.drainInputs();
      room.tick();
      if (room.stopped) stops++;
      for (const id of flying)
        if (!room.projectiles.some((p) => p.id === id)) {
          flying.delete(id);
          died.push(room.time - raised);
        }
      send(player());
    }
    return { me, hp, died, stops, seconds: room.time - raised, room };
  };
  it("stops her next shots too, in a row, before anything else comes", () => {
    const { me, hp, died, stops, seconds } = raise(() => ({}));
    expect(died).toHaveLength(4);
    // All while the curtain burns (3 s), none further apart than a glance.
    expect(died.at(-1)).toBeLessThan(3);
    for (let i = 1; i < died.length; i++)
      expect(died[i] - died[i - 1]).toBeLessThan(0.8);
    expect(seconds).toBeGreaterThan(died.at(-1)!);
    expect([stops, me.hp]).toEqual([0, hp]);
  });
  it.each([
    ["walks out from behind it", { dy: 1 }],
    ["walks through it, at her", { dx: -1 }],
    ["runs away", { dx: 1, dash: true }],
  ])("a player who %s isn't hurt, and the lesson goes on", (_name, input) => {
    const { me, hp, seconds } = raise(() => input);
    expect(me.hp).toBe(hp);
    expect(seconds).toBeLessThan(4.2);
  });
  it("raised before time stops for it, it shows the same", () => {
    const { room } = trainingRoom(4);
    const { stops } = playTraining(
      room,
      (r, t) =>
        r.step === 4 && t === 3
          ? { ...press("skill2"), aimX: r.players[1].x, aimY: r.players[1].y }
          : r.step > 5
            ? undefined
            : newcomer(r, t),
      12,
    );
    expect(stops).not.toContain("curtain");
    expect(stops).toContain("dash");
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
  /** In the ice, having walked `way` while it grew (-1: stood still). */
  const inTheIce = (way: number) => {
    const at = stopAt("dash", (room) =>
      room.zones.length && way >= 0 ? wayMove(way) : {},
    );
    return { ...at, out: at.room.snapshot().training!.way! };
  };
  const everyWay = Array.from({ length: WAYS }, (_, way) => way);
  it("a dash from anywhere in the ice, any way or none, leaves it", () => {
    for (const walked of [-1, ...everyWay])
      for (let turn = -1; turn < WAYS * 2; turn++) {
        const { room, me, send, run } = inTheIce(walked);
        const angle = (turn * Math.PI) / WAYS;
        send({
          dash: true,
          dx: turn < 0 ? 0 : Math.cos(angle),
          dy: turn < 0 ? 0 : Math.sin(angle),
        });
        run(20);
        const how = `walked ${walked}, dashed ${turn}`;
        expect(
          me.statuses.some((s) => s.kind === "freeze"),
          how,
        ).toBe(false);
        expect(TRAINING_STEPS[room.step].id, how).toBe("ultimate");
      }
  });
  it("shows a way that leads out, off from the rival and round a wall", () => {
    const still = inTheIce(-1).out;
    // She stands on the left: the way is to the right.
    expect(still.dir).toBe(0);
    for (const walked of everyWay) {
      const { out } = inTheIce(walked);
      expect(leadsOut(out, wayMove(out.dir)), `walked ${walked}`).toBe(true);
    }
    useObstacles([]);
    const me = { x: RULES.width - RULES.radius - 20, y: 450 },
      out = findWayOut(me, { x: 1200, y: 450 }, { ...me, r: 125 }, 149);
    expect(leadsOut(out, { dx: 1, dy: 0 })).toBe(false);
    expect(leadsOut(out, wayMove(out.dir))).toBe(true);
  });
  it("says the way only while time stands still for the dash", () => {
    const { room, send, run } = inTheIce(-1);
    send({ dash: true });
    run(1);
    expect(room.snapshot().training!.way).toBeUndefined();
    expect(stopAt("coals").room.snapshot().training!.way).toBeUndefined();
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
