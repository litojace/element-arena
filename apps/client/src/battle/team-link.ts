import type Phaser from "phaser";
import { TEAMUP, type Fighter } from "@arena/shared";
import { PresenceFades } from "../animation/presence-fade";
import { shownPair, type Viewer } from "./stealth";

/** How long the link takes to come, and to go (ms). */
const FADE = 150;
/**
 * Once they read as in range, or out of it, they do for this long (ms), so
 * partners at its very edge don't make the line flutter. The range itself is
 * the server's (`TEAMUP.range`): there they start to hit harder.
 */
const KEEPS = 250;

export interface TeamLink {
  pair: [Fighter, Fighter];
  /** How strongly it shows, 0 to 1. */
  lit: number;
}

/** The link on the floor between the two, in their side's color. */
export function drawTeamLink(
  g: Phaser.GameObjects.Graphics,
  { pair: [a, b], lit }: TeamLink,
  color: number,
) {
  g.lineStyle(4, color, 0.35 * lit);
  g.lineBetween(a.x, a.y + 12, b.x, b.y + 12);
}

/**
 * The 2v2 team-up link of each side: a soft line between two living partners
 * close enough to hit harder together. It fades in and out as they meet and
 * part. When one of them goes out of this screen's sight it is gone at once:
 * a line that lingered would point at where they are.
 */
export class TeamLinks {
  private fades = new PresenceFades(FADE, FADE);
  /** Whether each side's partners read as in range, and since when. */
  private inRange = new Map<number, { is: boolean; since: number }>();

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
      this.inRange.delete(team);
      this.fades.forget(key);
      return;
    }
    const [a, b] = pair,
      close = this.close(team, Math.hypot(a.x - b.x, a.y - b.y), now),
      lit = this.fades.step(key, playing && a.hp > 0 && b.hp > 0 && close, now);
    return lit > 0 ? { pair, lit } : undefined;
  }

  /** Whether they read as in range of each other: as they are, but for `KEEPS`. */
  private close(team: number, apart: number, now: number): boolean {
    const is = apart <= TEAMUP.range,
      was = this.inRange.get(team);
    if (was && (was.is === is || now - was.since < KEEPS)) return was.is;
    // How they stand when first seen is no change to wait after.
    this.inRange.set(team, { is, since: was ? now : -Infinity });
    return is;
  }
}
