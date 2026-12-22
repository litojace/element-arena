/**
 * The small Keepers' lives in one den (docs/den-keepers.md, "A mind of
 * their own"): who is where, what each needs, and who goes where next. No
 * page and no clock of its own: the stage (../layer.ts) tells it the time
 * and what it shows, and plays what it says happens. The same seed, sights
 * and times replay the same lives.
 */
import type { RaidBossId } from "../../../../../../packages/shared/src/raid-roster";
import { overlap } from "../rooms/fits";
import { slotsOf, type AtHand, type Slot } from "../rooms/slots";
import type { Box, RoomMap } from "../rooms/types";
import {
  badlySeen,
  behindFighters,
  grown,
  mayRest,
  outOfSight,
  WELL_SEEN,
  type Sight,
} from "../sight";
import { ALONG, UP } from "../moves/gaits";
import { pathTo, type Leg, type Track } from "../moves/paths";
import { callOn, flightTo, type Call } from "./flights";
import { firstPlaces } from "./opening";
import {
  BARE,
  FRIEND,
  GIVES,
  isOwnMeeting,
  meetingOf,
  NATURES,
  NEEDS,
  type Meeting,
  type Need,
  type Needs,
} from "./natures";

/** At most this many on the move, breathing with them counted (stirs.ts). */
export const MOVE_AT_ONCE = 2;
/** Taps further apart than this are forgotten, ms. */
const REMEMBERS = 9000;
/** Two this near each other meet, once in a while. */
const NEAR = 190;
const MEET_AGAIN = 150_000;
/** One meeting at a time, and none as the Lobby opens, ms. */
const MEETS_APART = 9000;
/** How long both stay for it, ms. */
const MEETING_MS = 7000;
/** A visit in the bubble, before it goes home to the tub, ms. */
const VISIT = [7000, 12_000] as const;
/** How far a stroll goes, with nowhere better to be. */
const STROLL = 320;
/** Between two bodies at rest. */
const APART = 6;
/** How much more hidden a place may be than the best there is. */
const SLACK = 0.08;
/** The same on the floor while arrangements are tried, to try more. */
const LOOSE = 0.3;
/** Who can go up a wall leaves the floor to those who can't. */
const LEAVES_FLOOR = 0.3;
export type Happening =
  /** It sets out; the stage plays the legs and says when it is there. */
  | {
      kind: "go";
      id: RaidBossId;
      legs: readonly Leg[];
      to: Slot;
      scoots?: true;
    }
  /** It does something with what is at hand. */
  | { kind: "do"; id: RaidBossId; what: AtHand }
  /** Two meet; whoever flies calls on the other, and says when it is back. */
  | { kind: "meet"; meeting: Meeting; call?: Call }
  /** It turns to look at the player's fighter, or another. */
  | { kind: "look"; id: RaidBossId; x: number };

interface Life {
  id: RaidBossId;
  slots: readonly Slot[];
  needs: Needs;
  /** Where it is, or where it is going. */
  at: Slot;
  going: boolean;
  /** When it may choose again. */
  due: number;
  /** The last few things it went to: not again so soon. */
  lately: string[];
  /** Where its tub stands, if it has one to come home to. */
  home?: Slot;
  /** One tap too many: it goes far, and first. */
  upset: boolean;
  taps: number[];
  track?: Track;
}

const middle = (b: Box) => (b[0] + b[2]) / 2;

export interface WorldAsked {
  room: RoomMap;
  ids: readonly RaidBossId[];
  sight: Sight;
  /** 0 to 1, seeded (lobby-dens/kit.ts rng). */
  random: () => number;
  now: number;
}

