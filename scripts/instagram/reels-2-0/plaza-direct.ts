/**
 * Walks a Plaza shot's people through their lists (plaza-scene.ts), a frame at
 * a time: worked out here from where the Plaza has them, sent as the sticks
 * and buttons a player's phone would send.
 */
import type { Page } from "@playwright/test";
import {
  PLAZA_HURDLE_SEGMENTS,
  orbHeight,
  segmentDistance,
  trackPoint,
  trackPolar,
} from "../../../packages/shared/src/plaza";
import { fishOn } from "./plaza-angler";
import {
  closerNow,
  isDue,
  lookNext,
  type Area,
  type Deed,
  type Orb,
  type Place,
  type PlazaScene,
  type Visitor,
} from "./plaza-scene";

/** What the Plaza says before a frame. */
type Now = {
  bodies: Record<string, { x: number; y: number; air: number }>;
  /** Every orb in the air or on the ground: its id, its place, its age (ms). */
  orbs: [id: number, x: number, y: number, age: number][];
};
type Press = { id: string; stick: Place; deeds: Deed[] };

/** This near its goal somebody stands still; from SLOW on they slow down. */
const NEAR = 10;
const SLOW = 40;
/** How far on round the track a runner looks (radians). */
const AHEAD = 0.16;
/** A runner jumps this far before a hurdle (px). */
const TAKE_OFF = 62;
/** An orb this high is still too far up to run for (px). */
const WORTH_IT = 230;

const toward = (from: { x: number; y: number }, [x, y]: Place): Place => {
  const dx = x - from.x,
    dy = y - from.y,
    far = Math.hypot(dx, dy);
  if (far < NEAR) return [0, 0];
  const push = Math.min(1, far / SLOW) / far;
  return [dx * push, dy * push];
};
const inside = ({ x, y }: Area, px: number, py: number) =>
  px >= x[0] && px <= x[1] && py >= y[0] && py <= y[1];

/** The Plaza as it is in the page now. */
const state = (page: Page, ids: string[]): Promise<Now> =>
  page.evaluate((ids) => {
    const world = (window as any).__plazaWorld;
    const [copy] = world.copies.values();
    return {
      bodies: Object.fromEntries(
        ids.map((id) => {
          const { x, y, air } = world.bodyOf(id);
          return [id, { x, y, air }];
        }),
      ),
      orbs: [...copy.orbs.values()].map((o: any) => [
        o.id,
        o.x,
        o.y,
        Date.now() - o.at,
      ]),
    };
  }, ids);

const send = (
  page: Page,
  presses: Press[],
  over: Place,
  closer: number,
  fall: Orb[],
) =>
  page.evaluate(
    ({ presses, over, closer, fall }) => {
      const w = window as any,
        world = w.__plazaWorld,
        now = Date.now();
      w.__plazaLook = over;
      w.__plazaCloser = closer;
      const [copy] = world.copies.values();
      for (const [, x, y] of fall) {
        const id = world.nextOrb++;
        copy.orbs.set(id, { id, x, y, at: now });
        w.__sock.fire("plaza-orbs", {
          shower: copy.shower,
          add: [[id, x, y, now]],
          gone: [],
        });
      }
      for (const { id, stick, deeds } of presses) {
        world.input(id, stick[0], stick[1]);
        for (const deed of deeds) {
          if ("jump" in deed) world.jump(id);
          if ("dash" in deed) world.dash(id);
          if ("kick" in deed) world.kick(id, deed.kick[0], deed.kick[1]);
          if ("emote" in deed) world.emote(id, deed.emote, now);
          if ("gift" in deed) {
            const rainbow = deed.gift === "rainbow";
            const toss = world.throwGift(id, !rainbow, now, rainbow);
            if (toss) w.__sock.fire("plaza-gift", toss.gift);
          }
          if ("pair" in deed) {
            const other = world.profileOf(deed.with).id;
            world.pairAsk(id, other, deed.pair, now);
            world.pairAnswer(deed.with, world.profileOf(id).id, true, now);
          }
        }
      }
    },
    { presses, over, closer, fall },
  );

