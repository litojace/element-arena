import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import {
  SPIRE_PAIR,
  SPIRE_RARE,
  type SpireRareState,
} from "../../../../packages/shared/src/spire-rares";
import { groundHeight } from "../../../../packages/shared/src/world-art";
import { PresenceFades } from "../animation/presence-fade";
import type { Fx } from "../fx-engine";
import { shotOn } from "../fx-kits";
import { counterHeight, counterY, type CounterAt } from "./passive-marks";

/**
 * What the Spire's golden blessings show in a fight (their rules:
 * apps/server/src/spire-rares.ts): the shield's plates, Hot Streak's flames,
 * Dash Dancer's heel marks and Domino's blast. The marks stand still and only
 * fade, so Low and Reduce motion show them as they are; the blast throws
 * fewer dominoes on Low, and lays them down with Reduce motion.
 */
type G = Phaser.GameObjects.Graphics;
const INK = 0x1c1430,
  GOLD = 0xffd65b,
  GOLD_DEEP = 0xc9861d,
  GOLD_LIT = 0xfff3c4;

/** Who wears the marks this frame. */
interface Wearer extends CounterAt {
  id: string;
  /** Its middle, off the ground while it jumps. */
  y: number;
  /** Which way it faces (radians). */
  angle: number;
  passive?: string;
  now: number;
}

/** The shield: this many plates round the fighter, together a full one. */
const PLATES = 8,
  FULL_WARD = Math.max(
    SPIRE_RARE.finish.share,
    SPIRE_RARE.overflow.share,
    SPIRE_PAIR.feast.share,
  ),
  WARD_RADIUS = 47;
/** Plates still up: at least one while any of the shield is left. */
export const wardPlates = (ward: number) =>
  Math.min(PLATES, Math.max(1, Math.ceil((ward / FULL_WARD) * PLATES)));

const FLAME = 9;
const flamePoints = (x: number, y: number, s: number) => [
  { x: x + 0.05 * s, y: y - s },
  { x: x + 0.5 * s, y: y - 0.25 * s },
  { x: x + 0.62 * s, y: y + 0.3 * s },
  { x: x + 0.32 * s, y: y + 0.72 * s },
  { x: x - 0.32 * s, y: y + 0.72 * s },
  { x: x - 0.62 * s, y: y + 0.3 * s },
  { x: x - 0.4 * s, y: y - 0.3 * s },
  { x: x - 0.18 * s, y: y - 0.12 * s },
];

export class SpireRareMarks {
  private fades = new PresenceFades(160, 220);
  /** What each mark last showed, so it can fade out as it was. */
  private last = new Map<string, SpireRareState>();

  draw(fx: Fx, at: Wearer, shown: SpireRareState | undefined) {
    if (!shown && !this.last.has(at.id)) return;
    const state = { ...this.last.get(at.id), ...shown };
    const lit = (mark: keyof SpireRareState) =>
      this.fades.step(`${at.id}:${mark}`, !!shown?.[mark], at.now);
    const ward = lit("ward"),
      streak = lit("streak"),
      dash = lit("dash");
    if (shown || ward || streak || dash) this.last.set(at.id, state);
    else this.last.delete(at.id);
    if (ward > 0) drawWard(fx.solid, at, wardPlates(state.ward ?? 0), ward);
    if (streak > 0) drawStreak(fx.floorSolid, at, state.streak ?? 0, streak);
    if (dash > 0) drawHeels(fx.floorSolid, at, dash);
  }
  prune(before: number) {
    this.fades.prune(before);
  }
}

/** Gold plates round the fighter, dark behind and lit along their top. */
function drawWard(g: G, at: Wearer, plates: number, alpha: number) {
  const step = (Math.PI * 2) / PLATES,
    gap = 0.09;
  for (let i = 0; i < plates; i++) {
    // From the top, one side then the other, so it wears down evenly.
    const turn = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * step - Math.PI / 2,
      from = turn - step / 2 + gap,
      to = turn + step / 2 - gap,
      arc = (width: number, color: number, a: number, r = WARD_RADIUS) =>
        g
          .lineStyle(width, color, a * alpha)
          .beginPath()
          .arc(at.x, at.y - 10, r, from, to)
          .strokePath();
    arc(8, INK, 0.75);
    arc(5, Math.sin(turn) > 0.4 ? GOLD_DEEP : GOLD, 0.95);
    if (Math.sin(turn) < 0.4) arc(1.6, GOLD_LIT, 0.9, WARD_RADIUS + 1);
  }
}

/** A flame for each hit in a row, under the feet. */
function drawStreak(g: G, at: Wearer, hits: number, alpha: number) {
  const y = counterY(at.feetY, FLAME, at.echo) + counterHeight(at.passive);
  for (let i = 0; i < SPIRE_RARE.streak.most; i++) {
    const x = at.x + (i - (SPIRE_RARE.streak.most - 1) / 2) * 15,
      flame = flamePoints(x, y, FLAME);
    g.fillStyle(i < hits ? 0xf2642d : INK, (i < hits ? 1 : 0.35) * alpha);
    g.fillPoints(flame, true);
    g.lineStyle(1.6, INK, (i < hits ? 0.9 : 0.5) * alpha);
    g.strokePoints(flame, true);
    if (i < hits)
      g.fillStyle(0xffd65b, alpha).fillPoints(
        flamePoints(x, y + 1.6, FLAME * 0.5),
        true,
      );
  }
}

