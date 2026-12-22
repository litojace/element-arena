import { expect, it } from "vitest";
import {
  ARENAS,
  type ArenaId,
  type GameEvent,
  type Snapshot,
} from "../../packages/shared/src/index";
import { eventSound } from "../../apps/client/src/battle-sounds";
import type { GameAudio } from "../../apps/client/src/game-audio/game-audio";
import { HazardAudio } from "../../apps/client/src/game-audio/hazard-audio";

type Heard = { part: string } & Record<string, unknown>;
/** What `me`, standing at (x, y), hears of a court from `from` to `to` (s). */
function heard(
  arena: ArenaId,
  at: { x: number; y: number; hp?: number },
  [from, to]: [number, number],
  phase = "playing",
) {
  const calls: Heard[] = [];
  const audio = new HazardAudio({
    play: ({ part }: { part: string }, how: object) =>
      void calls.push({ part, ...how }),
  } as unknown as GameAudio);
  // The round began 100 s into the room.
  for (let t = from; t <= to; t += 1 / 20)
    audio.observe(
      {
        arena,
        phase,
        time: 100 + t,
        hazardClock: 100,
        players: [{ id: "me", hp: 100, ...at }],
      } as unknown as Snapshot,
      "me",
    );
  return calls;
}
const parts = (calls: Heard[]) => calls.map((c) => c.part);
const [vent] = ARENAS["ember-forge"].hazards;

it("warns once of a hazard you stand in, for as long as it has left", () => {
  const calls = heard("ember-forge", vent, [
    vent.offset - vent.warn - 0.3,
    vent.offset + 0.3,
  ]);
  expect(parts(calls)).toEqual(["vent-warn"]);
  expect(calls[0]).toMatchObject({ priority: 3, volume: 1 });
  expect(calls[0].fit).toBeGreaterThan(vent.warn - 0.1);
});
it("warns quieter beside it, and not further off than a step takes you in", () => {
  const span: [number, number] = [0.5, vent.offset + 0.1];
  const beside = (px: number) =>
    heard("ember-forge", { x: vent.x + vent.radius + px, y: vent.y }, span);
  expect(beside(60)[0].volume).toBeLessThan(1);
  expect(beside(60)[0].priority).toBe(2);
  expect(beside(130)).toEqual([]);
});
it("says nothing of one you could not walk into, nor to who is out", () => {
  const span: [number, number] = [0, vent.offset + vent.period];
  const away = { x: vent.x < 800 ? 1500 : 100, y: vent.y < 450 ? 850 : 50 };
  const reach = ARENAS["ember-forge"].hazards.filter(
    (h) => Math.hypot(h.x - away.x, h.y - away.y) - h.radius < 300,
  );
  expect(reach).toEqual([]);
  expect(heard("ember-forge", away, span)).toEqual([]);
  expect(heard("ember-forge", { ...vent, hp: 0 }, span)).toEqual([]);
  expect(heard("ember-forge", vent, span, "countdown")).toEqual([]);
});
it("hears a block rattle before it rises, and sink", () => {
  const { rect, up, down } = ARENAS["shifting-ruins"].shifting!;
  const beside = { x: rect.x - 40, y: rect.y };
  expect(parts(heard("shifting-ruins", beside, [1, up + down + 1]))).toEqual([
    "wall-sinks",
    "wall-warn",
  ]);
});
it("keeps a court with nothing about to strike quiet", () => {
  for (const [id, { hazards, shifting }] of Object.entries(ARENAS))
    if (!shifting && hazards.every((h) => h.kind === "ice"))
      expect(heard(id as ArenaId, { x: 800, y: 450 }, [0, 20]), id).toEqual([]);
});
it("strikes far quieter across the court than beside you", () => {
  const volume = (x: number) =>
    eventSound(
      {
        kind: "hazard",
        id: 1,
        x,
        y: 450,
        abilityId: "hazard-vent",
      } as GameEvent,
      { me: "me", x: 100, y: 450 },
    )!.recorded!.volume;
  expect(volume(1500) / volume(100)).toBeLessThan(0.25);
});
it("strikes with its own sound, each kind of hazard", () => {
  const strike = (abilityId: string) =>
    eventSound({ kind: "hazard", id: 1, x: 0, y: 0, abilityId } as GameEvent, {
      me: "me",
    })?.recorded?.sounds;
  const kinds = Object.values(ARENAS).flatMap((court) =>
    court.hazards.flatMap((h) => (h.kind === "ice" ? [] : [h.kind])),
  );
  for (const kind of new Set([...kinds, "wall"]))
    expect(strike(`hazard-${kind}`)).toEqual([{ sheet: "courts", part: kind }]);
});
