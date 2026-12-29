/**
 * What the crew does while the front door waits for the player: each act is
 * something one, two or all of them do together to welcome whoever is
 * looking, and the crew keeps choosing the next from who is free, who stands
 * near whom, and who has been at the back the longest (owner, 29 Dec 2026:
 * "cho tụi nó tương tác hành động di chuyển với nhau theo chủ đề chào đón
 * người chơi"). It is a few rules on the player's own phone, no service.
 */
import { type Agent, placeNow } from "./agent";
import { SKY } from "./crew";

export interface Act {
  name: string;
  /** How often it is chosen beside the others. */
  weight: number;
  /** Who would do it now, or nobody. */
  cast(free: readonly Agent[], random: () => number): Agent[] | null;
  play(cast: readonly Agent[]): Promise<void>;
}

const pause = (ms: number) => new Promise<void>((go) => setTimeout(go, ms));
/** Near enough to talk or trade places: a step or two away. */
const NEAR = 160;

const pick = <T>(from: readonly T[], random: () => number): T | undefined =>
  from[Math.floor(random() * from.length)];
const onDeck = (agent: Agent) =>
  agent.spot.stands === "deck" && !!placeNow(agent.spot);
const up = (agent: Agent) => placeNow(agent.spot)!.up;
/** Its place across the screen, comparable within one side of it. */
const across = ({ spot }: Agent) =>
  placeNow(spot)!.x * (spot.from === "right" ? -1 : 1);

/** Two neighbors on the boards, the left one first. */
function neighbors(
  free: readonly Agent[],
  fits: (a: Agent, b: Agent) => boolean = () => true,
) {
  const deck = free.filter(onDeck);
  return deck.flatMap((a) =>
    deck
      .filter(
        (b) =>
          a.spot.from === b.spot.from &&
          across(a) < across(b) &&
          across(b) - across(a) < NEAR &&
          fits(a, b),
      )
      .map((b) => [a, b]),
  );
}

/** Turns taken at the front so far. */
let turns = 0;
/** "Hi!": laughing, arms up, two jumps. */
async function greet(agent: Agent) {
  agent.greeting(true);
  await agent.hop(2);
  await pause(900);
  agent.greeting(false);
}

export const ACTS: readonly Act[] = [
  {
    name: "hello",
    weight: 3,
    cast: (free, random) => {
      const one = pick(
        free.filter((agent) => placeNow(agent.spot)),
        random,
      );
      return one ? [one] : null;
    },
    play: async ([one]) => greet(one!),
  },
  {
    // Whoever waited longest behind comes to the front.
    name: "your turn",
    weight: 4,
    cast: (free) => {
      const pairs = neighbors(free, (a, b) => up(a) !== up(b)).map((pair) =>
        [...pair].sort((a, b) => up(b) - up(a)),
      );
      return (
        pairs.sort((a, b) => a[0]!.behindSince - b[0]!.behindSince)[0] ?? null
      );
    },
    play: async ([behind, before]) => {
      const [forward, backward] = [before!.spot, behind!.spot];
      before!.behindSince = ++turns;
      await Promise.all([
        behind!.goTo(forward),
        pause(120).then(() => before!.goTo(backward)),
      ]);
      await greet(behind!);
    },
  },
  {
    // Turned to each other: one says something, the other answers, a laugh.
    name: "chat",
    weight: 3,
    cast: (free, random) => pick(neighbors(free), random) ?? null,
    play: async ([left, right]) => {
      left!.look("right");
      right!.look("left");
      await pause(250);
      await left!.lean(7);
      await right!.lean(-7);
      await left!.lean(5, 480);
      await Promise.all([left!.hop(2, 7, 260), right!.hop(2, 7, 260)]);
      left!.look("front");
      right!.look("front");
    },
  },
  {
    name: "cheer",
    weight: 2,
    cast: (free, random) => pick(neighbors(free), random) ?? null,
    play: async (pair) => {
      await Promise.all(pair.map(greet));
    },
  },
  {
    // Lumoth flies past behind the name, to the other side of it.
    name: "fly past",
    weight: 1,
    cast: (free) => {
      const flyer = free.find(({ spot }) => SKY.includes(spot));
      return flyer && placeNow(flyer.spot) ? [flyer] : null;
    },
    play: async ([flyer]) => {
      await flyer!.goTo(SKY.find((spot) => spot !== flyer!.spot)!);
      await greet(flyer!);
    },
  },
];

/** Everybody at once, from the middle outward: the screen opens with it. */
const WELCOME: Act = {
  name: "welcome",
  weight: 0,
  cast: (free) => [...free],
  play: async (all) => {
    await Promise.all(
      all
        .filter((agent) => placeNow(agent.spot))
        .map(async (agent) => {
          await pause(Math.abs(across(agent)) * 1.6);
          await greet(agent);
        }),
    );
  },
};
/** Everybody again after this many smaller acts. */
const WELCOME_EVERY = 14;

/** One of the acts somebody is free for, by weight. */
export function choose(
  free: readonly Agent[],
  last: string,
  random: () => number,
): { act: Act; cast: Agent[] } | null {
  const can = ACTS.filter(({ name }) => name !== last).flatMap((act) => {
    const cast = act.cast(free, random);
    return cast ? [{ act, cast }] : [];
  });
  let at = random() * can.reduce((sum, { act }) => sum + act.weight, 0);
  return can.find(({ act }) => (at -= act.weight) < 0) ?? null;
}

interface Stage {
  crew: readonly Agent[];
  /** Acts at one time. */
  together: number;
  /** Nothing may move now: another screen is over it, or the player's
   *  settings say so. */
  still(): boolean;
  /** The screen has left the page. */
  gone(): boolean;
  random?: () => number;
}

/** Keep the crew busy until the screen is gone. */
export async function liven({
  crew,
  together,
  still,
  gone,
  random = Math.random,
}: Stage) {
  let running = 0,
    count = 0,
    last = "",
    moved = false;
  const start = async (act: Act, cast: Agent[]) => {
    running++;
    count++;
    last = act.name;
    moved = true;
    for (const agent of cast) agent.busy = true;
    await act.play(cast);
    for (const agent of cast) agent.busy = false;
    running--;
  };
  await pause(700);
  while (!gone()) {
    if (still()) {
      if (moved) for (const agent of crew) agent.rest();
      moved = false;
    } else if (crew.some(({ asleep }) => asleep)) {
      // Awake again, once what was let go has run out.
      if (!running) for (const agent of crew) agent.asleep = false;
    } else if (count % WELCOME_EVERY === 0) {
      // All of them: once what they are doing is done.
      if (!running) void start(WELCOME, WELCOME.cast([...crew], random)!);
    } else if (running < together) {
      const next = choose(
        crew.filter(({ busy }) => !busy),
        last,
        random,
      );
      if (next) void start(next.act, next.cast);
    }
    await pause(500 + random() * 900);
  }
  for (const agent of crew) agent.rest();
}
