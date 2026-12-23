/**
 * The small Keepers' lives in one den (docs/den-keepers.md, "A mind of
 * their own"): who is where, and what happens next. No page and no clock of
 * its own: the stage (../lives.ts) tells it the time and what it shows, and
 * plays what it says happens. The same seed, sights and times replay the
 * same lives.
 */
import { HABITS } from "../habits";
import { overlap } from "../rooms/fits";
import { fromThere, type Slot } from "../rooms/slots";
import type { RoomMap } from "../rooms/types";
import { behindFighters, feetShow, mayRest, type Sight } from "../sight";
import { ALONG, SPEED, turnsIn } from "../moves/gaits";
import type { Leg, Point } from "../moves/paths";
import { rideMs } from "../moves/ride";
import type { BodyId } from "../who";
import {
  choose,
  givesAt,
  illSeen,
  inTheAir,
  NEAR,
  perched,
  taken,
  together,
  type Choices,
} from "./choices";
import { callOn, type Call } from "./flights";
import {
  between,
  cueSoon,
  grow,
  isFree,
  middle,
  newLife,
  type Life,
  type Random,
} from "./life";
import {
  isOwnMeeting,
  LIGHTS_UP,
  meetingOf,
  NATURES,
  NEEDS,
  REACTIONS,
} from "./natures";
import {
  hasNoWall,
  inAGoal,
  inHaste,
  livesAt,
  roomForAll,
} from "./making-room";
import { firstPlaces, floorOnly } from "./opening";
import { PACES, type Pace } from "./paces";
import { outOfTheWay, sittingPlace } from "./stops";
import { newBond, passes as passesBetween } from "./twins";
import {
  heldUp,
  inTheWay,
  onTrack,
  passes,
  strollOf,
  sweepOf,
  wayTo,
} from "./ways";
import {
  begin,
  can,
  doing,
  greetingOf,
  quiet,
  takes,
  type Doing,
} from "./whims";
import { backFrom, isStroll } from "./turning-back";

/** Taps further apart than this are forgotten, ms. */
const REMEMBERS = 9000;
/** The same two don't meet again for so long, ms. */
const MEET_AGAIN = 110_000;
/** One meeting at a time, and none as the Lobby opens, ms. */
const MEETS_APART = 9000;
/** A visit in the bubble, before it goes home to the tub, seconds. */
const VISIT = [7, 12] as const;
/** Someone else is in its way: it looks again after this, ms. */
const WAITS = 900;
/** Kept waiting by others' comings and goings this long, it is next, ms. */
const KEPT_MS = 12_000;
/** Not for ever: then someone else has a turn, ms. */
const GIVES_UP = 70_000;
/** Who sits on the track lets one by who has waited so long, ms. */
const SITS_ON = 8000;
/** How long it waits for the place it is to have, ms. */
const GOAL_MS = 40_000;
/** So long one stays on the walkers' track with nowhere else to go, ms. */
const STRETCHES_MS = 50_000;
/** Whoever opened hidden does nothing else till it is out, or so long, ms. */
const COMES_OUT = 3000;
/** What one does when another does something: this much later, ms. */
const TAKES_IT_IN = 600;
/** The same one doesn't light up, or start, again for so long, ms. */
const AGAIN = 14_000;

export type Happening =
  /** It sets out; the stage plays the legs and says when it is there. */
  | {
      kind: "go";
      id: BodyId;
      legs: readonly Leg[];
      to: Slot;
      scoots?: true;
    }
  /** It does something, turned to something or as it is. */
  | Doing
  /**
   * Two meet. Whoever flies calls on the other, and the stage says when it is
   * back; the other's act for it comes by itself, as an "act".
   */
  | {
      kind: "meet";
      first: BodyId;
      second: BodyId;
      does: readonly [first: string, second: string];
      stays?: number;
      call?: Call;
    }
  /** It turns to look at the player's fighter, or another. */
  | { kind: "look"; id: BodyId; x: number };

