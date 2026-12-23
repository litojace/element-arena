import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, hash, type Follow, type Shot } from "../../fx-kits";
import { dust, rocks } from "../../fx-bits/earth";
import { RUN_LATE, followRun } from "../../fx-bits/run";
import { roughStone, stoneOf, type StoneTones } from "../../fx-bits/stone";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import type { MoveFx } from "../move";
import { stoneHit } from "../stone-hit";
import { clamp01 } from "../../skins/fx-timing";
import { SQ, leaf, type Pt } from "../../ultimate-fx/solids";

/**
 * Shell Ricochet: "Shoot along your aim in your shell, bouncing off up to 2
 * walls." The shell scrapes one rough groove in the floor, now wide, now
 * narrow, with a few deep scores and chips along it. Where it comes off a wall
 * it leaves a star of chipped stone and digs in harder. The rig draws the
 * shell itself.
 */
const FEET = WORLD_ART.fighterFeet;
/** The groove lies open this long, then closes up until LASTS (ms). */
const FRESH = 260;
const LASTS = 760;
/** Its bends are noted each so many px. */
const STRIDE = 17;
/** Turned this far at once: it came off a wall, not round a bend. */
const TURN = 0.5;
/** Half the groove's width, and how far off a wall it stays deeper. */
const HALF = 7.5;
const DIGS = 130;

interface Scraped extends Pt {
  ms: number;
  /** One more after each wall: a groove doesn't bend round a corner. */
  leg: number;
  /** How hard it digs in here, 0 to 1. */
  deep: number;
}

/** One stretch between walls: its groove, its scores and its chips. */
function groove(fx: Fx, leg: Scraped[], now: number, tones: StoneTones) {
  const n = leg.length;
  if (n < 2) return;
  const g = fx.floorSolid,
    ribs = leg.map((p, i) => {
      const a = leg[Math.max(0, i - 1)],
        b = leg[Math.min(n - 1, i + 1)],
        d = Math.hypot(b.x - a.x, b.y - a.y) || 1,
        // Every 3 or 4 points another width, and drawn out at both ends.
        rough = 0.62 + 0.38 * Math.sin(i * 1.9 + p.leg) + 0.3 * hash(i * 3),
        end = Math.min(1, (i + 0.2) / 2, (n - 0.4 - i) / 1.5);
      return {
        p,
        i,
        ux: (b.x - a.x) / d,
        uy: (b.y - a.y) / d,
        open: 1 - smoothstep(FRESH, LASTS, now - p.ms),
        half: HALF * rough * (1 + 0.9 * p.deep) * end,
      };
    }),
    side = (s: number, grow: number, drop: number) =>
      ribs.map(({ p, ux, uy, open, half }) => {
        const w = s * (half + grow) * open;
        return { x: p.x - uy * w, y: p.y + ux * w * SQ + drop };
      }),
    ribbon = (grow: number, drop: number) => [
      ...side(1, grow, drop),
      ...side(-1, grow, drop).reverse(),
    ],
    left = Math.max(...ribs.map((r) => r.open));
  if (left <= 0) return;
  g.fillStyle(tones.pale, 0.7).fillPoints(ribbon(1.2, 2.2), true);
  g.fillStyle(tones.shade, 0.75).fillPoints(ribbon(0.6, 0), true);
  g.fillStyle(tones.ink, 0.6).fillPoints(ribbon(-2.6, 0.4), true);
  for (const { p, i, ux, uy, open, half } of ribs) {
    if (open <= 0.02) continue;
    // A few deep scores beside it, all but level with it: a scrape, no barbs.
    if (hash(i * 7 + p.leg) < 0.22 + 0.5 * p.deep) {
      const s = hash(i * 11) < 0.5 ? 1 : -1,
        long = 13 + 9 * hash(i * 5) + 5 * p.deep,
        off = s * (half + 3.5 + 3 * hash(i * 13)),
        end = (along: number): Pt => ({
          x: p.x + ux * along - uy * off,
          y: p.y + (uy * along + ux * off) * SQ,
        });
      leaf(
        g,
        end(-long),
        end(long),
        1.5 + 0.7 * p.deep,
        tones.ink,
        0.6 * open,
        0,
      );
    }
    // Chips it broke out, lying to one side.
    if (hash(i * 17 + p.leg) < (fx.lavish ? 0.42 : 0.2)) {
      const s = hash(i * 19) < 0.5 ? 1 : -1,
        off = s * (half + 9 + 8 * hash(i * 23));
      roughStone(
        g,
        p.x - uy * off,
        p.y + ux * off * SQ,
        2 + 2.4 * hash(i * 29),
        i,
        tones,
        { sides: 5, seed: i, alpha: open },
      );
    }
  }
}

