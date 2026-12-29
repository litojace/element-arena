/**
 * The reel-in card's gauge, played by the game itself: the real gauge
 * (fight/gauge.ts) over a real fight (plaza-fight.ts) that somebody steady
 * reels in, the Hold button beside it pressed and let go in step. Once the
 * fish is in, it fades out and another bites. Reduce motion: one still
 * moment of it, in the green.
 */
import {
  PLAZA_FIGHT,
  plazaFightStart,
  plazaFightStep,
  type PlazaFight,
} from "../../../../../packages/shared/src/plaza-fight";
import { canvas2d } from "../../app/canvas2d";
import { reducedMotion } from "../../reduced-motion";
import { FISH_TIER_COLOR } from "../fish-tier-color";
import { drawGauge } from "../fight/gauge";
import type { FightView } from "../plaza-fishing";

/** The fish shown: a Rare one, its bar the blue players asked about. */
const RARITY = "rare",
  SEED = 7;
/** The gauge in the picture, by the picture's height (240 is one to one);
 * fishing-guide.css sets the words beside it by the same shares. */
const TALL = 240,
  GAUGE = { x: 0.115, top: 0.3, bottom: 0.88 } as const;
/** How far inside the green the reeler turns back (a share of tension). */
const MARGIN = 0.07;
/** The fish is in: shown full, then faded out, then the next fades in (s). */
const FULL = 0.9,
  FADE = 0.35;
/** The still moment: this many steps in. */
const STILL_AT = 56;

/** Whether a steady hand holds now: up to the green's top, then lets go
 * until near its bottom. */
export function steadyHold(f: PlazaFight, holding: boolean): boolean {
  if (f.tension >= f.hi - MARGIN) return false;
  if (f.tension <= f.lo + MARGIN) return true;
  return holding;
}

const viewOf = (f: PlazaFight, holding: boolean): FightView => ({
  rarity: f.rarity,
  tension: f.tension,
  progress: f.progress,
  thrash: f.thrash,
  strain: f.strain,
  lo: f.lo,
  hi: f.hi,
  holding,
  result: f.result,
  t: (f.tick * PLAZA_FIGHT.tickMs) / 1000,
});

export interface GaugeDemo {
  start(): void;
  stop(): void;
}

export function createGaugeDemo(
  canvas: HTMLCanvasElement,
  /** The Hold button in the picture. */
  button: HTMLElement,
): GaugeDemo {
  const g = canvas2d(canvas, "the fishing guide's gauge");
  let frame = 0,
    last = 0,
    /** Time not stepped yet (ms). */
    owed = 0,
    /** Since this fish was in (s); the next one's age (s). */
    done = 0,
    age = 0,
    fight = plazaFightStart(SEED, RARITY),
    holding = false,
    size = { w: 0, h: 0 };

  const sized = new ResizeObserver(([entry]) => {
    const { width: w, height: h } = entry.contentRect,
      ratio = Math.min(3, devicePixelRatio || 1);
    size = { w, h };
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    draw();
  });

  function draw() {
    const { w, h } = size;
    if (!w || !h) return;
    const k = h / TALL,
      alpha =
        Math.min(1, age / FADE) * Math.min(1, (FULL + FADE - done) / FADE);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform((canvas.width / w) * k, 0, 0, (canvas.height / h) * k, 0, 0);
    g.globalAlpha = reducedMotion() ? 1 : Math.max(0, alpha);
    const v = viewOf(fight, holding);
    drawGauge(
      g,
      v,
      {
        gx: (w / k) * GAUGE.x,
        gy0: TALL * GAUGE.top,
        gy1: TALL * GAUGE.bottom,
      },
      v.t,
      FISH_TIER_COLOR[RARITY],
    );
    button.classList.toggle("held", holding);
  }
  function step() {
    holding = steadyHold(fight, holding);
    plazaFightStep(fight, holding);
  }
  function restart() {
    fight = plazaFightStart(SEED, RARITY);
    holding = false;
    done = age = owed = 0;
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const ms = last ? Math.min(100, now - last) : 0;
    last = now;
    age += ms / 1000;
    owed += ms;
    while (owed >= PLAZA_FIGHT.tickMs) {
      owed -= PLAZA_FIGHT.tickMs;
      if (fight.result === "going") step();
    }
    if (fight.result !== "going") {
      holding = false;
      done += ms / 1000;
      if (done >= FULL + FADE) restart();
    }
    draw();
  }
  return {
    start() {
      this.stop();
      restart();
      sized.observe(canvas);
      if (reducedMotion()) {
        for (let i = 0; i < STILL_AT; i++) step();
        holding = true;
        draw();
        return;
      }
      last = 0;
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      sized.disconnect();
    },
  };
}
