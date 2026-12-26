import type { Fighter, Snapshot } from "@arena/shared";
import type { Fx } from "../fx-engine";
import { legendTouchOf, type LegendTouch } from "../skins/legend-touch";
import { dealerOf, hitSkillColor } from "./scene-draw";

/**
 * A Legendary's cast and hits
 * in a fight, through the effects engine as its collection's themed tokens
 * (skins/legend-touch.ts, fx-tokens.ts). Sized for a phone: pieces about
 * 10 world pixels across, in a short sideways arc out of the caster over
 * about 300 ms, under its nameplate. Low throws 3 on a cast and 2 on a hit.
 * With Reduce motion nothing flies: 3 pieces lie where they would land, and
 * fade in and out (CLAUDE.md, "Cosmetics show at every graphics level").
 */
interface Wearer {
  id?: string;
  character: string;
  championLooks?: Partial<Record<string, { skin: string }>>;
}
const touchOf = (p: Wearer | undefined) =>
  p ? legendTouchOf(p.championLooks?.[p.character]?.skin) : undefined;
const colorsOf = (t: LegendTouch, skill: number | undefined) =>
  t.colors ?? [skill ?? 0xffffff, 0xffffff];

/** The pieces that lie still with Reduce motion: how large, how long. */
const STILL = { size: 5.5, life: 0.7 };
/**
 * Where a cast's pieces come to rest: across from the caster on the side it
 * aims at, px out, down the screen, and turned. Hits: round the one hit.
 */
const CAST_REST = [
  { x: 40, y: -9, turn: -0.35 },
  { x: 54, y: 5, turn: 0.2 },
  { x: 68, y: -5, turn: 0.45 },
];
/** Seconds between a wearer's still hits; Reduce motion makes it 2.5×. */
const HIT_EVERY = STILL.life / 2.5;
const HIT_REST = [
  { x: -34, y: 2, turn: -0.35 },
  { x: 4, y: 15, turn: 0.2 },
  { x: 35, y: -2, turn: 0.45 },
];

/** A skill's cast: an arc of pieces out of the caster toward its aim. */
export function legendCast(
  fx: Fx,
  caster: (Wearer & { x: number; y: number; angle: number }) | undefined,
  skill: number | undefined,
) {
  const touch = touchOf(caster);
  if (!caster || !touch) return;
  // Mostly sideways, toward the aim's side: the court's depth (screen y)
  // is flattened, so a cast up the screen doesn't carry its pieces to the
  // nameplates. Out about 60 px and up about 40 over the hand at most:
  // within 1.5 fighter heights, under the caster's own nameplate.
  const side = Math.cos(caster.angle) < 0 ? -1 : 1;
  const angle = Math.atan2(Math.sin(caster.angle) * 0.3, side * 1);
  if (fx.reduced) {
    const lean = Math.sin(caster.angle) * 10;
    fx.lay({
      ...STILL,
      token: touch.cast,
      colors: colorsOf(touch, skill),
      at: CAST_REST.map((p) => ({
        x: caster.x + side * p.x,
        y: caster.y + lean + p.y,
        turn: p.turn,
      })),
    });
    return;
  }
  fx.burst({
    x: caster.x + side * 12,
    y: caster.y + Math.sin(caster.angle) * 4,
    z: 22,
    count: fx.lavish ? 7 : 3,
    fixed: true,
    kind: "token",
    token: touch.cast,
    color: colorsOf(touch, skill),
    angle,
    spread: 0.55,
    speed: [120, 190],
    up: [70, 120],
    life: [0.55, 0.75],
    size: [4.5, 6],
    grav: 380,
    drag: 3,
    bounce: 0.2,
  });
}

/** A hit: a few pieces where it lands. */
export function legendHit(
  fx: Fx,
  owner: Wearer | undefined,
  x: number,
  y: number,
  skill: number | undefined,
) {
  const touch = touchOf(owner);
  if (!touch) return;
  if (fx.reduced) {
    // One moment at a time: a skill that ticks never makes them flicker.
    fx.trail(`legend-hit:${owner?.id}`, HIT_EVERY, () =>
      fx.lay({
        ...STILL,
        token: touch.hit,
        colors: colorsOf(touch, skill),
        at: HIT_REST.map((p) => ({ x: x + p.x, y: y + p.y, turn: p.turn })),
      }),
    );
    return;
  }
  fx.burst({
    x,
    y,
    z: 20,
    count: fx.lavish ? 5 : 2,
    fixed: true,
    kind: "token",
    token: touch.hit,
    color: colorsOf(touch, skill),
    speed: [80, 150],
    up: [80, 140],
    life: [0.5, 0.7],
    size: [4, 5.5],
    grav: 420,
    drag: 2,
    bounce: 0.25,
  });
}

/** A hit as the server tells it: the pieces of whoever dealt it, if it struck. */
export function legendBlow(
  fx: Fx,
  hit: Snapshot["events"][number],
  fighters: readonly Fighter[] = [],
) {
  if (hit.miss) return;
  legendHit(
    fx,
    dealerOf(hit, fighters),
    hit.x,
    hit.y,
    hitSkillColor(hit, fighters),
  );
}
