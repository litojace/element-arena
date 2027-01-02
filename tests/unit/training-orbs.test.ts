import { describe, expect, it } from "vitest";
import {
  ARENAS,
  fullHealthOf,
  RULES,
  TRAINING_STEPS,
} from "../../packages/shared/src/index";
import { LessonOrb } from "../../apps/server/src/training/orb-steps";
import { FIRST_ORBS } from "../../apps/client/src/training/orb-rules";
import type { TrainingArena } from "../../apps/server/src/training/training-arena";
import {
  newcomer,
  playTraining,
  stopAt,
  towards,
  trainingRoom,
  type Player,
} from "../helpers/training";

/* The training's two orbs, and the duel's own in its last fight. */

const SPOTS = ARENAS["tide-pools"].orbs!;
const at = (id: string) => TRAINING_STEPS.findIndex((s) => s.id === id);
const stepOf = (room: TrainingArena) => TRAINING_STEPS[room.step]?.id;
const share = (room: TrainingArena) =>
  room.players[0].hp / fullHealthOf(room.players[0], room.mode, 2);
const place = ({ x, y }: { x: number; y: number }) => ({ x, y });

/** The player who pushes the stick to the orb, once time has stopped. */
function toTheOrb(started = stopAt("heal")) {
  const { room, me, send, run } = started;
  run(15);
  while (room.orbs.length) {
    send(towards(me, room.orbs[0]));
    room.drainInputs();
    room.tick();
  }
  return started;
}

describe("the green orb", () => {
  it("comes after one hit that leaves 60% health, at a spot of the court's", () => {
    const { room, me } = stopAt("heal");
    expect(share(room)).toBeCloseTo(0.6);
    const hits = room.events.filter((e) => e.kind === "hit");
    expect(hits.at(-1)).toMatchObject({
      target: me.id,
      value: Math.round(fullHealthOf(me, room.mode, 2) * 0.4),
    });
    expect(room.orbs).toHaveLength(1);
    expect(room.orbs[0].kind).toBe("heal");
    expect(SPOTS).toContainEqual(place(room.orbs[0]));
    expect(room.snapshot().training!.spot).toMatchObject({
      ...place(room.orbs[0]),
      orb: "heal",
    });
  });
  it.each<[string, Player]>([
    ["runs about", (_r, t) => ({ dx: Math.cos(t / 9), dy: Math.sin(t / 9) })],
    ["jumps and dashes", (_r, t) => ({ dy: 1, jump: true, dash: t % 40 < 2 })],
  ])("the hit lands on a player who %s", (_name, player) => {
    expect(share(stopAt("heal", player).room)).toBeCloseTo(0.6);
  });
  it("heals by the match's own rule, and says so before the next comes", () => {
    const { room, me, run } = toTheOrb();
    expect(room.events.at(-1)).toMatchObject({
      kind: "heal",
      owner: me.id,
      value: Math.round(fullHealthOf(me, room.mode, 2) * RULES.orbHeal),
    });
    expect(share(room)).toBeCloseTo(0.6 + RULES.orbHeal, 1);
    expect(room.snapshot().training!.healed).toBe(true);
    run(40);
    expect(stepOf(room)).toBe("heal");
    run(15);
    expect(stepOf(room)).toBe("charge");
    expect(room.snapshot().training!.healed).toBeUndefined();
  });
  it("waits for a player who stands still, and nobody hits or takes it", () => {
    const { room, send, run } = stopAt("heal");
    const [orb] = room.orbs;
    run(15);
    send({ dx: 0.4 });
    run(30 * 60);
    expect(room.orbs).toEqual([orb]);
    expect(share(room)).toBeCloseTo(0.6);
    expect(stepOf(room)).toBe("heal");
  });
  it("isn't Glacelle's, were she to stand on it", () => {
    const { room, rival, send, run } = stopAt("heal");
    run(15);
    send({ dx: 0.4 });
    Object.assign(rival, place(room.orbs[0]));
    run(5);
    expect(room.orbs).toHaveLength(1);
  });
  it("a walk under way when time stops doesn't start it again at once", () => {
    const { room, send, run } = stopAt("heal");
    send({ dx: 1 });
    run(5);
    expect(room.stopped).toBe(true);
    run(10);
    send({ dx: 1 });
    run(1);
    expect(room.stopped).toBe(false);
  });
});

