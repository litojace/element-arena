/**
 * Chapter 6's Keeper stage in its own room (apps/server/src/story/keepers/
 * lumiwick.ts, a-place-to-land.ts), and the ways a test plays it: walk with
 * your own keys, stand somewhere, or play the phase as it asks.
 */
import { expect } from "vitest";
import {
  RULES,
  blankInput,
  type CharacterId,
  type Fighter,
  type Input,
} from "../../packages/shared/src/index";
import { CHAPTER_6 } from "../../packages/shared/src/story/chapters/c6";
import { A_PLACE_TO_LAND as P } from "../../packages/shared/src/story/a-place-to-land";
import type { EmberwingArena } from "../../apps/server/src/raid-emberwing";
import { openStage } from "./story-room";

const T8 = CHAPTER_6.stages.find((s) => s.id === "c6-t8")!;
export type Spot = { x: number; y: number };
export const gap = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);

export function openLumiwick({
  encore = false,
  pick = "voltkit" as CharacterId,
} = {}) {
  const room = openStage(T8, { encore, pick });
  const { me } = room;
  const arena = room.arena as unknown as EmberwingArena;
  const { raid } = arena;
  const ally = (who: CharacterId): Fighter =>
    arena.heroes().find((p) => p.character === who && p.id !== "me")!;
  /** Your keys this tick; none: you stand. */
  let hands: () => Partial<Input> = () => ({});
  const said = new Set<string>();
  const tick = () => {
    me.lastInput = { ...blankInput(), ...hands() };
    arena.tick();
    said.add(raid.message);
  };
  const wait = (seconds: number) => {
    for (let i = 0; i < seconds * RULES.tick; i++) tick();
  };
  /** Play on until `so`; how long it took. */
  const until = (so: () => boolean, seconds = 60) => {
    const from = arena.time;
    for (let i = 0; i < seconds * RULES.tick && !so(); i++) tick();
    expect(so()).toBe(true);
    return arena.time - from;
  };
  const play = (how: typeof hands) => (hands = how);
  /** The keys that walk you to a spot. */
  const toward = (to: Spot): Partial<Input> => {
    const d = gap(me, to);
    return d < 6 ? {} : { dx: (to.x - me.x) / d, dy: (to.y - me.y) / d };
  };
  const put = (p: Fighter, at: Spot) => Object.assign(p, at, { vx: 0, vy: 0 });
  const hold = () => {
    raid.phase = 3;
    arena.damage(arena.boss()!, 1e6, "me");
    tick();
    expect(raid.story?.holding).toBe(true);
  };
  const story = () => raid.story!;
  const warned = (kind: "ember-rain" | "wing-gust") =>
    raid.warnings.filter((w) => w.kind === kind);

  /** The phase as it asks: in ring `i`, clear of its embers, into the gale. */
  const asAsked = (i: number) => (): Partial<Input> => {
    const ring = P.rings[i]!;
    const gale = warned("wing-gust")[0];
    if (gale && gale.at - arena.time < 0.12) return toward(arena.boss()!);
    const embers = warned("ember-rain").filter((w) => gap(w, ring) < 100);
    const clear = (at: Spot) =>
      embers.every((w) => gap(w, at) > w.radius + RULES.radius + 4);
    if (!embers.length) return toward(ring);
    const spots = [me, ...clearSpots(ring)].filter(clear);
    return spots.length ? toward(nearest(spots, me)) : toward(ring);
  };
  return {
    ...room,
    arena,
    raid,
    pyranda: ally("pyranda"),
    cindrake: ally("cindrake"),
    said,
    tick,
    wait,
    until,
    play,
    toward,
    put,
    hold,
    story,
    warned,
    asAsked,
  };
}
export type LumiwickRoom = ReturnType<typeof openLumiwick>;

const nearest = (spots: readonly Spot[], to: Spot) =>
  spots.reduce((a, b) => (gap(b, to) < gap(a, to) ? b : a));

/** Spots a body can stand on inside a ring. */
export const clearSpots = (ring: Spot): Spot[] =>
  [0, 20, 40, 58].flatMap((r) =>
    Array.from({ length: 24 }, (_, i) => ({
      x: ring.x + Math.cos((i / 12) * Math.PI) * r,
      y: ring.y + Math.sin((i / 12) * Math.PI) * r,
    })),
  );
