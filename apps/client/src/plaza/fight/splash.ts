/**
 * The water where the fish is: its wake and bubbles while it swims under;
 * the crown it throws up, the foam, rings and spray when it breaks out.
 */
import type { FightView } from "../plaza-fishing";
import type { FishSpot } from "./fish-pose";
import type { Scene } from "./scene";
import { drawRings, drawWake } from "../water/moves";
import { bothTones, depthAt, flatAt } from "../water/fight-water";
import { waterLook } from "../water/look";

type G = CanvasRenderingContext2D;
interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
}
interface Ring {
  x: number;
  y: number;
  age: number;
  s: number;
}
const FOAM = "#f4fcff",
  EDGE = "#2f86a8";
const RING_SECONDS = 1.2;

/** The splash's half width and how far its front bows toward you (fish px). */
const HALF = 60,
  BOW = 15,
  LEVEL = 9;

/**
 * Keep what is drawn next to one side of the water's surface in front of a
 * leaping fish: `above` it, or under it.
 */
export function clipAtWater(g: G, f: FishSpot, sc: Scene, above: boolean) {
  const { s } = f,
    far = above ? -sc.h : sc.h * 2;
  g.beginPath();
  g.moveTo(-sc.w, f.y + LEVEL * s);
  for (let i = 0; i <= 16; i++) {
    const u = i / 8 - 1;
    g.lineTo(
      f.x + u * HALF * s,
      f.y + (LEVEL + Math.sqrt(1 - u * u) * BOW) * s,
    );
  }
  g.lineTo(sc.w * 2, f.y + LEVEL * s);
  g.lineTo(sc.w * 2, far);
  g.lineTo(-sc.w, far);
  g.closePath();
  g.clip();
}

