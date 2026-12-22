/**
 * What chapter 2's phase, "Nobody Leaves", paints over the court (docs/
 * story/chapter-2.md on claude/story-design, section 8): the king's own
 * bubble with its nine pips, three for each raider, yours in the middle. Drawn every frame through the
 * effects engine (fx-engine.ts), from the snapshot and the scene's clock
 * alone, but for the burst of the bubble that went. The sand, the reef line
 * and the fifth island are the court's (tidelotl-sand.ts), the friends' bubbles the
 * raid's (raid-tidewyrm-art.ts).
 *
 * Everything fades in and out (CLAUDE.md, "Effects fade in and out");
 * Reduce motion: no wobble, no shake.
 */
import type { Snapshot } from "@arena/shared";
import { isRaider } from "../../../../../packages/shared/src/raid";
import {
  NOBODY_LEAVES,
  type NobodyLeavesState,
} from "../../../../../packages/shared/src/story/nobody-leaves";
import type { Fx } from "../../fx-engine";
import { soapBubble } from "../../world-art/tide-bubbles";
import { burstKing, drawKingBurst, type KingBurst } from "./tidelotl-burst";

const { king: KING } = NOBODY_LEAVES;
type King = NonNullable<NobodyLeavesState["king"]>;

export const KING_BUBBLE = {
  /** Its middle above the king's feet (px), as a prison's is. */
  lift: 26,
  /** How long it takes to blow up round it, and its first pips to show (s). */
  grows: 0.35,
  /** The pips' arc over it: how far out, how big, and between two (px). */
  pips: { out: 18, r: 6.6, apart: 19, groups: 9 },
};
const INK = 0x0c1b32;
/** An unlit pip's hollow. */
const HOLLOW = 0x4a5f80;
const GOLD = 0xffd65b;
const CREAM = 0xfff3d6;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

interface Memo {
  /** The king's bubble last frame, to burst it where it was. */
  king?: { x: number; y: number };
  burst?: KingBurst;
}
const memos = new WeakMap<Fx, Memo>();

export function drawRescue(
  fx: Fx,
  state: Snapshot,
  _clock: number,
  _low: boolean,
  reduced: boolean,
) {
  let memo = memos.get(fx);
  if (!memo) memos.set(fx, (memo = {}));
  const rescue = state.raid?.story?.rescue;
  const t = state.time;
  const king = rescue?.king;
  if (memo.king && !king && rescue)
    memo.burst = burstKing(
      fx,
      { ...memo.king, r: KING.radius, at: t },
      reduced,
    );
  if (king) {
    const at = { x: king.x, y: king.y - KING_BUBBLE.lift };
    const grown = smooth((t - king.since) / KING_BUBBLE.grows);
    const wob = reduced ? 0 : Math.sin(t * 4) * 0.025;
    if (grown > 0)
      soapBubble(
        fx.solid,
        at.x,
        at.y,
        KING.radius * (reduced ? 1 : 0.4 + 0.6 * grown),
        wob,
        true,
      );
    drawPips(fx, state, king, at, grown, rescue!.you);
    memo.king = at;
  } else memo.king = undefined;
  if (memo.burst && !drawKingBurst(fx, memo.burst, t)) memo.burst = undefined;
}

/** Whose pips stand where, left to right: yours in the middle. */
export function pipOrder(ids: readonly string[], you: string) {
  const others = ids.filter((id) => id !== you);
  if (others.length === ids.length) return [...ids];
  others.splice(Math.ceil(others.length / 2), 0, you);
  return others;
}

/** The nine pips over the bubble: three of each raider's, yours edged in cream. */
function drawPips(
  fx: Fx,
  state: Snapshot,
  king: King,
  at: { x: number; y: number },
  shown: number,
  you: string,
) {
  const { out, r, apart, groups } = KING_BUBBLE.pips;
  const raiders = state.players.filter(isRaider).map((p) => p.id);
  const order = pipOrder(raiders, you);
  const g = fx.solid;
  const reach = KING.radius + out;
  const total =
    order.length * (KING.pipsEach - 1) * apart +
    (order.length - 1) * (apart + groups);
  let along = -total / 2;
  for (const id of order) {
    const lit = king.pips[id] ?? 0;
    for (let i = 0; i < KING.pipsEach; i++) {
      const a = -Math.PI / 2 + along / reach;
      const x = at.x + Math.cos(a) * reach,
        y = at.y + Math.sin(a) * reach;
      g.fillStyle(id === you ? CREAM : INK, shown).fillCircle(x, y, r + 1.8);
      g.fillStyle(INK, shown).fillCircle(x, y, r);
      g.fillStyle(i < lit ? GOLD : HOLLOW, shown).fillCircle(x, y, r - 1.8);
      along += i < KING.pipsEach - 1 ? apart : apart + groups;
    }
  }
}