describe("where the orbs come", () => {
  /** The spots chosen for a player who stands at `me`, the second at `then`. */
  const chosen = (me: { x: number; y: number }, then = me) => {
    const orb = new LessonOrb(),
      free = () => false;
    orb.choose(SPOTS, me, free);
    const first = orb.put("heal", 0);
    orb.take(1);
    orb.choose(SPOTS, then, free);
    return [first.y, orb.put("energy", 2).y];
  };
  const [top, bottom] = SPOTS.map(({ y }) => y);
  it("the green one as in a duel, the gold one at the other spot", () => {
    expect(chosen({ x: 950, y: 430 }, SPOTS[0])).toEqual([top, bottom]);
  });
  it("never where a phone's joystick or buttons lie", () => {
    // Where the dash often ends: the lower spot is down by the left thumb.
    expect(chosen({ x: 1060, y: 440 })).toEqual([top, top]);
    expect(chosen({ x: 560, y: 440 })).toEqual([top, top]);
  });
  it("in sight where it can be, and never under the player", () => {
    expect(chosen({ x: 900, y: 640 })[0]).toBe(bottom);
    expect(chosen(SPOTS[0])[0]).toBe(bottom);
  });
  it("Glacelle's name is clear of the arrow when time stops for it", () => {
    const { room } = trainingRoom(at("heal")),
      [me, rival] = room.players;
    Object.assign(me, { x: 1120, y: 430 });
    Object.assign(rival, { x: 930, y: 450 });
    while (!room.stopped) room.tick();
    const [orb] = room.orbs,
      name = { x: rival.x - me.x, y: rival.y - 75 - me.y },
      way = { x: orb.x - me.x, y: orb.y - me.y };
    const off =
      Math.abs(name.x * way.y - name.y * way.x) / Math.hypot(way.x, way.y);
    expect(off).toBeGreaterThan(40);
  });
  it("Glacelle stands beside the walk, not above it under the line", () => {
    const { room, me, rival, run } = toTheOrb();
    Object.assign(me, place(SPOTS[1]));
    run(60);
    expect(rival.y).toBeGreaterThan(me.y - 40);
    expect(Math.abs(rival.x - me.x)).toBeGreaterThan(100);
  });
});

describe("the gold orb", () => {
  it("comes at the other spot and makes the ultimate full", () => {
    const started = stopAt("heal");
    const green = place(started.room.orbs[0]);
    const { room, me, run } = toTheOrb(started);
    expect(me.ult).toBeCloseTo(RULES.ultMax - RULES.orbEnergy);
    while (stepOf(room) !== "charge") run(1);
    const gold = room.orbs[0];
    expect(gold.kind).toBe("energy");
    expect(SPOTS.filter((s) => s.y !== green.y)).toEqual([place(gold)]);
    expect(me.ult).toBe(RULES.ultMax - RULES.orbEnergy);
    // (Time runs: nothing to wait for but the walk.)
    expect(room.stopped).toBe(false);
    const { ack } = me;
    for (let seq = ack + 1; stepOf(room) === "charge"; seq++) {
      started.send(towards(me, gold));
      room.drainInputs();
      room.tick();
      expect(seq).toBeLessThan(ack + 120);
    }
    expect(me.ult).toBe(RULES.ultMax);
    expect(stepOf(room)).toBe("ultimate");
  });
  it("is the only thing that fills it: no hit does before", () => {
    const { room } = trainingRoom(1);
    let most = 0;
    playTraining(
      room,
      (r, t) => {
        if (r.step <= at("charge")) most = Math.max(most, r.players[0].ult!);
        return { ...newcomer(r, t), basic: true };
      },
      40,
    );
    expect(most).toBe(RULES.ultMax - RULES.orbEnergy);
  });
  it("the ultimate pressed the moment it is full needs no stop", () => {
    const { stops } = playTraining(trainingRoom(at("charge")).room, (r, t) =>
      r.step === at("ultimate") && r.players[0].ult === RULES.ultMax
        ? { skill: 3, aimX: r.players[1].x, aimY: r.players[1].y }
        : newcomer(r, t),
    );
    expect(stops).toEqual([]);
  });
});

it.each(["heal", "charge"])(
  "%s: back from a lost connection, its orb is there",
  (id) => {
    const { room } = trainingRoom(at(id));
    const wait = () => {
      for (let i = 0; i < 240 && !room.orbs.length; i++) room.tick();
      expect(room.orbs).toHaveLength(1);
    };
    wait();
    room.phase = "paused";
    room.tick();
    room.phase = "playing";
    room.tick();
    wait();
    expect(stepOf(room)).toBe(id);
  },
);

it("in the last fight orbs come as in a duel: one, at 8 s, then the other", () => {
  const { room } = trainingRoom(at("finish"));
  const began = room.time,
    came: { at: number; kind?: string; y: number }[] = [];
  const seen = new Set<number>();
  for (let i = 0; i < 30 * (FIRST_ORBS[1].at + 1); i++) {
    room.players[1].hp = 100;
    room.tick();
    for (const orb of room.orbs)
      if (!seen.has(orb.id) && seen.add(orb.id))
        came.push({ at: room.time - began, kind: orb.kind, y: orb.y });
  }
  // (Just what the orbs' facts show and say: training/orb-facts.ts.)
  expect(came.map(({ kind, y }) => ({ kind, up: y === SPOTS[0].y }))).toEqual(
    FIRST_ORBS.slice(0, 2).map(({ kind, up }) => ({ kind, up })),
  );
  came.forEach((orb, i) => expect(orb.at).toBeCloseTo(FIRST_ORBS[i].at, 1));
  expect([...SPOTS].map(({ y }) => y)).toEqual(
    SPOTS.map(({ y }) => y).sort((a, b) => a - b),
  );
});
