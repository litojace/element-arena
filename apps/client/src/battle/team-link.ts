import { TEAMUP, type Fighter } from "@arena/shared";
import { PresenceFades } from "../animation/presence-fade";
import { shownPair, type Viewer } from "./stealth";

/** How long the link takes to come, and to go (ms). */
const FADE = 150;
/**
 * It comes on this much nearer than it goes off (units), so partners at the
 * very edge of the range don't make it flutter. It never says "together"
 * further apart than the server does (`TEAMUP.range`).
 */
const SLACK = 14;

export interface TeamLink {
  pair: [Fighter, Fighter];
  /** How strongly it shows, 0 to 1. */
  lit: number;
}

/**
 * The 2v2 team-up link of each side: a soft line between two living partners
 * close enough to hit harder together. It fades in and out as they meet and
 * part. When one of them goes out of this screen's sight it is gone at once:
 * a line that lingered would point at where they are.
 */
export class TeamLinks {
  private fades = new PresenceFades(FADE, FADE);
  private together = new Set<number>();

  /** One frame of a side's link, or nothing to draw. */
  step(
    team: number,
    viewer: Viewer,
    side: readonly Fighter[],
    playing: boolean,
    now: number,
  ): TeamLink | undefined {
    const key = `${team}`,
      pair = shownPair(viewer, side);
    if (!pair) {
      this.together.delete(team);
      this.fades.forget(key);
      return;
    }
    const [a, b] = pair,
      reach = TEAMUP.range - (this.together.has(team) ? 0 : SLACK),
      near =
        playing &&
        a.hp > 0 &&
        b.hp > 0 &&
        Math.hypot(a.x - b.x, a.y - b.y) <= reach;
    if (near) this.together.add(team);
    else this.together.delete(team);
    const lit = this.fades.step(key, near, now);
    return lit > 0 ? { pair, lit } : undefined;
  }
}
