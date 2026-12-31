import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import {
  INK,
  boltTones,
  currentLine,
  drawCurrent,
} from "../../fx-bits/current";
import { landmark } from "../../fx-bits/landmarks";
import { liveContact, liveCurrent } from "../../fx-bits/live-current";
import { hash, type Follow, type G, type Shot } from "../../fx-kits";
import { under } from "../../skill-light/lamp";
import { litLine } from "../../skill-light/line";
import { hold } from "../../ultimate-fx/held";
import type { Pt } from "../../ultimate-fx/lightning";
import type { MoveFx } from "../move";
import { COPPER, RED, RUBBER, drawCable } from "./hardware";
import { looped } from "./looped";
import { wireReach } from "./wire-reach";

/**
 * Coilemur · Live Wire: a black rubber cable from its tail, its copper end
 * frayed and looped round the enemy it holds. It hangs slack while they stay
 * near, pulls taut and reddens as they run, and snaps at the yank.
 */
export interface LiveWire {
  /** Coilemur's id, and where it is drawn. */
  owner: string;
  x: number;
  y: number;
  /** Whoever it holds, and where they are drawn. */
  target: string;
  tx: number;
  ty: number;
  color: number;
  /** How near they are to the yank, 0..1. */
  strain: number;
}
const GOES = 0.28;
/** How high round the body it is looped. */
const WAIST = 4;

const ends = (fx: Fx, w: LiveWire) => {
  const to = fx.follow(w.target)() ?? { x: w.tx, y: w.ty };
  return { tx: to.x, ty: to.y };
};

/** The copper hairs of its cut end, fanned round `way`. */
function frayed(g: G, p: Pt, way: number, long: number, alpha: number) {
  for (const [w, color] of [
    [3.6, INK],
    [1.7, COPPER.body],
  ] as const)
    for (let i = -2; i <= 2; i++) {
      const a = way + i * 0.34,
        l = long * (1 - 0.12 * Math.abs(i));
      g.lineStyle(w, color, alpha).lineBetween(
        p.x,
        p.y,
        p.x + Math.cos(a) * l,
        p.y + Math.sin(a) * l,
      );
    }
}

export function holdLiveWire(scene: Phaser.Scene, wire: LiveWire) {
  hold(scene, `live-wire${wire.owner}`, wire, GOES, (fx, m) => {
    // Let go, it stays on both ends as they move.
    const w = { ...m.held, ...ends(fx, m.held) },
      k = Math.max(0, Math.min(1, w.strain)),
      from = landmark(fx.follow(w.owner), "coilemur", "tail") ?? {
        x: w.x,
        y: w.y - 16,
      },
      side = from.x < w.tx ? -1 : 1,
      waist = { x: w.tx + side * 23, y: w.ty + WAIST },
      // What it yanks it has got hold of, however soon.
      out = m.gone > 0 ? 1 : smoothstep(0, 0.1, m.age),
      to = {
        x: from.x + (waist.x - from.x) * out,
        y: from.y + (waist.y - from.y) * out,
      },
      long = Math.hypot(to.x - from.x, to.y - from.y),
      now = fx.reduced ? 0 : fx.time,
      sag = Math.min(40, long * 0.16) * (1 - k),
      shake = 2.6 * smoothstep(0.6, 1, k),
      alpha = 1 - smoothstep(0.3, 1, m.gone),
      at = (u: number): Pt => ({
        x: from.x + (to.x - from.x) * u,
        y:
          from.y +
          (to.y - from.y) * u +
          (sag + 60 * m.gone * m.gone) * 4 * u * (1 - u) +
          Math.sin(now / 28 + u * 9) * shake * Math.sin(u * Math.PI),
      }),
      stretch = (a: number, b: number) =>
        Array.from({ length: 15 }, (_, i) => at(a + ((b - a) * i) / 14)),
      hot = smoothstep(0.55, 1, k),
      skin = {
        body: mixColour(RUBBER.body, RED, 0.75 * hot),
        lit: mixColour(RUBBER.lit, 0xffc0b0, hot),
        shade: RUBBER.shade,
      },
      wide = 5.4 - 1.8 * k,
      // Let go, it parts in the middle and both ends draw back.
      cut = 0.5 * m.gone,
      // Behind Coilemur, clear of its face.
      behind = fx.stand(w.y - 2);
    fx.essential(() => {
      if (m.gone > 0) {
        drawCable(behind, stretch(0, 0.5 - cut), wide, skin, alpha);
        drawCable(behind, stretch(0.5 + cut, 1), wide, skin, alpha);
      } else drawCable(behind, stretch(0, 1), wide, skin, alpha);
      if (out >= 1) loop(fx, w, side, skin, alpha);
      else frayed(behind, to, Math.atan2(to.y - from.y, to.x - from.x), 10, 1);
      // The current runs along it, more of it the tighter it is.
      if (m.gone <= 0 && out >= 1)
        liveCurrent(
          behind,
          currentLine(from, to, { now, seed: 3, step: 22, stray: 8, sag }),
          3.6 + 2 * k,
          w.color,
          0.85 + 0.15 * k,
        );
    });
    litLine(
      scene,
      "lightning",
      w.color,
      under(w),
      under({ x: w.x + (w.tx - w.x) * out, y: w.y + (w.ty - w.y) * out }),
      smoothstep(0, 0.12, m.age) * (1 - smoothstep(0, 1, m.gone)),
    );
    if (m.gone > 0 || out < 1) return;
    const way = Math.atan2(to.y - from.y, to.x - from.x);
    for (const [end, p, into] of [
      ["tail", from, way],
      ["waist", to, way + Math.PI],
    ] as const)
      liveContact(
        fx,
        { key: `live-wire${w.owner}-${end}`, at: p, into, color: w.color },
        0.9,
      );
  });
}

