import type Phaser from "phaser";
import type { Status, StatusKind } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { PresenceFades } from "../animation/presence-fade";
import type { Fx } from "../fx-engine";
import { drawQuestions } from "./confused";
import { chilled, drawIce, type Side } from "./frozen";
import type { Marked } from "./marked";
import { Rime } from "./rime";
import { drawRoots } from "./rooted";

/** The statuses drawn on the fighter who has them. */
const MARKS = ["root", "freeze", "confuse"] as const satisfies StatusKind[];
type Mark = (typeof MARKS)[number];

/** A fighter this frame, before it is drawn. */
export interface Suffering {
  id: string;
  statuses: readonly Status[];
  /** The match's time (s), and this frame's (ms). */
  time: number;
  now: number;
  /** Which way it was last drawn looking. */
  looks?: Facing;
  /** The colour of whoever cast a status, by their id. */
  colorOf: (by: string) => number | undefined;
}
/** What holds from when a status begins until its mark is gone. */
interface Kept {
  roots?: number;
  tall: Side;
}

/**
 * Rooted, frozen and confused as marks on the fighter: they ease in and out,
 * and look one way however they came about. Each
 * frame, for each fighter: `step`, then `frost` once its rig is posed, then
 * `draw`.
 */
export class StatusMarks {
  private fades = new PresenceFades(100, 150);
  private kept = new Map<string, Kept>();
  private rime: Rime;

  constructor(scene: Phaser.Scene) {
    this.rime = new Rime(scene);
  }

  /** Once a frame, before any fighter. */
  begin(now: number) {
    this.rime.begin();
    this.fades.prune(now - 3000);
  }

  /** How much of each mark this fighter has now, 0 to 1. */
  step(p: Suffering): Record<Mark, number> {
    const has = (kind: Mark) =>
        p.statuses.find((s) => s.kind === kind && s.until > p.time),
      ease = (kind: Mark) =>
        this.fades.step(`${p.id}:${kind}`, !!has(kind), p.now),
      lit = {
        root: ease("root"),
        freeze: ease("freeze"),
        confuse: ease("confuse"),
      };
    if (!MARKS.some((kind) => lit[kind] > 0 || has(kind))) {
      this.kept.delete(p.id);
      return lit;
    }
    const kept = this.kept.get(p.id) ?? { tall: 1 },
      by = has("root")?.by;
    if (by) kept.roots = p.colorOf(by);
    // Its ice stays where it grew, whichever way it looks later on.
    if (lit.freeze === 0) kept.tall = p.looks === "left" ? 1 : -1;
    this.kept.set(p.id, kept);
    return lit;
  }

  /** The tint a frozen fighter's art takes, over the one it has if any. */
  tint(freeze: number, own?: number) {
    return freeze > 0 ? { tint: chilled(freeze, own) } : {};
  }

  /** Rime on a rig posed this frame. */
  frost(root: Phaser.GameObjects.Container, freeze: number) {
    this.rime.cover(root, freeze);
  }

  draw(fx: Fx, id: string, at: Marked, lit: Record<Mark, number>) {
    const kept = this.kept.get(id);
    if (lit.freeze > 0) drawIce(fx, at, lit.freeze, kept?.tall ?? 1);
    if (lit.root > 0) drawRoots(fx, at, lit.root, kept?.roots);
    if (lit.confuse > 0) drawQuestions(fx, at, lit.confuse);
  }
}
