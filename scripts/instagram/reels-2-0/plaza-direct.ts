/**
 * Walks a Plaza shot's people through their lists (plaza-scene.ts), a frame at
 * a time: worked out here from where the Plaza has them, sent as the sticks
 * and buttons a player's phone would send.
 */
import { runAndTurn, strike } from "./tools/orb-play-search";
import { PAGE, PART } from "./plan";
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

  /** Shots already taken, so each `shoot` KICKs once. */
  const shot = new Set<object>();
  /** Whether each of our people is running through the ball (strike). */
  const lined = new Map<string, boolean>();
  /** Which way each of our people runs with the ball (runAndTurn). */
  const headings = new Map<string, [number, number] | null>();
  /** How much closer the picture is now (look.closer). */
  let zoom = 1;
  /** When each of our people first had the ball. */
  const touched = new Map<string, number>();
  /** Where each of our people was last frame. */
  const last = new Map<string, { x: number; y: number }>();
  return {
    async frame(page: Page, t: number, dt: number) {
      const now = await state(
        page,
        people.map((p) => p.id),
      );
      // Until one of ours has had the ball, the picture keeps them in it
      // too: halfway between the ball and the one running in.
      const runner = people.find(({ deeds = [] }) =>
        deeds.some((d) => "shoot" in d && !!d.style),
      );
      // Halfway between the ball and the one running in until they have
      // it and while they carry it; from the kick on (and through the goal)
      // on the span to the goal, so the scorer, the ball's flight, the net
      // and the GOAL! sign share the picture.
      const kicked =
        !!runner &&
        (runner.deeds ?? []).some((d) => "shoot" in d && shot.has(d));
      const mid = runner &&
        now.bodies[runner.id] && {
          x: (now.ball.x + now.bodies[runner.id].x) / 2,
          y: (now.ball.y + now.bodies[runner.id].y) / 2,
        };
      // From the kick: the middle of the span from the scorer to a little
      // past the goal's mouth, so the GOAL! sign (over the mouth, on the
      // pitch's side) is whole too.
      const shooting = runner?.deeds?.find((d) => "shoot" in d) as
        { shoot: Place } | undefined;
      const goalX = shooting && shooting.shoot[0] > 2280 ? 2580 : 1980;
      // The span: from just behind the scorer to past the GOAL! sign over
      // the mouth (on its pitch side), whole with room.
      const dir = goalX > 2280 ? 1 : -1;
      const spanFrom =
          runner &&
          now.bodies[runner.id] &&
          now.bodies[runner.id].x - dir * 105,
        spanTo = goalX + dir * 95;
      const span = runner &&
        now.bodies[runner.id] && {
          x: ((spanFrom as number) + spanTo) / 2,
          y: (now.bodies[runner.id].y + 900) / 2,
        };
      // The picture gets ahead of the shot: a little toward the goal while
      // they carry the ball, and on its way to the span 0.35 s before the
      // kick, so the ball never outruns it into the net.
      const had = runner ? touched.get(runner.id) : undefined;
      const carry = (shooting as { carry?: number } | undefined)?.carry ?? 0;
      const soon = kicked || (had !== undefined && t - had >= carry - 0.35);
      const follow =
        soon && span
          ? span
          : mid && had !== undefined
            ? { x: mid.x + dir * 45, y: mid.y }
            : mid || now.ball;
      over = lookNext(
        look,
        Object.values(now.bodies),
        over,
        follow,
        soon ? 0.11 : undefined,
      );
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
                "shoot" in d ||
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
        if ("shoot" in going && going.style === "strike") {
          const me = now.bodies[id];
          if (shot.has(going)) return { id, stick: [0, 0], deeds: due };
          const st = strike(
            [me.x, me.y],
            [now.ball.x, now.ball.y],
            going.shoot,
          );
          lined.set(id, st.lined);
          const was = last.get(id),
            moving = !!was && Math.hypot(me.x - was.x, me.y - was.y) > 1,
            d = Math.hypot(now.ball.x - me.x, now.ball.y - me.y);
          if (moving && st.lined && d <= (going.close ?? 48)) {
            const gx = going.shoot[0] - now.ball.x,
              gy = going.shoot[1] - now.ball.y,
              g = Math.hypot(gx, gy);
            shot.add(going);
            return {
              id,
              stick: st.stick,
              deeds: [...due, { at: t, kick: [gx / g, gy / g] }],
            };
          }
          return { id, stick: st.stick, deeds: due };
        }
        if ("shoot" in going && going.style === "run") {
          const me = now.bodies[id];
          if (shot.has(going)) return { id, stick: [0, 0], deeds: due };
          const has = now.last === id;
          if (has && !touched.has(id)) touched.set(id, t);
          const turn = runAndTurn(
            [me.x, me.y],
            [now.ball.x, now.ball.y],
            going.shoot,
            headings.get(id) ?? null,
            has,
          );
          headings.set(id, turn.heading);
          const was = last.get(id),
            moving = !!was && Math.hypot(me.x - was.x, me.y - was.y) > 1,
            d = Math.hypot(now.ball.x - me.x, now.ball.y - me.y),
            carried =
              has &&
              touched.has(id) &&
              t - touched.get(id)! >= (going.carry ?? 0);
          if (moving && carried && d < (going.close ?? 70) && turn.facing) {
            const gx = going.shoot[0] - now.ball.x,
              gy = going.shoot[1] - now.ball.y,
              g = Math.hypot(gx, gy);
            shot.add(going);
            return {
              id,
              stick: turn.stick,
              deeds: [...due, { at: t, kick: [gx / g, gy / g] }],
            };
          }
          return { id, stick: turn.stick, deeds: due };
        }
        if ("shoot" in going) {
          const me = now.bodies[id],
            [tx, ty] = going.shoot,
            stick = dribble(me, now.ball, going.shoot);
          if (shot.has(going)) return { id, stick: [0, 0], deeds: due };
          const bx = now.ball.x - me.x,
            by = now.ball.y - me.y,
            gx = tx - now.ball.x,
            gy = ty - now.ball.y,
            g = Math.hypot(gx, gy) || 1,
            b = Math.hypot(bx, by) || 1;
          // In reach (PLAZA_KICK.reach 84, with room), the ball ahead, and
          // on the move: the server plays a KICK at the visitor's last
          // step, so one from somebody standing still never lands.
          const was = last.get(id),
            moving = !!was && Math.hypot(me.x - was.x, me.y - was.y) > 1;
          // With `carry`: only once they have run with it that long, and
          // still have it (tools/orb-play-search.ts decides the same way).
          if (now.last === id && !touched.has(id)) touched.set(id, t);
          const carried =
            going.carry === undefined ||
            (now.last === id &&
              touched.has(id) &&
              t - touched.get(id)! >= going.carry);
          if (
            moving &&
            carried &&
            b < (going.close ?? 70) &&
            (bx * gx + by * gy) / (b * g) > (going.cone ?? 0.8)
          ) {
            shot.add(going);
            return {
              id,
              stick,
              deeds: [...due, { at: t, kick: [gx / g, gy / g] }],
            };
          }
          return { id, stick, deeds: due };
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
          const { stick, jump } = run(id, going.lap, going.trips ?? [], now);
          return {
            id,
            stick,
            deeds: jump ? [...due, { at: t, jump: true }] : due,
          };
        }
        throw new Error(`${id}: nothing walks it at ${t} s`);
      });
      if (process.env.ORB_DEBUG && Math.round(t * 30) % 3 === 0)
        console.log(
          "look",
          t.toFixed(2),
          JSON.stringify(over),
          JSON.stringify(now.ball),
          JSON.stringify(now.bodies),
          JSON.stringify((now as any).bots),
        );
      for (const [id, b] of Object.entries(now.bodies)) last.set(id, b);
      // Closer while one of ours has the ball and hasn't shot; wide again
      // for the shot and the goal.
      const closer = "closer" in look ? (look.closer ?? 1) : 1;
      const holding = people.some(
        ({ id, deeds = [] }) =>
          now.last === id && !deeds.some((d) => "shoot" in d && shot.has(d)),
      );
      // A little wider from the kick, for the net and the sign.
      // Closer while running through the ball or carrying it; from the kick
      // as wide as the span needs (the Reel shows the page's middle 540 of
      // 972 px), never closer than the game's own.
      const striking = [...lined.entries()].some(
        ([id, on]) => on && !kicked && now.last !== id,
      );
      const cropW = (now.viewW * PART.width) / PAGE.width;
      const fit =
        soon && spanFrom !== undefined && spanFrom !== false
          ? Math.min(1, cropW / Math.abs(spanTo - (spanFrom as number)))
          : 1;
      zoom +=
        ((soon ? fit : holding || striking ? closer : 1) - zoom) *
        (soon ? 0.11 : 0.07);
      await page.evaluate((z) => ((window as any).__plazaZoomMul = z), zoom);
      await send(page, presses, over);
      return over;
    },
  };
}