/** Directs one shot's people; `frame` is called once before every frame,
 * and gives the middle of its picture. */
export function director(scene: PlazaScene) {
  const { people, look, orbs = [], angler } = scene;
  /** The orb each one runs for, and the hurdles each has come to. */
  const wants = new Map<string, number>();
  let over: Place | null = null;
  const hurdles = new Map<string, { last: number; seen: number }>();

  function chase(id: string, area: Area, { bodies, orbs }: Now): Place {
    const me = bodies[id];
    const held = orbs.find(([orb]) => orb === wants.get(id));
    if (held) return toward(me, [held[1], held[2]]);
    const taken = new Set(wants.values());
    const [next] = orbs
      .filter(
        ([orb, x, y, age]) =>
          !taken.has(orb) && inside(area, x, y) && orbHeight(age) < WORTH_IT,
      )
      .sort(
        (a, b) =>
          Math.hypot(a[1] - me.x, a[2] - me.y) -
          Math.hypot(b[1] - me.x, b[2] - me.y),
      );
    if (!next) {
      wants.delete(id);
      return [0, 0];
    }
    wants.set(id, next[0]);
    return toward(me, [next[1], next[2]]);
  }

  /** Round the track; true when it is time to jump. */
  function run(id: string, lane: number, trips: number[], now: Now) {
    const me = now.bodies[id];
    const { a } = trackPolar(me.x, me.y);
    const on = trackPoint(a + AHEAD, lane);
    const push = Math.hypot(on.x - me.x, on.y - me.y);
    const stick: Place = [(on.x - me.x) / push, (on.y - me.y) / push];
    const ahead = PLAZA_HURDLE_SEGMENTS.findIndex(
      ([p, q]) =>
        segmentDistance(me.x, me.y, p, q) < TAKE_OFF &&
        segmentDistance(on.x, on.y, p, q) < TAKE_OFF,
    );
    const past = hurdles.get(id) ?? { last: -1, seen: -1 };
    if (ahead < 0 || ahead === past.last) return { stick, jump: false };
    hurdles.set(id, { last: ahead, seen: past.seen + 1 });
    return { stick, jump: !trips.includes(past.seen + 1) };
  }

  return {
    async frame(page: Page, t: number, dt: number) {
      const now = await state(
        page,
        people.map((p) => p.id),
      );
      over = lookNext(look, t, Object.values(now.bodies), over);
      const due = ({ at }: { at: number }) => isDue(at, t, dt);
      const presses = people.map(({ id, deeds = [] }): Press => {
        const pressed = deeds.filter(due);
        const going = deeds
          .filter(
            (d) => d.at <= t && ("walk" in d || "orbs" in d || "lap" in d),
          )
          .at(-1);
        if (!going) return { id, stick: [0, 0], deeds: pressed };
        if ("walk" in going)
          return {
            id,
            stick: toward(now.bodies[id], going.walk),
            deeds: pressed,
          };
        if ("orbs" in going) {
          const stick = chase(id, going.orbs, now);
          // Waiting under one, or for the next: too eager to stand still.
          const hop = !stick[0] && !stick[1] && !now.bodies[id].air;
          return {
            id,
            stick,
            deeds: hop ? [...pressed, { at: t, jump: true }] : pressed,
          };
        }
        if ("lap" in going) {
          const { stick, jump } = run(id, going.lap, going.trips ?? [], now);
          return {
            id,
            stick,
            deeds: jump ? [...pressed, { at: t, jump: true }] : pressed,
          };
        }
        throw new Error(`${id}: nothing walks it at ${t} s`);
      });
      const fall = orbs.filter(([at]) => due({ at }));
      await send(page, presses, over, closerNow(scene, t), fall);
      if (angler) await fishOn(page, angler, t, dt);
      return over;
    },
  };
}
