/**
 * How a filmed fighter moves (README.md here), for play.ts. The game's bots
 * shuffle all the time and turn at every shot, which looks like jerking from
 * close up. Here each one mostly stands and faces its foe; now and then it
 * takes one clear step the way its bot wants to go, where that is free.
 */
import { facing } from "../../../apps/client/src/animation/controller";
import type { Input } from "../../../packages/shared/src/index";

type Spot = [x: number, y: number];
type At = { x: number; y: number };
/** Whether a step may end there; `taken`: where the others step to now. */
type Free = (seat: string, end: At, taken: At[]) => boolean;

/** The parts of a step, in ticks (30 a second). */
const STEP = {
  /** It stands and fights this long between two steps. */
  stand: 36,
  /** Its last swing ends before it sets off, or it would turn halfway. */
  ready: 8,
  walk: 10,
  /** It comes to rest before it swings again. */
  settle: 6,
};
/** About how far a step carries it (world units). */
const LONG = 70;
/** A cue falls away while its fighter still recovers from a swing. */
const POISED = 20;
/** A wish to move weaker than this is none (its input's length). */
const WISH = 0.3;
/** The ways it tries, each this far off its bot's own (radians). */
const WAYS = [0, 1, -1, 2, -2, 3, -3, 4].map((n) => (n * Math.PI) / 4);
/** Its aim must pass a facing's edge by this much to turn it (radians). */
const PAST_EDGE = 0.2;
/** It looks one way at least this long (ticks): a foe that whips past and back
 * does not spin it round. */
const LOOK = 10;

type Stance = { part: keyof typeof STEP; since: number };
const NEXT = {
  stand: "ready",
  ready: "walk",
  walk: "settle",
  settle: "stand",
} as const;

const stepped = (at: At, [x, y]: Spot): At => ({
  x: at.x + x * LONG,
  y: at.y + y * LONG,
});
const turnedBy = (a: number, b: number) =>
  Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** What a tick brings a fighter besides its bot's input. */
export type News = {
  /** Ticks to its next cue, if it has one. */
  cueIn?: number;
  /** It keeps its blows for later. */
  holds?: boolean;
  /** The middle of a warning circle it stands in, and has noticed. */
  marked?: At;
};

/** One fighter's footwork: what it does with each tick's input of its bot. */
export class Footwork {
  private stance: Stance;
  private way: Spot = [0, 0];
  /** Where its step ends, till it has. */
  heads?: At;
  private leaving = false;
  private aim?: number;
  private turned = -LOOK;

  /** `opens`: the ticks from which it may step, and swing. */
  constructor(
    private readonly place: Spot,
    private readonly free: (end: At) => boolean,
    private readonly opens: { steps: number; fire: number },
  ) {
    this.stance = { part: "stand", since: opens.steps - STEP.stand };
  }

  move(input: Input, at: At, tick: number, news: News = {}): Input {
    const { cueIn = Infinity, holds, marked } = news;
    const poised = cueIn > 0 && cueIn <= POISED;
    const { part, since } = this.stance;
    if (marked) this.leave(marked, at, tick);
    else if (tick - since >= STEP[part]) {
      if (part !== "stand") this.go(NEXT[part], tick);
      // No step that a cue would cut short.
      else if (cueIn <= 0 || cueIn > POISED + STEP.walk + STEP.ready) {
        const way = this.wayFor(input, at);
        if (way) {
          this.way = way;
          this.heads = stepped(at, way);
          this.go("ready", tick);
        }
      }
    }
    const walks = this.stance.part === "walk";
    const fights =
      this.stance.part === "stand" &&
      !poised &&
      !holds &&
      tick >= this.opens.fire;
    return {
      ...input,
      ...this.steadyAim(input, at, tick),
      dx: walks ? this.way[0] : 0,
      dy: walks ? this.way[1] : 0,
      basic: input.basic && fights,
      skill: fights ? input.skill : -1,
      dash: false,
      jump: false,
    };
  }

  /** Walks out of a mark by one straight way, till nothing marks it. */
  private leave(mark: At, at: At, tick: number) {
    if (!this.leaving) {
      const out = Math.atan2(at.y - mark.y, at.x - mark.x);
      const ways = WAYS.map((off): Spot => [
        Math.cos(out + off),
        Math.sin(out + off),
      ]);
      this.way = ways.find((way) => this.free(stepped(at, way))) ?? ways[0];
      this.heads = stepped(at, this.way);
    }
    // Each tick anew: its walk ends one tick past the mark's rim.
    this.go("walk", tick - STEP.walk + 1);
    this.leaving = true;
  }

  private go(part: Stance["part"], tick: number) {
    this.stance = { part, since: tick };
    this.leaving = false;
    if (part === "stand") this.heads = undefined;
  }

  /** The way its bot wants to go, or the nearest to it that is free. */
  private wayFor({ dx, dy }: Input, at: At): Spot | undefined {
    const home = Math.atan2(this.place[1] - at.y, this.place[0] - at.x);
    const wishes = Math.hypot(dx, dy) >= WISH;
    const away = Math.hypot(this.place[0] - at.x, this.place[1] - at.y);
    if (!wishes && away < LONG) return undefined;
    // Thrown far from its place, it walks home whoever stands there.
    if (away > 2 * LONG) return [Math.cos(home), Math.sin(home)];
    const wish = wishes ? Math.atan2(dy, dx) : home;
    return WAYS.map((off): Spot => [
      Math.cos(wish + off),
      Math.sin(wish + off),
    ]).find((way) => this.free(stepped(at, way)));
  }

  /** Its aim, held just inside its facing while it hovers over an edge. */
  private steadyAim({ aimX, aimY }: Input, at: At, tick: number) {
    const wants = Math.atan2(aimY - at.y, aimX - at.x);
    const held = this.aim;
    if (held !== undefined && facing(held) !== facing(wants)) {
      // From the middle of the facing it holds, its edge is an eighth away.
      const middle = Math.round(held / (Math.PI / 2)) * (Math.PI / 2);
      if (
        tick - this.turned < LOOK ||
        turnedBy(wants, middle) < Math.PI / 4 + PAST_EDGE
      )
        return this.aimAt(held, at);
      this.turned = tick;
    }
    this.aim = wants;
    return { aimX, aimY };
  }

  private aimAt(angle: number, at: At) {
    const far = 200;
    return {
      aimX: at.x + Math.cos(angle) * far,
      aimY: at.y + Math.sin(angle) * far,
    };
  }
}

/** Puts each seat's fighter on its feet, over the arena's last word on it. */
export function steady(
  arena: any,
  free: Free,
  places: Map<string, Spot>,
  opens: { steps: number; fire: number },
  now: () => { tick: number; news: (seat: string) => News },
) {
  const decide = arena.botInput.bind(arena);
  const taken = (seat: string) =>
    [...feet].flatMap(([id, { heads }]) => (id !== seat && heads) || []);
  const feet: Map<string, Footwork> = new Map(
    [...places].map(([seat, place], i) => [
      seat,
      new Footwork(place, (end) => free(seat, end, taken(seat)), {
        // A party steps in turn, never all at once.
        steps: opens.steps + (i * STEP.stand) / places.size,
        fire: opens.fire,
      }),
    ]),
  );
  arena.botInput = (bot: any, input: Input) => {
    const { tick, news } = now();
    const decided = decide(bot, input);
    return feet.get(bot.id)?.move(decided, bot, tick, news(bot.id)) ?? decided;
  };
}
