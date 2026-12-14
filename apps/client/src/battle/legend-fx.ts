import type { Fx } from "../fx-engine";
import { legendTouchOf, type LegendTouch } from "../skins/legend-touch";

/**
 * PROTOTYPE (docs/skins/legendary-fx-proposal): a Legendary's cast and hits
 * in a fight, through the effects engine as its collection's themed tokens
 * (skins/legend-touch.ts, fx-tokens.ts). Sized for a phone: pieces about
 * 10 world pixels across, in a short arc out of the caster over about
 * 300 ms. Low throws 3 on a cast and none on a hit; Reduce motion none.
 */
interface Wearer {
  character: string;
  championLooks?: Partial<Record<string, { skin: string }>>;
}
const touchOf = (p: Wearer | undefined) =>
  p ? legendTouchOf(p.championLooks?.[p.character]?.skin) : undefined;
const colorsOf = (t: LegendTouch, skill: number | undefined) =>
  t.colors ?? [skill ?? 0xffffff, 0xffffff];

/** A skill's cast: an arc of pieces out of the caster toward its aim. */
export function legendCast(
  fx: Fx,
  caster: (Wearer & { x: number; y: number; angle: number }) | undefined,
  skill: number | undefined,
) {
  const touch = touchOf(caster);
  if (!caster || !touch || fx.reduced) return;
  fx.burst({
    x: caster.x + Math.cos(caster.angle) * 14,
    y: caster.y + Math.sin(caster.angle) * 6,
    z: 26,
    count: fx.lavish ? 7 : 3,
    fixed: true,
    kind: "token",
    token: touch.cast,
    color: colorsOf(touch, skill),
    angle: caster.angle,
    spread: 0.7,
    speed: [170, 270],
    up: [90, 170],
    life: [0.6, 0.8],
    size: [4.5, 6],
    grav: 380,
    drag: 2.6,
    bounce: 0.2,
  });
}

/** A hit: a few pieces where it lands (High and Medium only). */
export function legendHit(
  fx: Fx,
  owner: Wearer | undefined,
  x: number,
  y: number,
  skill: number | undefined,
) {
  const touch = touchOf(owner);
  if (!touch || !fx.lavish) return;
  fx.burst({
    x,
    y,
    z: 20,
    count: 5,
    fixed: true,
    kind: "token",
    token: touch.hit,
    color: colorsOf(touch, skill),
    speed: [90, 170],
    up: [120, 200],
    life: [0.5, 0.7],
    size: [4, 5.5],
    grav: 420,
    drag: 2,
    bounce: 0.25,
  });
}
