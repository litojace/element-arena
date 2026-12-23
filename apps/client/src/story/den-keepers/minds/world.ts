/**
 * The small Keepers' lives in one den (docs/den-keepers.md, "A mind of
 * their own"): who is where, and what happens next. No page and no clock of
 * its own: the stage (../lives.ts) tells it the time and what it shows, and
 * plays what it says happens. The same seed, sights and times replay the
 * same lives.
 */
import { HABITS } from "../habits";
import { fromThere, type Slot } from "../rooms/slots";
import type { RoomMap } from "../rooms/types";
import { behindFighters, feetShow, type Sight } from "../sight";
import { mustLook, type Way } from "../faces";
import { ALONG, SPEED, turnsIn } from "../moves/gaits";
import type { Leg } from "../moves/paths";
import { rideMs } from "../moves/ride";
import type { BodyId } from "../who";
import {
  boxedIn,
  SLACK,
  choose,
  givesAt,
  illSeen,
  isSeen,
  isUncovered,
  inTheAir,
  NEAR,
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
import { placesFor } from "./opening";
import { PACES, type Pace } from "./paces";
import { outOfTheWay, sittingPlace } from "./stops";
import { newBond, passes as passesBetween } from "./twins";
import {
  heldUp,
  inTheWay,
  onTrack,
  passes,
  lostOn,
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
/** So long one stays on the walkers' track with nowhere else to go, ms. */
const STRETCHES_MS = 50_000;
/** The stage changed: they take it in, and nobody sets out for so long, ms. */
const LOOKS_FIRST = 2500;
/** Whoever is at another place now is only just coming into sight, ms. */
const COMES_IN = 500;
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
      /** The only way it may look there, a friend before the other side. */
      looks?: Way;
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

/** Where one is now the stage has changed; without `at` it has no place. */
export interface Reseated {
  id: BodyId;
  at?: Slot;
  /** The only way it may look there. */
  looks?: Way;
}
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
const rank = ({ id, stayedIn }: Life) =>
  !stayedIn ? 2 : speedOf(id) < SLOW ? 1 : 0;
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
    setsOutAt = now;
  /** Everyone who lives here, and those of them the stage has a place for. */
  const everyone = ids
      .map((id) => newLife(id, room, random))
      .filter((l) => l.everywhere.length),
    lives: Life[] = [];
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

  /** The only way this one may look where it is, or is going. */
  const looksAt = ({ id, at }: Life) => mustLook(asked.sight, id, at);

  const stay = (life: Life, now: number) => {
    life.due = now + between(NATURES[life.id].stays, random) * 1000;
  };

  /** At a place all at once: as the den opens, or the stage changes. */
  function put(life: Life, slot: Slot, now: number) {
    Object.assign(life, {
      at: slot,
      home: HABITS[life.id].seat && slot,
      looks:
        HABITS[life.id].seat && (mustLook(asked.sight, life.id, slot) ?? 1),
      slots: fromThere(life.everywhere, slot),
      going: false,
      legs: [],
      sweep: [],
      since: now,
      waits: 0,
      aside: false,
      overHeads: false,
      upset: false,
      pull: undefined,
      cues: [],
    });
    stay(life, now);
  }
  /** Those the stage has a place for, each there. */
  function present(at: ReadonlyMap<Life, Slot>) {
    lives.length = 0;
    lives.push(...at.keys());
  }
  /** Everyone at a first place. */
  function settle(now: number) {
    const at = placesFor(asked, everyone);
    for (const [life, slot] of at) {
      put(life, slot, now);
      // Not all at once: the first sets out after a few seconds.
      life.stayedIn = true;
      life.due = now + 3000 + random() * (life.due - now);
      life.stirs = now + 600 + random() * 3400;
    }
    present(at);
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
      stayedIn: false,
      aside: false,
      overHeads: false,
    });
    life.pull = undefined;
    if (scoots) life.home = to;
    return {
      kind: "go",
      id: life.id,
      legs,
      to,
      looks: looksAt(life),
      ...(scoots && { scoots }),
    };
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
      if (fresh(r.who, now))
        who.cues.push({ does: r.answers, at: now + TAKES_IT_IN, x: by.at.x });
    }
  }

  const muchBetter = (to: Slot, than: Slot) =>
    !isUncovered(asked.sight, than) ||
    !feetShow(asked.sight, than.feet) ||
    behindFighters(asked.sight, to.box) <
      behindFighters(asked.sight, than.box) - 0.1;

  /** Where this one goes, if anywhere is better than here. */
  function setOut(life: Life, now: number): Happening | undefined {
    const { fond, homely, sits } = NATURES[life.id];
    // The Twins never set out together, like one.
    if (fond && find(fond)?.going) {
      life.waits = now + WAITS;
      return undefined;
    }
    const goes = (to: Slot, scoots?: true) =>
      send(life, to, wayTo(asked, room, life, to, scoots), now, scoots);
    // Anywhere but where it would be out of sight for long on its way.
    const isLost = lostOn(asked, life),
      inView = (to: Slot) => !isLost(wayTo(asked, room, life, to));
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
    const seat = sitting ? sittingPlace(asked, room, life, inView) : undefined;
    if (seat) return goes(seat);
    // Whoever keeps to its place goes out and back; elsewhere, once it has
    // been poked too often, with the place itself.
    const stays = homely && !life.upset;
    const to = stays ? undefined : choose(asked, life, life.at, SLACK, inView);
    if (to) return goes(to, homely);
    // Every place of its own is taken: it moves along, out of others' way.
    const along =
      sits && onTrack(life.at) && sittingPlace(asked, room, life, inView);
    if (along) return goes(along);
    const aside =
      life.aside && onTrack(life.at) && outOfTheWay(asked, life, inView);
    if (aside) return goes(aside);
    // Up and down there it is in everyone's way: only now and then.
    if (sits && onTrack(life.at) && now - life.since < STRETCHES_MS) {
      life.waits = now + WAITS;
      return undefined;
    }
    const out = strollOf(asked, room, life, isLost);
    if (out) return send(life, life.at, out, now);
    if (!life.overHeads && boxedIn(asked, life)) {
      life.overHeads = true;
      life.waits = now + WAITS;
      return undefined;
    }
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
      .filter((l) => now - l.due > KEPT_MS)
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
      lives.map((life) => {
        const { id, at, home, going } = life;
        return { id, at, home, going, looks: looksAt(life) };
      }),
    moving: () => going().length,

    /** What happens now, if anything: call it a few times a second. */
    next(now: number): Happening[] {
      const minutes = Math.max(0, now - grewAt) / 60_000;
      grewAt = now;
      for (const l of lives) grow(l, minutes);
      const happens: Happening[] = [];
      twins(now);
      const next = keptWaiting(now);
      const waiting = lives
        .filter(
          (l) => !next || l === next || ALONG[l.id] === "fly" || onTrack(l.at),
        )
        .filter(
          (l) =>
            isFree(l, now) &&
            now >= Math.max(l.due, l.waits, setsOutAt) &&
            !cueSoon(l, now),
        )
        .sort((a, b) => Number(b.upset) - Number(a.upset) || inTurn(a, b));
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
      if (life.home && life.at !== life.home)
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
     * The stage shows something else now. Whoever would be hidden there, or
     * look worn, is at another place at once, as is whoever was on its way;
     * and whoever has no place in it isn't there till the next change.
     * Returns those the stage has to put elsewhere, turn round or take away.
     */
    changes(next: Sight, now: number): Reseated[] {
      asked.sight = next;
      setsOutAt = now + LOOKS_FIRST;
      meetsAt = Math.max(meetsAt, setsOutAt);
      const was = new Map(
          lives.map((l) => [l, l.going ? undefined : (l.home ?? l.at)]),
        ),
        kept = new Map(
          [...was].filter(
            (stood): stood is [Life, Slot] =>
              stood[1] !== undefined &&
              isSeen(next, { id: stood[0].id }, stood[1]),
          ),
        ),
        at = placesFor(asked, everyone, kept);
      present(at);
      return everyone.flatMap((life): Reseated[] => {
        const slot = at.get(life);
        if (!slot) return was.has(life) ? [{ id: life.id }] : [];
        // Out of its tub, close by, it is seen as well as at home.
        if (was.get(life)?.id === slot.id && life.at.id === slot.id) {
          const looks = looksAt(life);
          if (life.home) life.looks = looks ?? life.looks;
          return looks ? [{ id: life.id, at: slot, looks }] : [];
        }
        put(life, slot, now);
        life.busy = now + COMES_IN;
        life.stirs = life.busy + random() * 3000;
        return [{ id: life.id, at: slot, looks: looksAt(life) }];
      });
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
