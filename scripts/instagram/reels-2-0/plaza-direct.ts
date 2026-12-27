/**
 * Walks a Plaza shot's people through their lists (plaza-scene.ts), a frame at
 * a time: worked out here from where the Plaza has them, sent as the sticks
 * and buttons a player's phone would send.
 */
import { MatchCamera } from "./match-camera";
import { MoveCamera } from "./move-camera";
import { OrbCamera } from "./orb-camera";
import { OrbPlayer, type OrbPlan } from "./tools/orb-player";
import type { Page } from "@playwright/test";
import {
  PLAZA_HURDLE_SEGMENTS,
  orbHeight,
  segmentDistance,
  trackPoint,
  trackPolar,
} from "../../../packages/shared/src/plaza";
import {
  lookNext,
  type Area,
  type Deed,
  type Place,
  type PlazaScene,
  type Visitor,
} from "./plaza-scene";

/** What the Plaza says before a frame. */
type Now = {
  bodies: Record<string, { x: number; y: number; air: number }>;
  /** Every orb in the air or on the ground: its id, its place, its age (ms). */
  orbs: [id: number, x: number, y: number, age: number][];
  /** The Orb Ball's ball, where the pitch has it. */
  ball: { x: number; y: number };
  /** Who touched the ball last: one of our people's names, or null. */
  last: string | null;
  /** The page's width in the world at the zoom without look.closer (px). */
  viewW: number;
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
/** Behind the ball (from `to`), then through it toward `to`. */
const BEHIND = 34;
function dribble(
  me: { x: number; y: number },
  ball: { x: number; y: number },
  [tx, ty]: Place,
): Place {
  const gx = tx - ball.x,
    gy = ty - ball.y,
    g = Math.hypot(gx, gy) || 1;
  const spot: Place = [ball.x - (gx / g) * BEHIND, ball.y - (gy / g) * BEHIND];
  // Lined up behind it: run on through it toward the spot.
  const off = Math.hypot(spot[0] - me.x, spot[1] - me.y);
  if (off < 22) return [gx / g, gy / g];
  // Round it, not into it: aim a little wide of the ball's side.
  const [sx, sy] = [spot[0] - me.x, spot[1] - me.y];
  const s = Math.hypot(sx, sy) || 1;
  return [sx / s, sy / s];
}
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
      // The page's whole width in the world now (px), and the zoom asked.
      viewW: (() => {
        const v = (window as any).__plaza.fishingMode.view;
        return (v.x1 - v.x0) / ((window as any).__plazaZoomMul || 1);
      })(),
      last: (() => {
        const match = copy.pitch?.match ?? copy;
        return (
          ids.find((id: string) => world.profileOf(id)?.id === match.last) ??
          null
        );
      })(),
      ball: (({ x, y, lock }) => ({ x, y, lock }))(
        (copy.pitch?.match ?? copy).ball,
      ),
      bots: ((copy.pitch?.match ?? copy).bots ?? []).map((b: any) => [
        Math.round(b.body.x),
        Math.round(b.body.y),
      ]),
      orbs: [...copy.orbs.values()].map((o: any) => [
        o.id,
        o.x,
        o.y,
        Date.now() - o.at,
      ]),
    };
  }, ids);

const send = (page: Page, presses: Press[], over: Place) =>
  page.evaluate(
    ({ presses, over }) => {
      const w = window as any,
        world = w.__plazaWorld,
        now = Date.now();
      w.__plazaLook = over;
      for (const { id, stick, deeds } of presses) {
        world.input(id, stick[0], stick[1]);
        for (const deed of deeds) {
          if ("jump" in deed) world.jump(id);
          if ("dash" in deed) world.dash(id);
          if ("kick" in deed) world.kick(id, deed.kick[0], deed.kick[1]);
          if ("gasp" in deed)
            (w.__gasp ??= {})[world.profileOf(id).id] = {
              at: now,
              till: now + deed.gasp * 1000,
            };
          if ("emote" in deed) world.emote(id, deed.emote, now);
          if ("gift" in deed) {
            const rainbow = deed.gift === "rainbow";
            const toss = world.throwGift(id, !rainbow, now, rainbow);
            if (toss) w.__sock.fire("plaza-gift", toss.gift);
          }
          if ("boba" in deed) {
            world.boost(id);
            const { x, y } = world.bodyOf(id);
            w.__bobaBurst(x, y);
          }
          if ("pair" in deed) {
            const other = world.profileOf(deed.with).id;
            world.pairAsk(id, other, deed.pair, now);
            world.pairAnswer(deed.with, world.profileOf(id).id, true, now);
          }
        }
      }
    },
    { presses, over },
  );

/** Directs one shot's people; `frame` is called once before every frame,
 * and gives the middle of its picture. */
