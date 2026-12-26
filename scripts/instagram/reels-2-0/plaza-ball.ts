/**
 * The Orb Ball in a film (README.md here), at the same moment as whoever
 * kicks it.
 *
 * The game draws other walkers a moment late (plaza-net.ts), and the ball
 * where it will be once your own feet get there. In a match that is right; to
 * somebody only watching, the ball flies off before the foot comes and is in
 * the net a frame later. In a film nobody is "you", so the ball, and the news
 * that it went in or that an orb was caught, wait for the people.
 */
import type { Page } from "@playwright/test";
import type { Patches } from "../../app-store/preview/battles";

/** The ball at a frame, as the game's PitchTracker reads it. */
export type BallMoment = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  /** Seconds until it is back on the spot after a goal (0: in play). */
  lock: number;
  /** Who touched it last. */
  last: number | null;
  keeper: boolean;
};

export const BALL_FILMED: Patches = {
  "plaza/orb-ball.ts": [
    [
      "this.view.drawn(rest)",
      "(window.__plazaBall?.() ?? this.view.drawn(rest))",
      "where the ball is drawn",
    ],
  ],
};

/** Has the page draw the ball as the server had it when the people did what
 * the picture shows (the clock stands still by now). */
export const ballWithThePeople = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      world = w.__plazaWorld,
      { clock } = w.__plaza.net,
      kept: [at: number, ball: BallMoment][] = [];
    const step = world.step.bind(world);
    world.step = (dt: number, at: number) => {
      const events = step(dt, at);
      const [copy] = world.copies.values();
      const { ball, last } = copy.pitch.match;
      // Nobody here is a bot, and only a bot is known to keep goal.
      kept.push([at, { ...ball, last, keeper: false }]);
      return events;
    };
    const shown = () => clock.now(performance.now()) - clock.delay();
    w.__plazaBall = () => {
      const at = shown(),
        next = kept.findIndex(([t]) => t >= at);
      if (next < 1) return kept[next]?.[1] ?? kept.at(-1)?.[1];
      const [from, was] = kept[next - 1],
        [to, is] = kept[next];
      // Taken back to the middle after a goal: put there, not rolled.
      if (was.lock > 0 && is.lock <= 0) return was;
      const k = (at - from) / (to - from),
        on = (a: number, b: number) => a + (b - a) * k;
      return {
        ...(k < 0.5 ? was : is),
        x: on(was.x, is.x),
        y: on(was.y, is.y),
        z: on(was.z, is.z),
      };
    };
    const fire = w.__sock.fire.bind(w.__sock);
    w.__sock.fire = (name: string, data: unknown) => {
      if (name !== "plaza-news" && name !== "plaza-orbs")
        return fire(name, data);
      setTimeout(() => fire(name, data), clock.delay());
    };
  });

/** The ball as the picture shows it now. */
export const ballNow = (page: Page): Promise<BallMoment> =>
  page.evaluate(() => (window as any).__plazaBall());