export function createSplash() {
  const spray: Drop[] = [],
    rings: Ring[] = [],
    bubbles: Drop[] = [];
  let was = false,
    bubbleIn = 0;

  /** Step each and draw it, letting go of those whose life is over. */
  function each(list: Drop[], dt: number, draw: (d: Drop) => void) {
    for (let i = list.length - 1; i >= 0; i--) {
      const d = list[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if ((d.life -= dt) <= 0) list.splice(i, 1);
      else draw(d);
    }
  }
  /**
   * Half the crown, one sheet of water with rounded peaks that lean out:
   * the far half stands behind the fish, the near half laps at its belly.
   */
  function crown(
    g: G,
    f: FishSpot,
    clock: number,
    calm: boolean,
    near: boolean,
  ) {
    const { s } = f,
      a0 = g.globalAlpha * f.foam,
      n = near ? 7 : 6,
      depth = near ? BOW : -7,
      /** Round the crown at u (-1 left .. 1 right), `rise` above the water. */
      at = (u: number, rise: number) => ({
        x: f.x + (u * HALF + u * rise * 0.55) * s,
        y: f.y + (LEVEL + Math.sqrt(Math.max(0, 1 - u * u)) * depth - rise) * s,
      }),
      // Valley, peak, valley ... from the left end to the right.
      rim: { x: number; y: number }[] = [],
      peaks: { x: number; y: number }[] = [];
    for (let i = 0; i <= n * 2; i++) {
      const u = i / n - 1,
        jig = Math.sin(clock * (calm ? 4 : 13) + i * 2.4),
        edge = 1 - Math.abs(u) ** 3,
        high =
          i % 2
            ? (near ? 11 + Math.abs(u) * 8 : 34 - Math.abs(u) * 6) *
              (1 + jig * 0.16)
            : (near ? 3 : 11) * edge;
      const p = at(u, high * f.foam);
      rim.push(p);
      if (i % 2) peaks.push(p);
    }
    g.save();
    g.globalAlpha = a0;
    g.beginPath();
    g.moveTo(rim[0].x, rim[0].y);
    for (let i = 1; i < rim.length - 1; i++) {
      const p = rim[i],
        q = rim[i + 1],
        end = i === rim.length - 2;
      g.quadraticCurveTo(
        p.x,
        p.y - (i % 2 ? 5 * s : 0),
        end ? q.x : (p.x + q.x) / 2,
        end ? q.y : (p.y + q.y) / 2,
      );
    }
    for (let i = 12; i >= 0; i--) {
      const p = at(i / 6 - 1, near ? -3 : 0);
      g.lineTo(p.x, p.y);
    }
    g.closePath();
    const c = g.createLinearGradient(
      0,
      f.y - (near ? 4 : 32) * s,
      0,
      f.y + 24 * s,
    );
    c.addColorStop(0, "rgba(250,254,255,.96)");
    c.addColorStop(0.55, "rgba(178,228,243,.82)");
    // Water deep enough at its foot to hide where the fish goes under.
    c.addColorStop(1, near ? "rgba(96,178,212,.9)" : "rgba(120,200,228,.5)");
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = EDGE;
    g.lineJoin = "round";
    g.lineWidth = 1 * s;
    g.stroke();
    // Drops leaving the far peaks (none before the fish), and foam where the
    // sheet meets the water.
    if (!near)
      peaks.forEach((p, i) => {
        const lift = 6 + 3 * Math.sin(clock * (calm ? 3 : 9) + i * 1.9);
        drop(
          g,
          p.x + (p.x - f.x) * 0.06,
          p.y - lift * s,
          (1.5 + (i % 3) * 0.6) * s,
        );
      });
    // Foam: uneven clots, a cool shade under each, their tops in the light.
    for (const [col, dy, size] of [
      ["#a9dcec", 1.3, 1.06],
      [FOAM, 0, 1],
    ] as const) {
      g.fillStyle = col;
      g.globalAlpha = a0 * (near ? 0.92 : 0.6);
      g.beginPath();
      for (let i = 0; i <= 26; i++) {
        const u = i / 13 - 1 + Math.sin(i * 5.3) * 0.03,
          p = at(u * 1.03, (near ? -4 : -2) + Math.sin(i * 3.7) * 1.8),
          r =
            (1.3 +
              Math.sin(i * 2.9) ** 2 * 2.9 +
              Math.sin(clock * 5 + i) * 0.3) *
            s *
            size;
        g.moveTo(p.x + r * 1.45, p.y + dy * s);
        g.ellipse(p.x, p.y + dy * s, r * 1.45, r * 0.85, 0, 0, 7);
      }
      g.fill();
    }
    g.restore();
  }
  /** A round drop with a thin edge and a glint. */
  function drop(g: G, x: number, y: number, r: number) {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fillStyle = "#d6f3fc";
    g.fill();
    g.strokeStyle = EDGE;
    g.lineWidth = r * 0.3;
    g.stroke();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(x + r * 0.3, y - r * 0.3, r * 0.35, 0, 7);
    g.fill();
  }
  function burst(f: FishSpot) {
    for (let i = 0; i < 24; i++) {
      const a = Math.PI * (0.08 + Math.random() * 0.84);
      spray.push({
        x: f.x + (Math.random() - 0.5) * 70 * f.s,
        y: f.y + 6 * f.s,
        vx: -Math.cos(a) * (50 + Math.random() * 140) * f.s,
        vy: -Math.sin(a) * (110 + Math.random() * 190) * f.s,
        life: 0.55 + Math.random() * 0.4,
        size: (1.4 + Math.random() * 2.4) * f.s,
      });
    }
  }

  return {
    /** On the water, under its shape: the wake and bubbles. */
    wake(g: G, f: FishSpot, sc: Scene, clock: number, dt: number) {
      const { s } = f,
        a0 = g.globalAlpha;
      if (f.foam < 1 && !sc.low && waterLook() !== "now") {
        g.globalAlpha = a0 * (1 - f.foam);
        bothTones(g, sc.night, (tone) =>
          drawWake(
            g,
            tone,
            f.x + f.dir * 40 * s,
            f.y,
            f.dir > 0 ? 0 : Math.PI,
            170 * s,
            flatAt(depthAt(f.y, sc.h)) * 2.4,
            0.75,
          ),
        );
        g.globalAlpha = a0;
      }
      if (f.foam < 1 && !sc.low) {
        if (waterLook() === "now") {
          g.strokeStyle = "#f2fcff";
          g.lineCap = "round";
          for (const [i, side] of [-1, 1].entries()) {
            g.globalAlpha = a0 * 0.42 * (1 - f.foam);
            g.lineWidth = 1.6 * s;
            g.beginPath();
            g.moveTo(f.x + f.dir * 6 * s, f.y + side * 13 * s);
            g.quadraticCurveTo(
              f.x - f.dir * 40 * s,
              f.y + side * 15 * s,
              f.x - f.dir * (88 + i * 8) * s,
              f.y + side * (25 + Math.sin(clock * 3 + i) * 2) * s,
            );
            g.stroke();
          }
          g.globalAlpha = a0;
        }
        if ((bubbleIn -= dt) <= 0) {
          bubbleIn = 0.25 + Math.random() * 0.4;
          bubbles.push({
            x: f.x + f.dir * 30 * s,
            y: f.y,
            vx: (Math.random() - 0.5) * 8,
            vy: -14,
            life: 1.2,
            size: (1.5 + Math.random() * 2) * s,
          });
        }
      }
      each(bubbles, dt, (b) => {
        g.globalAlpha = a0 * Math.min(1, b.life, (1.2 - b.life) * 6) * 0.7;
        g.strokeStyle = "#eafcff";
        g.lineWidth = 1;
        g.beginPath();
        g.arc(b.x, b.y, b.size, 0, 7);
        g.stroke();
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(b.x + b.size * 0.35, b.y - b.size * 0.35, b.size * 0.22, 0, 7);
        g.fill();
      });
      g.globalAlpha = a0;
    },
    /** Behind the leaping fish: the crown's far side, spray and rings. */
    behind(
      g: G,
      v: FightView,
      f: FishSpot,
      sc: Scene,
      clock: number,
      dt: number,
    ) {
      const { s } = f,
        a0 = g.globalAlpha;
      if (f.foam > 0) {
        g.fillStyle = `rgba(6,52,78,${0.34 * f.foam})`;
        g.beginPath();
        g.ellipse(f.x, f.y + 13 * s, 66 * s, 12 * s, 0, 0, 7);
        g.fill();
        crown(g, f, clock, sc.calm, false);
      }
      // Its spray flies up behind it, so no drop crosses the fish.
      each(spray, dt, (p) => {
        p.vy += 560 * dt;
        g.globalAlpha = a0 * Math.min(1, p.life * 2.4);
        drop(g, p.x, p.y, p.size);
      });
      g.globalAlpha = a0;
      if (v.thrash && !was) {
        rings.push({ x: f.x, y: f.y + 12 * s, age: 0, s });
        if (!sc.low) burst(f);
      }
      was = v.thrash;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.age += dt;
        if (r.age > RING_SECONDS) {
          rings.splice(i, 1);
          continue;
        }
        const a = r.age / RING_SECONDS;
        if (waterLook() !== "now") {
          for (const lag of [0, 0.24])
            bothTones(g, sc.night, (tone) =>
              drawRings(
                g,
                tone,
                r.x,
                r.y,
                50 * r.s,
                165 * r.s,
                flatAt(depthAt(r.y, sc.h)),
                (a - lag) / (1 - lag),
                1.1,
              ),
            );
          continue;
        }
        for (const lag of [0, 0.22]) {
          const u = a - lag;
          if (u <= 0) continue;
          g.globalAlpha = a0 * 0.75 * (1 - a) * Math.min(1, u * 8);
          g.strokeStyle = FOAM;
          g.lineWidth = (2.6 * (1 - a) + 0.5) * r.s;
          g.beginPath();
          g.ellipse(
            r.x,
            r.y,
            (48 + u * 90) * r.s,
            (11 + u * 22) * r.s,
            0,
            0,
            7,
          );
          g.stroke();
        }
      }
      g.globalAlpha = a0;
    },
    /** In front of it: the crown's near lip, low round its belly. */
    before(g: G, f: FishSpot, sc: Scene, clock: number) {
      if (f.foam > 0) crown(g, f, clock, sc.calm, true);
    },
    /** A new fight: nothing left of the last one's. */
    reset() {
      spray.length = rings.length = bubbles.length = 0;
      was = false;
      bubbleIn = 0;
    },
  };
}
