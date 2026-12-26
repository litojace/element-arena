import { facing, type Facing } from "../animation/controller";

/**
 * Which way a fighter is drawn in a fight: to its aim for every attack, and
 * where it walks when it only walks. Turning back between two shots of a burst
 * made a fighter who walks one way and shoots another snap round several times
 * a second, and a bot's small sidesteps did the same (25 Dec 2026). So it
 * watches its aim until the burst is over, and other turns wait until they are
 * meant. One that a hit pushes away turns only to attack. Drawing only: where
 * shots go and what they hit never read this.
 */

/**
 * After an attack a walking fighter faces its aim until its next basic could
 * come, so a held attack button is one burst at any champion's pace. `late`
 * is for a next shot a frame or a snapshot behind; the whole wait since the
 * attack's pose stays between `least` and `most` (ms).
 */
export const WATCHES_AIM = { late: 90, least: 350, most: 600 };
/** How far past a diagonal a new way has to be to turn to it (radians). */
export const CLEAR_TURN = (12 * Math.PI) / 180;
/** And for how long it has been so (ms). Your own fighter doesn't wait: it
 * answers your thumb. */
export const MEANT_AFTER = 100;

export interface FighterHeading {
  /** The way it aims. */
  aim: number;
  /** The way it walks, or undefined standing still. */
  walk?: number;
  /** An attack's or a wind-up's pose shows. */
  attacking: boolean;
  /** Until the server lets it attack again (ms), 0 when it may now. The server
   * counts in all that changes its pace: the mode, Kindle, a partner's gift. */
  nextAttackIn: number;
  /** Dashing: it goes head first. */
  dashing: boolean;
  /** A skill's own dash carries it. */
  charging: boolean;
  /** A hit's push slides it (ArenaScene.beingPushed). */
  pushed: boolean;
  /** You play it. */
  mine: boolean;
}

const VIEW_ANGLE: Record<Facing, number> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
};

/** How far `angle` is from the middle of `view` (radians, −π to π). */
function offMiddle(view: Facing, angle: number) {
  const off = angle - VIEW_ANGLE[view];
  return Math.atan2(Math.sin(off), Math.cos(off));
}

interface Drawn {
  angle: number;
  /** When its last attack's pose showed, and when its next basic could come. */
  attackedAt: number;
  nextAttackAt: number;
  charging: boolean;
  /** The view it is about to turn to, and since when. */
  next?: { view: Facing; since: number };
}

/** Its aim turns back to a foe while its charge still goes the other way. */
const againstCharge = (aim: number, walk?: number) =>
  walk !== undefined && Math.cos(aim - walk) < 0;

/** Until when it faces its aim, walking or not. */
function watchesUntil({ attackedAt, nextAttackAt }: Drawn) {
  const { late, least, most } = WATCHES_AIM,
    wait = nextAttackAt + late - attackedAt;
  return attackedAt + Math.min(most, Math.max(least, wait));
}

export class SteadyFacing {
  private readonly drawn = new Map<string, Drawn>();

  /** The angle to draw fighter `id` at, `now` on the clock its rig runs on. */
  angleOf(id: string, now: number, heading: FighterHeading) {
    const {
        aim,
        walk,
        attacking,
        nextAttackIn,
        dashing,
        charging,
        pushed,
        mine,
      } = heading,
      last = this.drawn.get(id),
      // Your own attack shows before the server's word on the next one comes.
      nextAttackAt =
        nextAttackIn > 0 ? now + nextAttackIn : (last?.nextAttackAt ?? 0);
    // An attack is drawn at its very aim, at once; a charge to its end as it
    // set off.
    if (attacking || !last) {
      const angle = !attacking
        ? (walk ?? aim)
        : charging && last?.charging && againstCharge(aim, walk)
          ? last.angle
          : aim;
      this.drawn.set(id, {
        angle,
        attackedAt: attacking ? now : -Infinity,
        nextAttackAt,
        charging,
      });
      return angle;
    }
    last.nextAttackAt = nextAttackAt;
    last.charging = false;
    if (pushed) {
      // It didn't choose to go there: it keeps the way it faced.
      last.next = undefined;
      return last.angle;
    }
    const goesItsWay =
      walk !== undefined && (dashing || now >= watchesUntil(last));
    if (goesItsWay && dashing) {
      last.angle = walk;
      last.next = undefined;
    } else last.angle = this.settled(last, goesItsWay ? walk : aim, now, mine);
    return last.angle;
  }

  /** `angle` if it is in the view drawn now or a turn that is meant; until
   * then, the edge of the view drawn now nearest to it. */
  private settled(last: Drawn, angle: number, now: number, mine: boolean) {
    const held = facing(last.angle),
      view = facing(angle);
    if (view === held) {
      last.next = undefined;
      return angle;
    }
    if (last.next?.view !== view) last.next = { view, since: now };
    const off = offMiddle(held, angle);
    if (
      Math.abs(off) > Math.PI / 4 + CLEAR_TURN &&
      (mine || now - last.next.since >= MEANT_AFTER)
    ) {
      last.next = undefined;
      return angle;
    }
    return VIEW_ANGLE[held] + Math.sign(off) * (Math.PI / 4 - 0.001);
  }

  /** Fighter `id` has left. */
  forget(id: string) {
    this.drawn.delete(id);
  }
}