/** Dash Dancer is ready: two gold chevrons at the heels, the way it faces. */
function drawHeels(g: G, at: Wearer, alpha: number) {
  const flat = groundHeight(1),
    cos = Math.cos(at.angle),
    sin = Math.sin(at.angle);
  // Out from the feet along the ground: `along` its way, `side` across it.
  const on = (along: number, side: number) => ({
    x: at.x + cos * along - sin * side,
    y: at.feetY + (sin * along + cos * side) * flat,
  });
  for (const back of [-46, -60]) {
    const chevron = [on(back - 9, -15), on(back, 0), on(back - 9, 15)];
    g.lineStyle(8, INK, 0.7 * alpha).strokePoints(chevron, false);
    g.lineStyle(4.5, GOLD, alpha).strokePoints(chevron, false);
  }
}

const BLAST_MS = 420,
  TILES_MS = 700;
/** Half a domino's width and height, and the dominoes a blast throws. */
const TILE = { w: 6.5, h: 12 },
  THROWN = 7,
  THROWN_LOW = 4;

/** One domino turned by `turn`: ivory, a bar across and a pip on each half. */
function drawTile(g: G, x: number, y: number, turn: number, alpha: number) {
  const cos = Math.cos(turn),
    sin = Math.sin(turn),
    on = (dx: number, dy: number) => ({
      x: x + dx * cos - dy * sin,
      y: y + dx * sin + dy * cos,
    }),
    { w, h } = TILE,
    face = [on(-w, -h), on(w, -h), on(w, h), on(-w, h)];
  g.fillStyle(0xf7efdc, alpha).fillPoints(face, true);
  // Its shaded side, away from the light above.
  g.fillStyle(0xcdb98f, alpha).fillPoints(
    [on(w - 3, -h), on(w, -h), on(w, h), on(w - 3, h)],
    true,
  );
  g.lineStyle(2.4, INK, alpha).strokePoints(face, true, true);
  const from = on(-w, 0),
    to = on(w, 0);
  g.lineStyle(1.8, INK, alpha).lineBetween(from.x, from.y, to.x, to.y);
  g.fillStyle(INK, alpha);
  for (const half of [-h / 2, h / 2]) {
    const pip = on(-0.5, half);
    g.fillCircle(pip.x, pip.y, 2);
  }
}

/** Domino: a foe goes off, and dominoes tumble out of it, all round. */
function dominoBlast(
  scene: Phaser.Scene,
  fx: Fx,
  at: { x: number; y: number },
) {
  const { radius } = SPIRE_RARE.domino,
    ground = at.y + 26,
    shot = shotOn(scene);
  shot(BLAST_MS, (k) => {
    // In over the first tenth, out over the rest: never a hard blink.
    const alpha = Math.min(1, k / 0.1) * (1 - k) ** 1.4,
      reach = fx.reduced ? radius : radius * (0.35 + 0.65 * (1 - (1 - k) ** 3)),
      ring = (width: number, color: number, a: number) =>
        fx.floorSolid
          .lineStyle(width, color, a * alpha)
          .strokeEllipse(at.x, ground, reach * 2, groundHeight(reach * 2));
    ring(12, INK, 0.5);
    ring(7, GOLD, 0.95);
    fx.glow(at.x, at.y, radius * 0.7, GOLD, 0.45 * alpha);
  });
  const tiles = fx.lavish ? THROWN : THROWN_LOW;
  shot(TILES_MS, (k) => {
    const alpha = Math.min(1, k / 0.1, (1 - k) / 0.35),
      // Reduce motion: they lie where they would land.
      gone = fx.reduced ? 1 : 1 - (1 - k) ** 2;
    for (let i = 0; i < tiles; i++) {
      const way = ((i + 0.3) / tiles) * Math.PI * 2,
        far = radius * (0.55 + 0.25 * (i % 2)) * gone,
        high = fx.reduced ? 0 : 60 * Math.sin(Math.PI * Math.min(1, k * 1.25));
      drawTile(
        fx.solid,
        at.x + Math.cos(way) * far,
        ground + groundHeight(Math.sin(way) * far) - high,
        way + (fx.reduced ? 0 : (1 - gone) * (i % 2 ? -7 : 7)),
        alpha,
      );
    }
  });
}

/** The shield breaks: its gold plates fall away. */
function wardBreak(fx: Fx, at: { x: number; y: number }) {
  fx.burst({
    x: at.x,
    y: at.y - 10,
    z: 20,
    count: fx.lavish ? 8 : 4,
    fixed: true,
    kind: "debris",
    color: [GOLD, GOLD_DEEP, GOLD_LIT],
    speed: [90, 190],
    up: [80, 180],
    life: [0.4, 0.7],
    size: [3.5, 5.5],
    grav: 640,
    drag: 1.4,
  });
}

/** A golden blessing's own moment among the server's events. */
export function spireRareEvent(
  scene: Phaser.Scene,
  fx: Fx,
  event: Snapshot["events"][number],
) {
  if (event.abilityId === "spire-domino") dominoBlast(scene, fx, event);
  else if (event.abilityId === "spire-ward") wardBreak(fx, event);
}