export function createWorld({ room, ids, sight, random, now }: WorldAsked) {
  let seen = sight,
    grewAt = now;
  const lives: Life[] = [];
  const met = new Map<string, number>();
  let meetsAt = now + MEETS_APART;
  const between = ([least, most]: readonly [number, number]) =>
    least + random() * (most - least);
  const lifeOf = (id: RaidBossId) => {
    const life = lives.find((l) => l.id === id);
    if (!life) throw new Error(`den keepers: ${id} isn't in this den`);
    return life;
  };

  /** What everyone but `me` takes up, where they are and where they go. */
  const taken = (me: Life | undefined) =>
    lives.flatMap((l) =>
      l === me
        ? l.home
          ? [l.home.box]
          : []
        : [l.at.box, ...(l.home && l.home !== l.at ? [l.home.box] : [])],
    );

  /** What a place gives this one, the best of each need. */
  function givesAt(id: RaidBossId, slot: Slot, others: readonly Box[]) {
    const { likes } = NATURES[id];
    const gives: Partial<Needs> = { ...BARE };
    const add = (from: Partial<Needs>, k: number) => {
      for (const need of NEEDS)
        gives[need] = Math.max(gives[need] ?? 0, (from[need] ?? 0) * k);
    };
    for (const { offer } of slot.has) add(GIVES[offer], likes[offer] ?? 0);
    const x = middle(slot.box);
    if (
      [...others.map(middle), ...seen.fighters.map((f) => f.x)].some(
        (at) => Math.abs(at - x) < NEAR,
      )
    )
      add(FRIEND, 1);
    return gives;
  }

  function score(life: Life, slot: Slot, others: readonly Box[], from?: Slot) {
    const gives = givesAt(life.id, slot, others);
    const need = NEEDS.reduce(
      (sum, n) => sum + life.needs[n] * (gives[n] ?? 0),
      0,
    );
    const x = middle(slot.box),
      crowd = others.filter((b) => Math.abs(middle(b) - x) < 150).length,
      away = from ? Math.abs(from.x - slot.x) : 0;
    return (
      need +
      random() * 0.12 -
      Math.max(0, crowd - 1) * 0.35 -
      behindFighters(seen, slot.box) * 1.5 -
      (UP[life.id] && slot.surface.kind === "floor" ? LEAVES_FLOOR : 0) -
      (life.upset ? -away / 700 : away / 2600) -
      (slot.has.some((h) => life.lately.includes(h.of)) ? 0.5 : 0)
    );
  }

  /** The places nobody is at, or going to, a few steps from `from`. */
  const freeFor = (
    life: Life,
    others: readonly Box[],
    from?: Slot,
    steps = 40,
  ) =>
    life.slots.filter(
      (s) =>
        !others.some((b) => overlap(grown(b, APART), s.box)) &&
        (!from || Math.abs(s.x - from.x) + Math.abs(s.y - from.y) > steps) &&
        (ALONG[life.id] !== "fly" || flightTo(seen, s, from) !== undefined),
    );
  /**
   * The places worth going to: under no control, and hardly more hidden
   * than the best one free. On the floor clear of every fighter wherever
   * that can be had, and nobody leaves a good place for a hidden one.
   */
  function goodOf(free: readonly Slot[], slack: number, from?: Slot) {
    const places = free
        .filter((s) => mayRest(seen, s.box))
        .map((slot) => ({ slot, hides: behindFighters(seen, slot.box) })),
      least = Math.min(...places.map((p) => p.hides)),
      here = from && behindFighters(seen, from.box),
      most = here === undefined ? Infinity : Math.max(WELL_SEEN, here);
    return places
      .filter(({ slot, hides }) =>
        slot.surface.kind === "floor"
          ? least > 0 && here !== 0
            ? hides <= Math.min(most, least + slack)
            : hides === 0
          : hides <= Math.min(most, least + SLACK),
      )
      .map((p) => p.slot);
  }

  /** The best place for it now, other than where it is. */
  function choose(life: Life, from?: Slot, slack = SLACK): Slot | undefined {
    const others = taken(life),
      free = freeFor(life, others, from);
    let best: Slot | undefined,
      most = -Infinity;
    for (const slot of goodOf(free, slack, from)) {
      const s = score(life, slot, others, from);
      if (s > most) [best, most] = [slot, s];
    }
    return best;
  }

  const stay = (life: Life, now: number) => {
    life.due = now + between(NATURES[life.id].stays) * 1000;
  };

  const newLife = (id: RaidBossId): Life => {
    const slots = slotsOf(id, room),
      { grows } = NATURES[id];
    return {
      id,
      slots,
      needs: Object.fromEntries(
        NEEDS.map((n) => [n, grows[n] * (0.6 + random() * 0.4)]),
      ) as Needs,
      at: slots[0],
      going: false,
      due: 0,
      lately: [],
      upset: false,
      taps: [],
    };
  };
  const everyone = [...ids].map(newLife).filter((l) => l.slots.length);

  /** Everyone at a first place. */
  function settle(now: number) {
    const floorOnly = (l: Life) =>
      !UP[l.id] && l.slots.every((s) => s.surface.kind !== "air");
    const at = firstPlaces<Life, Slot>({
      groups: [
        everyone.filter(floorOnly),
        everyone.filter((l) => !floorOnly(l)),
      ],
      choose(life, placed) {
        lives.length = 0;
        for (const [other, slot] of placed) {
          other.at = slot;
          lives.push(other);
        }
        return choose(life, undefined, LOOSE);
      },
      hides: (slot) => behindFighters(seen, slot.box),
    });
    lives.length = 0;
    for (const [life, slot] of at) {
      life.at = slot;
      if (life.id === "tidewyrm") life.home = slot;
      stay(life, now);
      // Not all at once: the first sets out after a few seconds.
      life.due = now + 3000 + random() * (life.due - now);
      lives.push(life);
    }
  }
  settle(now);

  const going = () => lives.filter((l) => l.going);

  /** The way there, on the track the other one on the move isn't on. */
  function wayTo(life: Life, to: Slot, scoots?: true) {
    const busy = going().map((l) => l.track);
    const track: Track = busy.includes("back") ? "front" : "back";
    life.track = track;
    const bow = flightTo(seen, to, life.at);
    return pathTo({ id: life.id, room, from: life.at, to, track, scoots, bow });
  }

  function send(life: Life, to: Slot, scoots?: true): Happening {
    const legs = wayTo(life, to, scoots);
    Object.assign(life, { at: to, going: true, upset: false });
    if (scoots) life.home = to;
    return { kind: "go", id: life.id, legs, to, ...(scoots && { scoots }) };
  }

  /**
   * Out and back, when every place in sight is taken: it turns round where
   * nobody stops, behind a fighter say (docs/den-keepers.md, "Between the
   * fighters"); where a full stage leaves none of those, where it shows most.
   */
  function stroll(life: Life): Happening | undefined {
    const near = freeFor(life, taken(life), life.at, 15).filter(
        (s) => Math.abs(s.x - life.at.x) < STROLL,
      ),
      clear = near.filter((s) => mayRest(seen, s.box)),
      most = Math.min(...near.map((s) => outOfSight(seen, s.box))),
      turns = clear.length
        ? clear
        : near.filter((s) => outOfSight(seen, s.box) === most);
    const turn = turns[Math.floor(random() * turns.length)];
    if (!turn) return undefined;
    const out = wayTo(life, turn),
      back = [...out]
        .reverse()
        .map((l): Leg => ({ ...l, from: l.to, to: l.from }));
    Object.assign(life, { going: true, upset: false });
    return { kind: "go", id: life.id, legs: [...out, ...back], to: life.at };
  }

  const muchBetter = (to: Slot, than: Slot) =>
    !mayRest(seen, than.box) ||
    behindFighters(seen, to.box) < behindFighters(seen, than.box) - 0.1;

  /** Where this one goes, if anywhere is better than here. */
  function setOut(life: Life, now: number): Happening | undefined {
    if (life.home) {
      // Its tub is behind a fighter: it moves house.
      if (badlySeen(seen, life.home.box) && life.at === life.home) {
        const to = choose(life, life.home);
        if (to && muchBetter(to, life.home)) return send(life, to, true);
      }
      if (life.at !== life.home) return send(life, life.home);
    }
    const to = choose(life, life.at);
    if (to) return send(life, to);
    const out = stroll(life);
    if (!out) stay(life, now);
    return out;
  }

  /**
   * Two at rest near each other who haven't met for a while: those who mean
   * something to each other first.
   */
  function meeting(now: number): Happening | undefined {
    if (now < meetsAt) return undefined;
    if (going().length >= MOVE_AT_ONCE) return undefined;
    const idle = lives.filter((l) => !l.going);
    const near = idle.flatMap((a) =>
      idle
        .filter(
          (b) =>
            a.id < b.id &&
            Math.abs(a.at.x - b.at.x) <= NEAR &&
            now - (met.get(`${a.id}+${b.id}`) ?? -Infinity) >= MEET_AGAIN,
        )
        .map((b) => ({ a, b, own: isOwnMeeting(a.id, b.id) })),
    );
    const two = near.find((n) => n.own) ?? near[0];
    if (!two) return undefined;
    const { a, b } = two,
      m = meetingOf(a.id, b.id);
    met.set(`${a.id}+${b.id}`, now);
    meetsAt = now + MEETS_APART;
    for (const l of [a, b]) l.needs.company = 0;
    const visitor = [m.first, m.second]
        .map(lifeOf)
        .find((l) => ALONG[l.id] === "fly"),
      friend = visitor === a ? b : a,
      call =
        visitor &&
        callOn(
          seen,
          visitor.id,
          visitor.at,
          friend.at.box,
          taken(visitor).filter((box) => box !== friend.at.box),
        );
    // Nobody leaves in the middle of it.
    for (const l of [a, b]) l.due = Math.max(l.due, now + MEETING_MS);
    if (visitor && call) visitor.going = true;
    if (m.scatters) {
      const first = lifeOf(m.first);
      first.upset = true;
      first.due = now + 2200;
    }
    return { kind: "meet", meeting: m, ...(call && { call }) };
  }

  return {
    /** Where each is now. */
    places: () =>
      lives.map(({ id, at, home, going }) => ({ id, at, home, going })),
    moving: () => going().length,

    /** What happens now, if anything: call it a few times a second. */
    next(now: number): Happening[] {
      const minutes = Math.max(0, now - grewAt) / 60_000;
      grewAt = now;
      for (const l of lives)
        for (const n of NEEDS)
          l.needs[n] = Math.min(
            1,
            l.needs[n] + NATURES[l.id].grows[n] * minutes,
          );
      const happens: Happening[] = [];
      const waiting = lives
        .filter((l) => !l.going && now >= l.due)
        .sort((a, b) => Number(b.upset) - Number(a.upset) || a.due - b.due);
      for (const life of waiting) {
        if (going().length >= MOVE_AT_ONCE) break;
        const go = setOut(life, now);
        if (go) happens.push(go);
      }
      if (!happens.length) {
        const m = meeting(now);
        if (m) happens.push(m);
      }
      return happens;
    },

    /** It has arrived: it settles, and turns to what is at hand. */
    arrived(id: RaidBossId, now: number): Happening | undefined {
      const life = lifeOf(id);
      life.going = false;
      life.track = undefined;
      stay(life, now);
      if (life.home && life.at !== life.home) life.due = now + between(VISIT);
      // Chased off: it is gone as soon as it is back.
      if (life.upset) life.due = now + 500;
      const gives = givesAt(id, life.at, taken(life));
      for (const n of NEEDS) life.needs[n] *= 1 - Math.min(1, gives[n] ?? 0);
      const { likes } = NATURES[id];
      const what = [...life.at.has].sort(
        (a, b) => (likes[b.offer] ?? 0) - (likes[a.offer] ?? 0),
      )[0];
      if (!what || !likes[what.offer]) return undefined;
      life.lately = [what.of, ...life.lately].slice(0, 2);
      return { kind: "do", id, what };
    },

    /** The stage shows something else now: whoever is hidden moves first. */
    sees(next: Sight, now: number) {
      seen = next;
      for (const l of lives)
        if (badlySeen(seen, (l.home ?? l.at).box)) l.due = Math.min(l.due, now);
    },

    /** The player's fighter changed, or a friend came in: the nearest look. */
    noticed(x: number): Happening[] {
      return lives
        .filter((l) => !l.going)
        .sort((a, b) => Math.abs(a.at.x - x) - Math.abs(b.at.x - x))
        .slice(0, MOVE_AT_ONCE)
        .map(({ id }) => ({ kind: "look", id, x }));
    },

    /** Tapped: whether that was one too many. Then it goes elsewhere. */
    tapped(id: RaidBossId, now: number): "answers" | "enough" {
      const life = lifeOf(id);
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
export type { Need };
