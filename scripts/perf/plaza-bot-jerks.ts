/**
 * How the pitch bots move on your screen: do they turn like a body, or jerk?
 * (Owner, 25 Dec 2026: "di chuyển nhanh hoặc đổi vị trí nhanh quá".)
 *
 *   npx tsx scripts/perf/plaza-bot-jerks.ts      # nobody, one and two people
 *
 * The real server and the browser's own ball view over a modelled 80 ms link
 * (plaza-ball-sim.ts), 60 frames a second: each bot's place, and the picture
 * the Plaza draws of it (plaza-view.ts), frame by frame.
 */
import {
  stepPlazaView,
  type PlazaViewState,
} from "../../apps/client/src/plaza/plaza-view.js";
import { PLAZA } from "../../packages/shared/src/plaza.js";
import { PITCH_BOT } from "../../packages/shared/src/plaza-pitch.js";
import { newBallClient, type BallWatcher } from "./plaza-ball-clients.js";
import { BALL_LINKS, playBall } from "./plaza-ball-sim.js";

/** What counts as a jerk. */
const JERK = {
  /** A turn of over so many degrees within so long (s), both ways walked at
   * over so many px/s: about face, faster than a body would. */
  turn: 90,
  within: 0.3,
  moving: 60,
  /** The speed changes by over so much (px/s) from one frame to the next. */
  jolt: 100,
  /** Over the fastest pace by so much is a slide, not a walk. */
  slide: 1.25,
} as const;

/** One bot's jerks, over the frames watched. */
class BotWatch {
  private path: { t: number; vx: number; vy: number }[] = [];
  private at: { x: number; y: number } | null = null;
  private view: PlazaViewState = {};
  private look = "";
  private lookSince = 0;
  private turned = -Infinity;
  readonly count = { turns: 0, shakes: 0, jolts: 0, slides: 0, flips: 0 };

  frame(t: number, dt: number, x: number, y: number, face: number) {
    const was = this.at;
    this.at = { x, y };
    // (Back home after a goal is no walk.)
    if (!was || Math.hypot(x - was.x, y - was.y) > 60) return void this.reset();
    const v = { t, vx: (x - was.x) / dt, vy: (y - was.y) / dt },
      last = this.path[this.path.length - 1],
      speed = Math.hypot(v.vx, v.vy),
      n = this.count;
    if (last && Math.hypot(v.vx - last.vx, v.vy - last.vy) > JERK.jolt)
      n.jolts++;
    if (speed > PLAZA.speed * PITCH_BOT.pace * JERK.slide) n.slides++;
    this.path = this.path.filter((p) => p.t >= t - JERK.within);
    const about = Math.cos((JERK.turn * Math.PI) / 180);
    if (
      speed > JERK.moving &&
      t - this.turned > JERK.within &&
      this.path.some((p) => {
        const s = Math.hypot(p.vx, p.vy);
        return (
          s > JERK.moving && (p.vx * v.vx + p.vy * v.vy) / (s * speed) < about
        );
      })
    ) {
      n.turns++;
      // … and again within twice that: to and fro.
      if (t - this.turned < JERK.within * 2.5) n.shakes++;
      this.turned = t;
    }
    this.path.push(v);
    // The picture: its view, and mirrored or not.
    this.view.vx = v.vx;
    this.view.vy = v.vy;
    const view = stepPlazaView(this.view, dt),
      look = view === "up" ? view : `${view} ${face}`;
    if (look === this.look) return;
    if (this.look && t - this.lookSince < JERK.within) n.flips++;
    this.look = look;
    this.lookSince = t;
  }
  private reset() {
    this.path = [];
  }
}
export type BotJerks = BotWatch["count"];

/** Each bot's jerks a minute, mean over the bots and `matches`. */
export function botJerks(
  people: 0 | 1 | 2,
  matches: number,
  seconds = 120,
): BotJerks {
  const total: BotJerks = {
    turns: 0,
    shakes: 0,
    jolts: 0,
    slides: 0,
    flips: 0,
  };
  let bots = 0;
  const { name: _, ...link } = BALL_LINKS[1];
  for (let seed = 1; seed <= matches; seed++) {
    const watches = new Map<number, BotWatch>();
    playBall({
      drill: "play",
      ...link,
      people,
      seed,
      count: seconds,
      aimOff: 10,
      client: () => newBallClient(watching(watches)),
    });
    for (const { count } of watches.values()) {
      bots++;
      for (const k of Object.keys(total) as (keyof BotJerks)[])
        total[k] += count[k];
    }
  }
  for (const k of Object.keys(total) as (keyof BotJerks)[])
    total[k] = +(total[k] / bots / (seconds / 60)).toFixed(2);
  return total;
}

/** Each bot watched as the browser draws it. */
function watching(watches: Map<number, BotWatch>): BallWatcher {
  const faces = new Map<number, number>();
  let t = 0;
  return {
    state(s) {
      for (const w of s.walkers) faces.set(w[0], w[4]);
    },
    frame(dt, bots) {
      t += dt;
      for (const { id, x, y } of bots) {
        let w = watches.get(id);
        if (!w) watches.set(id, (w = new BotWatch()));
        w.frame(t, dt, x, y, faces.get(id) ?? 1);
      }
    },
  };
}

if (process.argv[1]?.endsWith("plaza-bot-jerks.ts"))
  for (const people of [0, 1, 2] as const)
    console.log(
      `${people} on the pitch, each bot a minute:`,
      botJerks(people, 8),
    );
