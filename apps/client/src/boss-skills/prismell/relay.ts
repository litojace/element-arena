// The Light Relay, Prismell's signature, and the raiders' own doing: the light
// takes a color from every mirror it passes; it fills the shell; the shield
// breaks into its panes, and a rainbow stands over the open heart.
import {
  PRISM_COLORS,
  prismRelayHold,
} from "../../../../../packages/shared/src/raid-prismatail";
import type { Fx } from "../../fx-engine";
import { play } from "../kit/calm";
import { clamp, easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { flight, REST, type Throw, thrownRound } from "../kit/thrown";
import { bow } from "../kit/round";
import { drawSplinters, flare, FOOT, lit, shellOf, star } from "./glass";
import { deep, GLASS, SPECTRUM } from "./palette";

/** The relay's beams run this far over the floor (raid-prismatail-atrium.ts). */
const LIFT = 20;
/** The rainbow: how long it stands (s), how far out and how wide a color is. */
const STANDS = 2.6,
  RAINBOW = { radius: 186, band: 10 };
/** How long the panes are seen (s). */
const PANES = 1.1;

interface Broken {
  age: number;
  panes: Throw[];
  glass: Throw[];
}
/** When the heart was last laid open: it is only told as a time it ends. */
export class Opening {
  private until = 0;
  private raid = -1;
  private last = -1;
  private broken?: Broken;

  follow(stage: Stage, clock: number) {
    const { state, boss } = stage,
      { seed, exposedUntil } = state.raid!,
      step =
        state.phase === "paused" || this.last < 0
          ? 0
          : clamp(clock - this.last, 0, 0.1);
    this.last = clock;
    if (seed !== this.raid) {
      this.raid = seed;
      this.until = exposedUntil;
      this.broken = undefined;
    }
    if (this.broken) this.broken.age += step;
    if (exposedUntil > this.until && exposedUntil > state.time) {
      const at = [shellOf(stage).shell.x, boss.y + FOOT] as const,
        few = stage.low;
      this.broken = {
        age: 0,
        panes: thrownRound(...at, 40, 6, [150, 260], [260, 420], 71),
        glass: thrownRound(...at, 44, few ? 7 : 14, [90, 300], [180, 430], 131),
      };
    }
    this.until = exposedUntil;
    if (this.broken && this.broken.age > STANDS) this.broken = undefined;
    return this.broken;
  }
}
const all = new WeakMap<Fx, Opening>();
export function openingOf(fx: Fx) {
  let mine = all.get(fx);
  if (!mine) all.set(fx, (mine = new Opening()));
  return mine;
}

/** Threads of color wound round each stretch of the light, one more a mirror. */
function threads(stage: Stage) {
  const { lightLinks = [], mirrors = [] } = stage.state.raid!,
    { floorSolid } = stage.fx,
    carried: number[][] = [];
  for (const link of lightLinks) {
    const colors = (carried[link.beam] ??= []),
      mirror = mirrors.findIndex(
        (m) => Math.hypot(m.x - link.x, m.y - link.y) < 1,
      );
    if (mirror >= 0) colors.push(PRISM_COLORS[mirror]);
    const long = Math.hypot(link.tx - link.x, link.ty - link.y);
    if (!colors.length || long < 4) continue;
    const bends = Math.max(2, Math.round(long / (stage.low ? 30 : 16))),
      nx = -(link.ty - link.y) / long,
      ny = (link.tx - link.x) / long;
    for (const [i, color] of colors.entries()) {
      floorSolid.lineStyle(4, deep(color, 0.22), 0.95).beginPath();
      for (let k = 0; k <= bends; k++) {
        const u = k / bends,
          side =
            8 *
            Math.sin(
              (u * long) / 26 - stage.sway * 7 + (i / colors.length) * TAU,
            ) *
            smooth(u * 5) *
            smooth((1 - u) * 5),
          x = link.x + (link.tx - link.x) * u + nx * side,
          y = link.y + (link.ty - link.y) * u + ny * side - LIFT;
        if (k) floorSolid.lineTo(x, y);
        else floorSolid.moveTo(x, y);
      }
      floorSolid.strokePath();
    }
  }
}
/** The shell as it fills: a facet lights with every beat of the hold. */
function filling(stage: Stage) {
  const { lightHold = 0, exposedUntil, phase, partySize } = stage.state.raid!;
  if (lightHold <= 0 || exposedUntil > stage.time) return;
  const u = clamp(lightHold / prismRelayHold(phase, partySize)),
    { shell, heart } = shellOf(stage),
    { solid } = stage.fx,
    count = 12;
  for (let i = 0; i < count; i++) {
    const on = smooth((u - (0.85 * i) / count) / 0.1),
      a = i * 2.39996,
      far = 0.32 + 0.6 * Math.sqrt((i + 0.5) / count);
    star(
      solid,
      shell.x + Math.cos(a) * 56 * far,
      shell.y + Math.sin(a) * 52 * far,
      (10 + 6 * hash(i)) * on,
      { color: lit(SPECTRUM[i % 6], 0.3), alpha: on, turn: a + u },
    );
  }
  flare(
    solid,
    heart.x,
    heart.y,
    10 + 40 * u * u,
    GLASS.sun[1],
    smooth(u * 2),
    u,
  );
}
/** An arc in pieces, end to end, that melt away toward both of its ends. */
export function fadingEnds(from: number, to: number) {
  const steps = 5,
    fade = Math.min(0.3, (to - from) / 2) / steps,
    pieces = [{ from: from + fade * steps, to: to - fade * steps, alpha: 1 }];
  for (let k = 0; k < steps; k++) {
    const alpha = (k + 0.5) / steps;
    pieces.push(
      { from: from + fade * k, to: from + fade * (k + 1), alpha },
      { from: to - fade * (k + 1), to: to - fade * k, alpha },
    );
  }
  return pieces.filter((p) => p.to - p.from > 1e-3);
}
/** A rainbow from the floor on one side of it to the floor on the other. */
function rainbow(stage: Stage, age: number) {
  const { x, y } = stage.boss,
    grown = easeOut((age - 0.1) / 0.6),
    // It goes as it came: from its first foot on.
    gone = smooth((age - 1.7) / (STANDS - 1.7));
  if (grown < 0.01 || gone > 0.99) return;
  const from = Math.PI * (1 + gone),
    to = Math.PI * (1 + grown),
    { radius, band } = RAINBOW,
    // Its feet stand behind the shell, with whoever is there before it.
    ground = y - 6;
  if (to - from < 0.02) return;
  stage.stand(ground, (g) => {
    for (const piece of fadingEnds(from, to))
      for (const [i, color] of SPECTRUM.entries()) {
        g.lineStyle(band + 0.8, deep(color, 0.1), 0.9 * piece.alpha);
        bow(g, x, y + FOOT, radius - i * band, piece.from, piece.to);
      }
  });
  for (const end of [from, to]) {
    const r = radius - band * 2.5,
      px = x + Math.cos(end) * r,
      py = y + FOOT + Math.sin(end) * r;
    star(stage.fx.solid, px, py, 20 + 4 * Math.sin(age * 11), {
      color: GLASS.white,
      alpha: (end === to ? smooth(age * 6) : smooth(gone * 8)) * (1 - gone),
      turn: age * 1.5,
    });
  }
}
/** Rays of every color over the floor: the light that was held in the shell. */
function rays(stage: Stage, age: number) {
  const show = smooth(age / 0.06) * (1 - smooth((age - 0.18) / 0.5));
  if (show < 0.01) return;
  const { x, y } = stage.boss,
    { floorSolid } = stage.fx,
    count = stage.low ? 12 : 18,
    reach = 90 + 230 * easeOut(age / 0.35);
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.6 * hash(i + 3)) / count) * TAU + age * 0.25,
      wide = 0.05 + 0.06 * hash(i + 9),
      far = reach * (0.66 + 0.34 * hash(i + 5)),
      near = 70;
    floorSolid.fillStyle(lit(SPECTRUM[i % 6], 0.15), 0.8 * show).fillPoints(
      [
        // (Each comes to a point: light, not a paper strip.)
        ...(
          [
            [0, near],
            [-wide, far * 0.72],
            [0, far],
            [wide, far * 0.72],
          ] as const
        ).map(([turn, r]) => ({
          x: x + Math.cos(a + turn) * r,
          y: y + FOOT + Math.sin(a + turn) * r,
        })),
      ],
      true,
    );
  }
}
export function drawRelay(stage: Stage, clock: number) {
  threads(stage);
  filling(stage);
  const broken = openingOf(stage.fx).follow(stage, clock);
  if (!broken) return;
  play(stage, broken, STANDS, 0.8, drawOpened);
}
function drawOpened(stage: Stage, { age, panes, glass }: Broken) {
  const { heart } = shellOf(stage),
    left = 1 - smooth((age - PANES + 0.35) / 0.35);
  rays(stage, age);
  rainbow(stage, age);
  const flash = 1 - smooth(age / 0.45);
  // The whole floor round it is lit as the heart opens.
  stage.glow(
    stage.boss.x,
    stage.boss.y + FOOT,
    stage.low ? 170 : 300,
    GLASS.sun[1],
    0.55 * smooth(age / 0.06) * (1 - smooth((age - 0.12) / 0.6)),
    true,
  );
  flare(
    stage.fx.solid,
    heart.x,
    heart.y,
    120 * flash,
    GLASS.sun[1],
    flash,
    age,
  );
  if (left < 0.01) return;
  for (const [i, t] of panes.entries()) {
    const at = flight(t, stage.calm ? REST : age);
    stage.put(
      `pane-${(i + Math.floor(age * 9)) % 3}`,
      at.x,
      at.y,
      at.up + 46 * Math.max(0, 1 - age * 2) + 10,
      {
        scale: 0.86,
        turn: at.turn * 0.5,
        tint: lit(SPECTRUM[i % 6], 0.35),
        alpha: left,
        clear: true,
      },
    );
  }
  drawSplinters(stage, glass, age, { colors: SPECTRUM, up: 46, left });
}