export function director({
  people,
  look,
}: Pick<PlazaScene, "people" | "look">) {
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

  /** Orb Ball: our player (tools/orb-player.ts) and the picture round them. */
  const orbPlayer = people.find(({ deeds = [] }) =>
      deeds.some((d) => "orb" in d),
    ),
    orbDeed = orbPlayer?.deeds?.find((d) => "orb" in d) as
      { at: number; orb: OrbPlan } | undefined,
    player = orbDeed && new OrbPlayer(orbDeed.orb),
    camera =
      player &&
      "ball" in look &&
      !("match" in look) &&
      new OrbCamera(
        player,
        look.closer ?? 1,
        look.ball[1],
        look.cheer,
        look.wide,
      );
  /** Our Orb Ball player's next move, and the picture. */
  const orbNow = (t: number, dt: number, now: Now) => {
    if (!orbPlayer || !orbDeed || !player) return null;
    const b = now.bodies[orbPlayer.id],
      me: Place = [b.x, b.y],
      ball: Place = [now.ball.x, now.ball.y],
      mine = now.last === orbPlayer.id,
      at = t - orbDeed.at;
    return {
      ...player.step({ t: at, me, ball, mine }),
      // (None where the scene moves its own camera.)
      ...(camera ? camera.look(at, dt, me, ball, mine, now.viewW) : {}),
    };
  };

  const moving =
    "moves" in look
      ? new MoveCamera(look.moves, look.enters)
      : "match" in look
        ? new MatchCamera(look.ball, look.match, look.bots)
        : null;

  /** Measured once, before any zoom: measured while the zoom moves it is a
   *  frame behind it, and a picture worked out from it shakes. */
  let viewW: number | undefined;

  return {
    async frame(page: Page, t: number, dt: number) {
      const now = await state(
        page,
        people.map((p) => p.id),
      );
      const orb = orbNow(t, dt, now);
      const moved =
        moving instanceof MatchCamera
          ? moving.look(t, (viewW ??= now.viewW))
          : moving?.look(t, dt, now.bodies);
      over =
        moved?.over ??
        orb?.over ??
        lookNext(look, Object.values(now.bodies), over, now.ball);
      const presses = people.map(({ id, deeds = [] }): Press => {
        const due = deeds.filter((d) => d.at <= t && d.at > t - dt);
        const going = deeds
          .filter(
            (d) =>
              d.at <= t &&
              ("walk" in d ||
                "orbs" in d ||
                "lap" in d ||
                "dribble" in d ||
                "orb" in d ||
                "head" in d),
          )
          .at(-1);
        if (!going) return { id, stick: [0, 0], deeds: due };
        if ("walk" in going)
          return { id, stick: toward(now.bodies[id], going.walk), deeds: due };
        if ("head" in going) {
          // Full speed until there, as tools/orb-play-search.ts walks.
          const me = now.bodies[id],
            dx = going.head[0] - me.x,
            dy = going.head[1] - me.y,
            d = Math.hypot(dx, dy);
          return {
            id,
            stick: d < 8 ? [0, 0] : [dx / d, dy / d],
            deeds: due,
          };
        }
        if ("orb" in going) {
          const kick = orb?.kick;
          return {
            id,
            stick: orb?.stick ?? [0, 0],
            deeds: kick ? [...due, { at: t, kick }] : due,
          };
        }
        if ("dribble" in going)
          return {
            id,
            stick: dribble(now.bodies[id], now.ball, going.dribble),
            deeds: due,
          };
        if ("orbs" in going) {
          const stick = chase(id, going.orbs, now);
          // Waiting under one, or for the next: too eager to stand still.
          const hop = !stick[0] && !stick[1] && !now.bodies[id].air;
          return {
            id,
            stick,
            deeds: hop ? [...due, { at: t, jump: true }] : due,
          };
        }
        if ("lap" in going) {
          const { stick: push, jump } = run(
              id,
              going.lap,
              going.trips ?? [],
              now,
            ),
            { pace = 1 } = going,
            stick: Place = [push[0] * pace, push[1] * pace];
          return {
            id,
            stick,
            deeds: jump ? [...due, { at: t, jump: true }] : due,
          };
        }
        throw new Error(`${id}: nothing walks it at ${t} s`);
      });
      if (
        process.env.ORB_DEBUG &&
        (now.orbs.length || Math.round(t * 30) % 3 === 0)
      )
        console.log(
          "look",
          t.toFixed(2),
          JSON.stringify(over),
          JSON.stringify(now.ball),
          JSON.stringify(now.bodies),
          JSON.stringify((now as any).bots),
          "orbs",
          JSON.stringify(now.orbs),
        );
      await page.evaluate(
        (z) => ((window as any).__plazaZoomMul = z),
        moved?.zoom ?? orb?.zoom ?? 1,
      );
      await send(page, presses, over);
      return over;
    },
  };
}
