/**
 * The den's small Keepers living their lives (docs/den-keepers.md, "A mind
 * of their own"): asks the world (minds/world.ts) a few times a second what
 * happens, and has the puppets play it. Its clock stands still while the
 * Lobby is covered. Calm (Reduce motion): the same lives as still pictures,
 * each fading into the next.
 */
import type { DenId } from "../../../../../packages/shared/src/lobby-dens";
import type { BodyId } from "./who";
import { rng } from "../../lobby-dens/kit";
import { act, look } from "./acts";
import type { Pace } from "./minds/paces";
import { createWorld, type Happening, type World } from "./minds/world";
import type { Doing } from "./minds/whims";
import type { Leg } from "./moves/paths";
import { rideOf } from "./moves/ride";
import { createPuppet, type Puppet } from "./puppet";
import { ROOMS } from "./rooms";
import type { Sight } from "./sight";

/** Between two looks at the world, ms. */
const TICK = 400;
/** How long a flier stays with a friend it calls on. */
const HELLO_MS = 2200;

type Met = Extract<Happening, { kind: "meet" }>;
const failed = (what: string) => (error: unknown) =>
  console.error(`den keepers: ${what}`, error);

export interface LivesOf {
  den: DenId;
  ids: readonly BodyId[];
  sight: Sight;
}

export function createLives(
  box: HTMLElement,
  when: {
    pace: () => Pace;
    /** Nobody sees the Lobby. */
    unseen: () => boolean;
  },
) {
  let world: World | undefined,
    puppets: Puppet[] = [],
    pace: Pace = "lively",
    room = ROOMS.club,
    now = 0;
  const puppetOf = (id: BodyId) => {
    const found = puppets.find((p) => p.id === id);
    if (!found) throw new Error(`den keepers: ${id} isn't on the stage`);
    return found;
  };
  const whereabouts = (id: BodyId) => world!.places().find((p) => p.id === id)!;
  const placeOf = (id: BodyId) => whereabouts(id).at;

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

  async function does({ id, does, x, with: of }: Doing) {
    const puppet = puppetOf(id);
    if (x !== undefined) await puppet.face(x, placeOf(id).x);
    act(puppet.el, does);
    if (of) lightUp(of);
  }
  /** Whoever flies goes up to the other first, and back when it is over. */
  async function meets({ first, second, does, stays, call }: Met, mine: World) {
    const a = puppetOf(first),
      b = puppetOf(second),
      caller = call && puppetOf(call.id),
      whereIs = (id: BodyId) =>
        id === call?.id ? call.there.to[0] : placeOf(id).x;
    const goes = async (leg: Leg) => {
      const { at, looks } = whereabouts(call!.id),
        // Up to its friend it looks at that one; home, as it may there.
        way = leg === call!.back ? looks : undefined;
      return (
        (await caller!.travel(rideOf(call!.id, [leg]), at, way)) &&
        world === mine
      );
    };
    if (call && !(await goes(call.there))) return;
    await Promise.all([
      a.face(whereIs(second), whereIs(first)),
      b.face(whereIs(first), whereIs(second)),
    ]);
    if (call?.id !== second) act(a.el, does[0]);
    if (call?.id !== first) act(b.el, does[1]);
    if (!call) return;
    if (!(await caller!.stays(stays ?? HELLO_MS))) return;
    if (await goes(call.back)) mine.arrived(call.id, now);
  }

  /** Still pictures: at another place, or with another face, by a fade. */
  async function fades(h: Happening, mine: World) {
    if (h.kind === "act") return look(puppetOf(h.id).el, h.does);
    if (h.kind === "look")
      return puppetOf(h.id).fadeRound(h.x < placeOf(h.id).x ? -1 : 1);
    if (h.kind === "meet") return undefined;
    // Out and back is only to look the other way.
    const { from } = h.legs[0],
      stays = from[0] === h.to.x && from[1] === h.to.y;
    const puppet = puppetOf(h.id),
      there = await (stays ? puppet.fadeRound() : puppet.fadeTo(h.to, h.looks));
    if (!there || world !== mine) return;
    const next = mine.arrived(h.id, now);
    if (next) happens(next, mine);
  }

  function happens(h: Happening, mine: World) {
    if (pace === "calm") fades(h, mine).catch(failed(`a fade: ${h.kind}`));
    else if (h.kind === "act") does(h).catch(failed(`${h.id} ${h.does}`));
    else if (h.kind === "meet") meets(h, mine).catch(failed("a meeting"));
    else if (h.kind === "look") void puppetOf(h.id).face(h.x, placeOf(h.id).x);
    else
      void puppetOf(h.id)
        .travel(rideOf(h.id, h.legs), h.to, h.looks)
        .then((there) => {
          if (!there || world !== mine) return;
          const next = mine.arrived(h.id, now);
          if (next) happens(next, mine);
        })
        .catch(failed(`${h.id}'s trip to ${h.to.id}`));
  }

  const covered = "covered";
  const tick = setInterval(() => {
    if (!world) return;
    const unseen = when.unseen();
    for (const p of puppets) unseen ? p.hold(covered) : p.release(covered);
    if (unseen) return;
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
      pace = when.pace();
      world = createWorld({
        room,
        ids,
        sight,
        random: rng(Math.floor(Math.random() * 2 ** 32)),
        now,
        pace,
      });
      const places = world.places();
      puppets = ids.map((id) => {
        const p = createPuppet(id, room, box),
          place = places.find((place) => place.id === id);
        if (place) p.rest(place.at, place.looks);
        else p.leaves();
        return p;
      });
    },
    clear,
    /**
     * The stage shows something else, all of it in one frame if `cut`:
     * whoever would be hidden there is at another place at once.
     */
    changes(sight: Sight, cut: boolean) {
      if (!world) return;
      for (const { id, at, looks } of world.changes(sight, now))
        puppetOf(id)
          .reseat(at, looks, cut)
          .catch(failed(`${id}'s new place`));
    },
    /** Someone new to look at, at `x`. */
    noticed(x: number) {
      if (!world) return;
      for (const h of world.noticed(x, now)) happens(h, world);
    },
    /** Tapped: it stops on its way for as long as it talks. */
    tapped(id: BodyId, ms: number) {
      const stops = [id, ...world!.heldUp(id, now, ms)].map(puppetOf);
      world!.tapped(id, now, ms);
      for (const p of stops) p.hold("talks");
      setTimeout(() => stops.forEach((p) => p.release("talks")), ms);
    },
    moving: () => world?.moving() ?? 0,
    dispose() {
      clearInterval(tick);
      clear();
    },
  };
}
export type Lives = ReturnType<typeof createLives>;
