/**
 * The den's small Keepers living their lives (docs/den-keepers.md, "A mind
 * of their own"): asks the world (minds/world.ts) a few times a second what
 * happens, and has the puppets play it. Its clock stands still while the
 * Lobby is covered. Calm (Low graphics, Reduce motion): each stays at one
 * good place.
 */
import type { DenId } from "../../../../../packages/shared/src/lobby-dens";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { rng } from "../../lobby-dens/kit";
import { act, answer, light } from "./acts";
import { createWorld, type Happening, type World } from "./minds/world";
import type { Leg } from "./moves/paths";
import { rideOf } from "./moves/ride";
import { createPuppet, type Puppet } from "./puppet";
import { ROOMS } from "./rooms";
import type { AtHand } from "./rooms/slots";
import type { Sight } from "./sight";

/** Between two looks at the world, ms. */
const TICK = 400;
/** How long a face stays that isn't an answer to you. */
const FACE_MS = 1500;
/** How long a lantern stays by the shell it lights (habits.ts). */
const LIT_MS = 3600;

type Met = Extract<Happening, { kind: "meet" }>;
const failed = (what: string) => (error: unknown) =>
  console.error(`den keepers: ${what}`, error);

export interface LivesOf {
  den: DenId;
  ids: readonly RaidBossId[];
  sight: Sight;
}

export function createLives(
  box: HTMLElement,
  when: {
    /** Nothing moves at all. */
    calm: () => boolean;
    /** Nobody sees the Lobby. */
    unseen: () => boolean;
  },
) {
  let world: World | undefined,
    puppets: Puppet[] = [],
    room = ROOMS.club,
    now = 0;
  const puppetOf = (id: RaidBossId) => {
    const found = puppets.find((p) => p.id === id);
    if (!found) throw new Error(`den keepers: ${id} isn't on the stage`);
    return found;
  };
  const placeOf = (id: RaidBossId) =>
    world!.places().find((p) => p.id === id)!.at;

  /** A machine's screen plays along: slow pulses, never a flash. */
  function lightUp(of: string) {
    const screen = room.objects.find((o) => o.id === of)?.screen;
    if (!screen) return;
    const [x0, y0, x1, y1] = screen,
      light = document.createElement("span");
    light.className = "dk-screen";
    Object.assign(light.style, {
      left: `${x0}px`,
      top: `${y0}px`,
      width: `${x1 - x0}px`,
      height: `${y1 - y0}px`,
    });
    box.append(light);
    const pulses = [0, 0.7, 0.2, 0.9, 0.3, 0.7, 0];
    light
      .animate(
        pulses.map((opacity) => ({ opacity })),
        { duration: 2800, easing: "ease-in-out" },
      )
      .finished.catch(() => {})
      .finally(() => light.remove());
  }

  async function uses(id: RaidBossId, { of, x, offer }: AtHand) {
    const puppet = puppetOf(id);
    await puppet.face(x, placeOf(id).x);
    if (when.calm()) return;
    act(puppet.el);
    if (offer === "electric" || offer === "noise") lightUp(of);
  }
  /** Whoever flies goes up to the other first, and back when it is over. */
  async function meets({ meeting, call }: Met, mine: World) {
    const { first, second, scatters, lights } = meeting,
      a = puppetOf(first),
      b = puppetOf(second),
      caller = call && puppetOf(call.id),
      whereIs = (id: RaidBossId) =>
        id === call?.id ? call.there.to[0] : placeOf(id).x;
    const goes = async (leg: Leg) =>
      (await caller!.travel(rideOf(call!.id, [leg]), placeOf(call!.id))) &&
      world === mine;
    if (call && !(await goes(call.there))) return;
    await Promise.all([
      a.face(whereIs(second), whereIs(first)),
      b.face(whereIs(first), whereIs(second)),
    ]);
    act(a.el);
    if (scatters) answer(b.el, false, FACE_MS);
    else act(b.el);
    if (lights) light(b.el);
    if (!call) return;
    if (!(await caller!.stays(lights ? LIT_MS : FACE_MS))) return;
    if (await goes(call.back)) mine.arrived(call.id, now);
  }

  function happens(h: Happening, mine: World) {
    if (h.kind === "do") void uses(h.id, h.what);
    else if (h.kind === "meet") meets(h, mine).catch(failed("a meeting"));
    else if (h.kind === "look") void puppetOf(h.id).face(h.x, placeOf(h.id).x);
    else
      void puppetOf(h.id)
        .travel(rideOf(h.id, h.legs), h.to)
        .then((there) => {
          if (!there || world !== mine) return;
          const does = mine.arrived(h.id, now);
          if (does) happens(does, mine);
        })
        .catch(failed(`${h.id}'s trip to ${h.to.id}`));
  }

  const covered = "covered";
  const tick = setInterval(() => {
    if (!world) return;
    const unseen = when.unseen();
    for (const p of puppets) unseen ? p.hold(covered) : p.release(covered);
    if (unseen || when.calm()) return;
    now += TICK;
    const mine = world;
    for (const h of mine.next(now)) happens(h, mine);
  }, TICK);

  function clear() {
    for (const p of puppets) p.remove();
    puppets = [];
    world = undefined;
  }

  return {
    /** Everyone at a first place, at once: how a den opens. */
    open({ den, ids, sight }: LivesOf) {
      clear();
      room = ROOMS[den];
      world = createWorld({
        room,
        ids,
        sight,
        random: rng(Math.floor(Math.random() * 2 ** 32)),
        now,
      });
      puppets = world.places().map(({ id, at }) => {
        const p = createPuppet(id, room, box);
        p.rest(at);
        return p;
      });
    },
    clear,
    /** The stage shows something else: whoever is hidden moves, first of all. */
    sees(sight: Sight) {
      world?.sees(sight, now);
    },
    /** Someone new to look at, at `x`. */
    noticed(x: number) {
      if (!world || when.calm()) return;
      for (const h of world.noticed(x)) happens(h, world);
    },
    /** Tapped: it stops on its way for as long as it talks. */
    tapped(id: RaidBossId, ms: number) {
      const p = puppetOf(id);
      if (!when.calm()) world!.tapped(id, now);
      p.hold("talks");
      setTimeout(() => p.release("talks"), ms);
    },
    moving: () => world?.moving() ?? 0,
    dispose() {
      clearInterval(tick);
      clear();
    },
  };
}
export type Lives = ReturnType<typeof createLives>;