/** Where it hit a wall: a star chipped out of the stone, shards coming off. */
function chipped(fx: Fx, at: Pt, off: number, tones: StoneTones, shot: Shot) {
  rocks(fx, at.x, at.y + FEET, 7, [90, 260], [120, 280], {
    angle: off,
    spread: 1,
    size: [2, 4.5],
  });
  dust(fx, at.x, at.y + FEET, 3, [30, 90], { angle: off, spread: 1 });
  shot(420, (k) => {
    const open = ease(clamp01(k / 0.12)),
      fade = 1 - smoothstep(0.45, 1, k),
      star = (size: number) =>
        Array.from({ length: 16 }, (_, i) => {
          const d = (i % 2 ? 8 : 19 + hash(i) * 9) * size * open,
            a = (i * TAU) / 16 + hash(i * 3) * 0.2;
          return { x: at.x + Math.cos(a) * d, y: at.y - 4 + Math.sin(a) * d };
        });
    const g = fx.stand(inFrontOf(at.y));
    g.fillStyle(tones.ink, 0.9 * fade).fillPoints(star(1), true);
    g.fillStyle(tones.pale, fade).fillPoints(star(0.66), true);
    if (fx.reduced) return;
    for (let i = 0; i < 4; i++) {
      const a = off + (i - 1.5) * 0.6,
        t = clamp01(k / 0.7),
        d = (30 + hash(i * 5) * 34) * ease(t),
        r = 4 + hash(i * 7) * 4;
      roughStone(
        g,
        at.x + Math.cos(a) * d,
        at.y +
          Math.sin(a) * d * SQ +
          (FEET + 4) * t * t -
          Math.sin(t * Math.PI) * 18,
        r,
        i + t * 8,
        tones,
        { sides: 5, seed: 40 + i, alpha: fade },
      );
    }
  });
}

function roll(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = stoneOf(color),
    // Copied: the game moves the point it hands out.
    first: Pt = { ...(at?.() ?? { x: x0, y: y0 }) },
    run = followRun(a, first, angle, at),
    total = (a.range / Math.max(1, a.speed) + RUN_LATE) * 1000 + LASTS,
    foot = (p: Pt): Pt => ({ x: p.x, y: p.y + FEET - 5 }),
    path: Scraped[] = [{ ...foot(first), ms: 0, leg: 0, deep: 0.3 }];
  let last = first,
    heading = angle,
    wall = -1000,
    leg = 0,
    // How far it has gone since it last dug in.
    sinceWall = DIGS * 0.7;
  // The kick off: the floor gives behind it.
  dust(fx, first.x, first.y + FEET, 7, [80, 200], {
    angle: angle + Math.PI,
    spread: 1.1,
    size: [10, 16],
  });
  rocks(fx, first.x, first.y + FEET, 6, [80, 220], [80, 220], {
    angle: angle + Math.PI,
    spread: 0.9,
    size: [2, 4],
  });
  fx.shake(100, 0.004);
  shot(total, (k) => {
    const ms = k * total,
      { end: now, after } = run(ms / 1000);
    if (after === 0) {
      const dx = now.x - last.x,
        dy = now.y - last.y;
      if (Math.hypot(dx, dy) >= STRIDE) {
        const dir = Math.atan2(dy, dx),
          turned = Math.atan2(Math.sin(dir - heading), Math.cos(dir - heading));
        if (Math.abs(turned) > TURN && ms - wall > 120) {
          wall = ms;
          leg++;
          sinceWall = 0;
          path.push({ ...foot(last), ms, leg, deep: 1 });
          // Its rim met the wall, half a shell ahead of where it turned.
          chipped(
            fx,
            {
              x: last.x + Math.cos(heading) * 26,
              y: last.y + Math.sin(heading) * 26,
            },
            dir,
            tones,
            shot,
          );
        }
        heading = dir;
        // As many as it went past, however long the frame.
        const n = Math.floor(Math.hypot(dx, dy) / STRIDE),
          was = last;
        for (let i = 1; i <= n; i++) {
          last = {
            x: was.x + Math.cos(dir) * STRIDE * i,
            y: was.y + Math.sin(dir) * STRIDE * i,
          };
          sinceWall += STRIDE;
          path.push({
            ...foot(last),
            ms,
            leg,
            deep: 1 - smoothstep(0, DIGS, sinceWall),
          });
        }
      }
      fx.trail(`shell-grit${Math.round(first.x)}`, 0.045, () =>
        rocks(fx, now.x, now.y + FEET, 1, [40, 130], [110, 240], {
          angle: heading + Math.PI,
          spread: 0.5,
          size: [1.6, 3.4],
        }),
      );
      fx.trail(`shell-dust${Math.round(first.x)}`, 0.08, () =>
        dust(fx, now.x, now.y + FEET, 1, [20, 60], {
          angle: heading + Math.PI,
          spread: 0.8,
          size: [8, 12],
        }),
      );
    }
    for (let i = 0; i <= leg; i++)
      groove(
        fx,
        path.filter((p) => p.leg === i),
        ms,
        tones,
      );
  });
}

export const shellRicochet: MoveFx = { cast: roll, hit: stoneHit };
