import type { RaidWarning } from "../../../../packages/shared/src/raid";

/**
 * The most time between two landings of one volley, in seconds: embers land
 * 0.18 apart, blocks 0.36 to 0.45, geysers and pounces 0.5, a twin slam 0.6. A blow
 * that comes later (a second wave, 2.3) has a wind-up of its own.
 */
const VOLLEY_GAP = 0.7;

type Piece = Pick<RaidWarning, "kind" | "at"> & { start: number };
const pieceOf = (w: RaidWarning): Piece => ({
  kind: w.kind,
  at: w.at,
  start: w.startedAt ?? w.at - 1.5,
});
/** Marked together, and landing right after it. */
const follows = (next: Piece, landed: Piece) =>
  next.kind === landed.kind &&
  Math.abs(next.start - landed.start) < 0.01 &&
  next.at - landed.at <= VOLLEY_GAP;

/**
 * How far one boss's body has wound up, 0 to 1, from its own warnings. Through
 * a volley it stays wound up until the last piece lands: each piece has its
 * own time to land, so the next one's share alone would drop the pose back at
 * every landing.
 */
export class BossWindup {
  private coming = new Map<number, Piece>();
  private landed: Piece[] = [];

  /** Nothing under way: a new run, a stagger, a defeat. */
  reset() {
    this.coming.clear();
    this.landed = [];
  }
  sample(warnings: readonly RaidWarning[], time: number) {
    for (const [id, piece] of this.coming)
      if (piece.at < time) {
        this.landed.push(piece);
        this.coming.delete(id);
      }
    this.landed = this.landed.filter((p) => time - p.at <= VOLLEY_GAP);
    const under = warnings.filter(
      (w) => w.at >= time && (w.startedAt ?? w.at - 1.5) <= time,
    );
    this.coming = new Map(under.map((w) => [w.id, pieceOf(w)]));
    let windup = 0;
    for (const piece of this.coming.values())
      windup = Math.max(
        windup,
        this.landed.some((p) => follows(piece, p))
          ? 1
          : Math.min(
              1,
              (time - piece.start) / Math.max(0.01, piece.at - piece.start),
            ),
      );
    return windup;
  }
}