/** Its end round the body: the near half of the loop, and the copper hairs. */
function loop(
  fx: Fx,
  w: LiveWire,
  side: number,
  skin: typeof RUBBER,
  alpha: number,
) {
  const y = w.ty + WAIST,
    line = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 8) * Math.PI * 0.92;
      return {
        x: w.tx + side * Math.cos(a) * 23,
        y: y + Math.sin(a) * 9 - i * 0.5,
      };
    }),
    end = line[line.length - 1];
  frayed(fx.solid, end, side < 0 ? -0.7 : Math.PI + 0.7, 10, alpha);
  drawCable(fx.solid, line, 4.4, skin, alpha);
}

function windup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
  now: number,
  at?: Follow,
) {
  const fx = fxFor(g.scene);
  fx.essential(() => wireReach(fx, a, x, y, angle, color, k));
  // The loose end rears up off the tail like a snake.
  const tip = landmark(at, "coilemur", "tail") ?? { x, y: y - 20 },
    show = smoothstep(0, 0.3, k),
    sway = fx.reduced ? 0 : Math.sin(now / 60) * 3 * k,
    line = Array.from({ length: 9 }, (_, i) => {
      const u = i / 8;
      return {
        x: tip.x - Math.cos(angle) * Math.sin(u * 2.6) * 16 + sway * u,
        y: tip.y - u * 30 * show,
      };
    });
  drawCable(fx.solid, line, 5, RUBBER, show);
  frayed(fx.solid, line[8], angle * 0.5 - Math.PI / 4, 9, show);
}

/** Thrown: the current jumps off the plug at the tail. */
function thrown(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = boltTones(color);
  shot(220, (k) => {
    const from = landmark(at, "coilemur", "tail") ?? { x, y: y - 16 };
    for (const turn of [-1.3, 0, 1.3]) {
      const way = angle + Math.PI + turn;
      drawCurrent(
        fx.stand((at?.()?.y ?? y) - 2),
        currentLine(
          { x: from.x + Math.cos(way) * 6, y: from.y + Math.sin(way) * 6 },
          { x: from.x + Math.cos(way) * 27, y: from.y + Math.sin(way) * 27 },
          { now: fx.reduced ? 0 : k * 220, seed: turn * 9, step: 8, stray: 4 },
        ),
        2,
        tones,
        fadeInOut(k, 0.1, 0.4),
      );
    }
  });
}

/** The yank: the wire snaps, its copper hairs fly and drop. */
function snaps(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    seed = Math.round(x + y * 5);
  shot(420, (k) => {
    const alpha = smoothstep(0, 0.06, k) * (1 - smoothstep(0.45, 1, k));
    for (let i = 0; i < (fx.lavish ? 9 : 5); i++) {
      const way = -Math.PI * hash(seed + i),
        far = 16 + (24 + 30 * hash(seed + i * 3)) * k,
        px = x + Math.cos(way) * far,
        py = y - 4 + Math.sin(way) * far + 74 * k * k,
        turn = way + (fx.reduced ? 0 : 5 * k * (hash(seed - i) - 0.5)),
        [dx, dy] = [Math.cos(turn) * 6, Math.sin(turn) * 6];
      for (const [w, color] of [
        [4.4, INK],
        [2.2, COPPER.body],
      ] as const)
        fx.solid
          .lineStyle(w, color, alpha)
          .lineBetween(px - dx, py - dy, px + dx, py + dy);
    }
  });
}

export const liveWire: MoveFx = {
  windup,
  cast: thrown,
  impact: snaps,
  hit: looped(300, 1),
};