export interface WorldAsked {
  room: RoomMap;
  ids: readonly BodyId[];
  sight: Sight;
  /** 0 to 1, seeded (lobby-dens/kit.ts rng). */
  random: Random;
  now: number;
  /** How much goes on at once. */
  pace?: Pace;
}
const speedOf = (id: BodyId) => SPEED[id][ALONG[id]] ?? 0;
/** The slowest keeps the way from everyone for a minute: last of the first. */
const SLOW = 30;
const rank = ({ id, yet }: Life) =>
  !yet ? 3 : yet === "hidden" ? 0 : speedOf(id) < SLOW ? 2 : 1;
/** The stage may show yet another thing at once: nobody sets out before, ms. */
const LOOKS_FIRST = 600;
/** Someone still can't get there: they think again who stands where, ms. */
const THINKS_AGAIN = 8000;
/** Whose turn it is to go: first those who haven't yet, then the longest due. */
const inTurn = (a: Life, b: Life) => rank(a) - rank(b) || a.due - b.due;
/** Those the player's fighter turns the heads of. */
const LOOKERS = 2;

export function createWorld({
  room,
  ids,
  sight,
  random,
  now,
  pace = "lively",
}: WorldAsked) {
  const { moves, acts, strict } = PACES[pace];
  let grewAt = now,
    meetsAt = now + MEETS_APART,
    setsOutAt = now,
    thinksAt = Infinity,
    calledBack = new Set<BodyId>();
  const lives: Life[] = [];
  const asked: Choices = { sight, lives, random };
  const met = new Map<string, number>(),
    started = new Map<BodyId, number>();
  const bond = newBond(now, random);
  const find = (id: BodyId) => lives.find((l) => l.id === id);
  const lifeOf = (id: BodyId) => {
    const life = find(id);
    if (!life) throw new Error(`den keepers: ${id} isn't in this den`);
    return life;
  };
  const going = () => lives.filter((l) => l.going);
  /** On the move, in the middle of something, or about to be. */
  const active = (now: number, but?: Life) =>
    lives.filter(
      (l) => l !== but && (!isFree(l, now) || (strict && cueSoon(l, now))),
    ).length;
  const full = (now: number, but?: Life) =>
    going().length >= moves || (strict && active(now, but) >= acts);

  const stay = (life: Life, now: number) => {
    life.due = now + between(NATURES[life.id].stays, random) * 1000;
  };

  /** More of it behind a fighter than not: it comes out first. */
  const hiddenHalf = ({ box }: Slot) => behindFighters(asked.sight, box) > 0.5;

  /** Everyone at a first place. */
  function settle(now: number) {
    const everyone = ids
        .map((id) => newLife(id, room, random))
        .filter((l) => l.slots.length),
      at = firstPlaces(asked, everyone);
    lives.length = 0;
    for (const [life, slot] of at) {
      life.at = slot;
      life.since = now;
      life.slots = fromThere(life.slots, slot);
      if (HABITS[life.id].seat) life.home = slot;
      stay(life, now);
      // Not all at once: the first sets out after a few seconds.
      life.yet = hiddenHalf(slot) ? "hidden" : "out";
      life.due = now + 3000 + random() * (life.due - now);
      life.stirs = now + 600 + random() * 3400;
      lives.push(life);
    }
    // The quickest of the hidden first: the snail would keep them all in.
    lives
      .filter((l) => l.yet === "hidden")
      .sort((a, b) => speedOf(b.id) - speedOf(a.id))
      .forEach((l, i) => {
        l.due = now + 1000 + i * 700 + random() * 500;
        // In the middle of nothing then.
        l.stirs = l.due + COMES_OUT;
      });
  }
  settle(now);

  /** It sets out, unless someone on the move is in its way: then it waits. */
  function send(
    life: Life,
    to: Slot,
    legs: readonly Leg[],
    now: number,
    scoots?: true,
  ): Happening | undefined {
    const sweep = sweepOf(life.id, legs);
    if (inTheWay(lives, life, sweep, now)) {
      life.waits = now + WAITS;
      return undefined;
    }
    watched(life, legs, now);
    Object.assign(life, {
      at: to,
      going: true,
      left: now,
      legs,
      sweep,
      upset: false,
      yet: undefined,
      aside: false,
    });
    life.pull = undefined;
    if (scoots) life.home = to;
    return { kind: "go", id: life.id, legs, to, ...(scoots && { scoots }) };
  }

  /** Whoever lights up for others does as one comes by. */
  function watched(life: Life, legs: readonly Leg[], now: number) {
    for (const { who, answers } of LIGHTS_UP) {
      const lamp = find(who);
      if (!lamp || lamp === life || lamp.going) continue;
      const nearest = passes(life.id, legs)
        .map(({ after, box }) => ({
          after,
          x: middle(box),
          far: Math.abs(middle(box) - lamp.at.x),
        }))
        .reduce((a, b) => (b.far < a.far ? b : a));
      if (nearest.far > NEAR || !fresh(who, now)) continue;
      lamp.cues.push({
        does: answers,
        at: now + Math.max(0, nearest.after - 500),
        x: nearest.x,
      });
    }
  }
  /** Not twice in a while: it would be a clockwork. */
  function fresh(who: BodyId, now: number) {
    if (now - (started.get(who) ?? -Infinity) < AGAIN) return false;
    started.set(who, now);
    return true;
  }
  /** Those who mind what this one does. */
  function minded({ id, does }: Doing, now: number) {
    for (const r of REACTIONS) {
      if (r.to !== id || r.does !== does) continue;
      const by = lifeOf(id),
        who = find(r.who);
      if (!who || who.going || Math.abs(who.at.x - by.at.x) > r.within)
        continue;
      // It is on its way out into view.
      if (who.yet === "hidden") continue;
      if (fresh(r.who, now))
        who.cues.push({ does: r.answers, at: now + TAKES_IT_IN, x: by.at.x });
    }
  }

  const muchBetter = (to: Slot, than: Slot) =>
    !mayRest(asked.sight, than.shown) ||
    !feetShow(asked.sight, than.feet) ||
    behindFighters(asked.sight, to.box) <
      behindFighters(asked.sight, than.box) - 0.1;

  /** Someone isn't in its new place yet, or has lost the wall it would go to. */
  const stillCrowded = (now: number) =>
    lives.some((l) => l.goal || (isFree(l, now) && hasNoWall(asked, l)));

  /** Who stands where now, those behind the fighters first of all. */
  function makeRoom(now: number) {
    const to = roomForAll(asked);
    for (const l of lives) {
      l.goal = to.get(l);
      if (l.goal) l.due = Math.min(l.due, now);
    }
    thinksAt = now + THINKS_AGAIN;
  }

  /** Where this one goes, if anywhere is better than here. */
  function setOut(life: Life, now: number): Happening | undefined {
    const { fond, homely, sits } = NATURES[life.id];
    // The Twins never set out together, like one.
    if (fond && find(fond)?.going) {
      life.waits = now + WAITS;
      return undefined;
    }
    const making = lives.some((l) => l.goal);
    const goes = (to: Slot, scoots?: true) => {
      const legs = wayTo(asked, room, life, to, scoots);
      return send(life, to, making ? inHaste(legs) : legs, now, scoots);
    };
    if (life.goal) {
      const to = life.goal;
      // Back into its tub first, it goes along.
      if (life.home && life.at !== life.home) return goes(life.home);
      // Its own tub is no hindrance: that goes along.
      const others = lives.filter((l) => l !== life);
      if (!taken(others).some((b) => overlap(b, to.takes))) {
        const went = goes(to, life.home && true);
        if (went) life.goal = undefined;
        return went;
      }
      // Whoever is there goes first; not for ever.
      if (now - life.due < GOAL_MS) {
        life.waits = now + WAITS;
        return undefined;
      }
      life.goal = undefined;
    }
    if (life.home) {
      // Its tub is behind a fighter: it moves house.
      if (illSeen(asked.sight, life.home) && life.at === life.home) {
        const to = choose(asked, life, life.home);
        if (to && muchBetter(to, life.home)) return goes(to, true);
      }
      if (life.at !== life.home) return goes(life.home);
    }
    // Whoever melts to get about is itself for a while in between.
    const sitting = sits && !life.upset && !onTrack(life.at);
    const seat = sitting ? sittingPlace(asked, room, life) : undefined;
    if (seat) return goes(seat);
    // Whoever keeps to its place goes out and back; elsewhere, once it has
    // been poked too often, with the place itself.
    const stays = homely && !life.upset;
    const to = stays ? undefined : choose(asked, life, life.at);
    if (to) return goes(to, homely);
    // Every place of its own is taken: it moves along, out of others' way.
    const along = sits && onTrack(life.at) && sittingPlace(asked, room, life);
    if (along) return goes(along);
    const inTheirWay = life.makesWay || (life.aside && onTrack(life.at)),
      unseen = sits && life.yet === "hidden",
      aside = (inTheirWay || unseen) && outOfTheWay(asked, life);
    if (aside) return goes(aside);
    // Up and down there it is in everyone's way: only now and then.
    if (sits && onTrack(life.at) && now - life.since < STRETCHES_MS) {
      life.waits = now + WAITS;
      return undefined;
    }
    const out = strollOf(asked, room, life);
    if (out) return send(life, life.at, out, now);
    stay(life, now);
    return undefined;
  }

  /**
   * Two at rest near each other who haven't met for a while: those who mean
   * something to each other first. The Twins have their own (./twins.ts).
   */
  function meeting(now: number): Happening | undefined {
    if (now < meetsAt || full(now) || (strict && active(now) + 2 > acts))
      return undefined;
    const idle = lives.filter((l) => isFree(l, now) && !cueSoon(l, now));
    const near = idle.flatMap((a) =>
      idle
        .filter(
          (b) =>
            a.id < b.id &&
            NATURES[a.id].fond !== b.id &&
            Math.abs(a.at.x - b.at.x) <= NEAR &&
            now - (met.get(`${a.id}+${b.id}`) ?? -Infinity) >= MEET_AGAIN,
        )
        .map((b) => ({ a, b, own: isOwnMeeting(a.id, b.id) })),
    );
    const two = near.find((n) => n.own) ?? near[0];
    return two && meet(two.a, two.b, now);
  }
  function meet(a: Life, b: Life, now: number): Happening | undefined {
    const m = meetingOf(a.id, b.id),
      first = lifeOf(m.first),
      second = lifeOf(m.second),
      does = m.does ?? [greetingOf(first), greetingOf(second)];
    met.set(`${a.id}+${b.id}`, now);
    // As it looks where it is now, one of them hasn't that act.
    if (!can(first, does[0]) || !can(second, does[1])) return undefined;
    meetsAt = now + MEETS_APART;
    const visitor = [first, second].find(
        (l) => ALONG[l.id] === "fly" && !NATURES[l.id].shy,
      ),
      friend = visitor === first ? second : first,
      call = visitor && visit(visitor, friend, now);
    const starts = now + (call ? rideMs(call.id, [call.there]) : 0);
    for (const [i, l] of [first, second].entries()) {
      l.needs.company = 0;
      const over = starts + turnsIn(l.id) + takes(l, does[i]);
      // Nobody leaves in the middle of it.
      l.due = Math.max(l.due, over);
      // Its caller is on the way: it goes on with its own things till then.
      if (call && l === friend)
        l.cues.push({ does: does[i], at: starts, x: call.there.to[0] });
      else {
        l.busy = over;
        quiet(l, over, random);
      }
    }
    if (visitor && call) {
      visitor.going = true;
      visitor.left = now;
      visitor.sweep = sweepOf(visitor.id, [call.there]);
    }
    if (m.scatters) {
      first.upset = true;
      first.due = now;
    }
    return {
      kind: "meet",
      first: m.first,
      second: m.second,
      does,
      ...(m.stays && { stays: m.stays }),
      ...(call && { call }),
    };
  }
  /** Up to a friend by air, if there is a way nobody else is on. */
  function visit(visitor: Life, friend: Life, now: number) {
    const call = callOn(asked.sight, {
      id: visitor.id,
      from: visitor.at,
      friend: friend.at.box,
      others: taken(lives, visitor).filter((box) => box !== friend.at.takes),
      fliers: inTheAir(lives, visitor).filter((box) => box !== friend.at.box),
    });
    const free =
      call && !inTheWay(lives, visitor, sweepOf(visitor.id, [call.there]), now);
    return free ? call : undefined;
  }

  /** What passes between the Twins, when both can take it. */
  function twins(now: number) {
    const fizz = find("fizz"),
      crackle = find("crackle");
    if (!fizz || !crackle || now < bond.due) return;
    if (![fizz, crackle].every((l) => isFree(l, now) && !cueSoon(l, now)))
      return;
    const { cues, goes } = passesBetween(
      bond,
      together(fizz, crackle),
      now,
      random,
    );
    const other = { fizz: crackle, crackle: fizz };
    for (const { who, does, after } of cues)
      lifeOf(who).cues.push({ does, at: now + after, x: other[who].at.x });
    if (!goes) return;
    const life = lifeOf(goes.who);
    life.pull = { who: other[goes.who].id, to: goes.to };
    life.due = now + goes.after;
  }

  /**
   * The one on foot who has waited longest for a free way: nobody else on
   * foot sets out before it, be it in the middle of something, and whoever
   * sits on the way moves on.
   */
  function keptWaiting(now: number) {
    const [first] = lives
      .filter((l) => ALONG[l.id] !== "fly" && !l.going)
      .filter((l) => now - l.due > (l.yet === "hidden" ? 0 : KEPT_MS))
      .sort(inTurn);
    if (!first) return undefined;
    // There is no way for it now: the others needn't wait any longer.
    if (now - first.due > KEPT_MS + GIVES_UP) {
      stay(first, now);
      return undefined;
    }
    for (const l of lives)
      if (l !== first && onTrack(l.at) && isFree(l, now)) {
        l.due = Math.min(l.due, now);
        l.aside = now - l.since > SITS_ON && now - first.due > SITS_ON;
      }
    return first;
  }

  const actOf = (life: Life, now: number) => {
    const act = doing(
      life,
      now,
      asked.sight,
      () => taken(lives, life),
      random,
      active(now, life) >= acts,
      strict,
    );
    if (act) minded(act, now);
    return act;
  };

  return {
    /** Where each is now. */
    places: () =>
      lives.map(({ id, at, home, going }) => ({ id, at, home, going })),
    moving: () => going().length,

    /** What happens now, if anything: call it a few times a second. */
    next(now: number): Happening[] {
      const minutes = Math.max(0, now - grewAt) / 60_000;
      grewAt = now;
      for (const l of lives) grow(l, minutes);
      const happens: Happening[] = [];
      twins(now);
      if (now > thinksAt) {
        thinksAt = now + THINKS_AGAIN;
        if (stillCrowded(now)) makeRoom(now);
      }
      const next = keptWaiting(now),
        making = lives.some((l) => l.goal);
      // Whoever is where another is to be has somewhere else to go first.
      for (const l of lives) {
        l.makesWay = inAGoal(lives, l);
        if (l.makesWay) l.due = Math.min(l.due, now);
      }
      const waiting = lives
        // While they make room, whoever stands well stays out of it.
        .filter((l) => !making || l.goal || l.yet === "hidden" || l.makesWay)
        .filter(
          (l) =>
            !next ||
            l === next ||
            l.goal ||
            ALONG[l.id] === "fly" ||
            onTrack(l.at),
        )
        .filter(
          (l) =>
            isFree(l, now) &&
            now >= Math.max(l.due, l.waits, setsOutAt) &&
            !cueSoon(l, now),
        )
        .sort(
          (a, b) =>
            Number(b.upset) - Number(a.upset) ||
            Number(b.makesWay ?? false) - Number(a.makesWay ?? false) ||
            inTurn(a, b),
        );
      for (const life of waiting) {
        if (full(now, life)) break;
        const go = setOut(life, now);
        if (go) happens.push(go);
      }
      if (!happens.length) {
        const m = meeting(now);
        if (m) happens.push(m);
      }
      // Whoever has been quiet the longest first.
      for (const life of [...lives].sort((a, b) => a.stirs - b.stirs)) {
        const act = actOf(life, now);
        if (act) happens.push(act);
      }
      return happens;
    },

    /** It has arrived: it settles, and turns to what is at hand. */
    arrived(id: BodyId, now: number): Happening | undefined {
      const life = lifeOf(id);
      calledBack.delete(id);
      Object.assign(life, {
        going: false,
        legs: [],
        sweep: [],
        busy: now,
        since: now,
      });
      life.stirs = now + 500 + random() * 1500;
      stay(life, now);
      const { sits } = NATURES[id];
      if (sits && onTrack(life.at))
        life.due = now + between(sits, random) * 1000;
      // It was out as friends came in: it makes room now.
      if (life.goal) life.due = now;
      else if (life.home && life.at !== life.home)
        life.due = now + between(VISIT, random) * 1000;
      // Chased off: it is gone as soon as it is back.
      if (life.upset) life.due = now + 500;
      const gives = givesAt(asked, id, life.at, taken(lives, life));
      for (const n of NEEDS) life.needs[n] *= 1 - Math.min(1, gives[n] ?? 0);
      const { likes, uses } = NATURES[id];
      const what = [...life.at.has].sort(
        (a, b) => (likes[b.offer] ?? 0) - (likes[a.offer] ?? 0),
      )[0];
      if (life.upset || !what || !likes[what.offer]) return undefined;
      life.lately = [what.of, ...life.lately].slice(0, 2);
      // Not what it has only just done.
      const does = [uses?.[what.offer], greetingOf(life)].find(
        (d) => d && can(life, d) && d !== life.did[0],
      );
      if (!does) return undefined;
      const act = begin(life, does, now, random, { x: what.x, with: what.of });
      minded(act, now);
      return act;
    },

    /**
     * The stage shows something else now: whoever is hidden moves first.
     * Whoever strolls about on the floor, in their way, is called back.
     */
    sees(next: Sight, now: number) {
      asked.sight = next;
      setsOutAt = now + LOOKS_FIRST;
      const badly = lives.filter((l) => illSeen(next, livesAt(l)));
      for (const l of lives) l.goal = undefined;
      // The floor is narrow: they make room for each other as well.
      if (badly.some((l) => ALONG[l.id] !== "fly")) makeRoom(now);
      for (const l of lives) {
        if (hiddenHalf(livesAt(l))) l.yet = "hidden";
        if (badly.includes(l)) l.due = Math.min(l.due, now);
        if (l.goal || l.yet === "hidden") l.stirs = setsOutAt + COMES_OUT;
      }
      // Whoever would have a head under its feet then moves on too.
      for (const l of lives)
        if (!l.goal && perched(lives, l, l.at)) l.due = Math.min(l.due, now);
      calledBack = new Set(
        lives.some((l) => l.goal)
          ? lives
              .filter((l) => l.going && floorOnly(l) && isStroll(l.legs))
              .map((l) => l.id)
          : [],
      );
    },
    /** Who is to turn back as soon as it can: not at an end of its way. */
    calledBack: (): readonly BodyId[] => [...calledBack],
    /** Out on a stroll, now `at` there, it goes back; undefined: it goes on. */
    turnsBack(id: BodyId, at: Point, now: number): Happening | undefined {
      const life = lifeOf(id),
        way = backFrom(life.legs, at);
      if (!way) return undefined;
      calledBack.delete(id);
      const legs = inHaste(way);
      Object.assign(life, { left: now, legs, sweep: sweepOf(id, legs) });
      return { kind: "go", id, legs, to: life.at };
    },

    /** The player's fighter changed, or a friend came in: the nearest look. */
    noticed(x: number, now: number): Happening[] {
      return lives
        .filter((l) => isFree(l, now))
        .sort((a, b) => Math.abs(a.at.x - x) - Math.abs(b.at.x - x))
        .slice(0, Math.min(LOOKERS, acts))
        .map(({ id }) => ({ kind: "look", id, x }));
    },

    /** Whoever comes after one that stops for `ms` on its way stops too. */
    heldUp: (id: BodyId, now: number, ms: number) =>
      heldUp(lives, lifeOf(id), now, ms).map((l) => l.id),
    /** Tapped: it talks for `ms`. One too many, and it goes elsewhere. */
    tapped(id: BodyId, now: number, ms = 0): "answers" | "enough" {
      const life = lifeOf(id);
      if (life.going)
        for (const l of [life, ...heldUp(lives, life, now, ms)]) l.left += ms;
      else {
        life.busy = now + ms;
        quiet(life, life.busy, random);
      }
      life.taps = [...life.taps.filter((t) => now - t < REMEMBERS), now];
      if (life.taps.length < NATURES[id].patience) return "answers";
      life.taps = [];
      if (!life.going) {
        life.upset = true;
        life.due = now + 1200;
      }
      return "enough";
    },
  };
}
export type World = ReturnType<typeof createWorld>;
