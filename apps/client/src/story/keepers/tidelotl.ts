/**
 * Chapter 2's phase, "Nobody Leaves", on screen (docs/story/chapter-2.md on
 * claude/story-design, section 8; the server's apps/server/src/story/
 * keepers/nobody-leaves.ts; its numbers, packages/shared/src/story/
 * nobody-leaves.ts):
 *
 * - the boss bar's title reads "· PANICKING", and "· SAFE AND SOUND" once
 *   the king sits on the fifth island with you;
 * - once the phase's last line has been read, the callout says who to pop:
 *   a friend still sealed, then the king;
 * - after a lost go, the green answer arrow points there too.
 *
 * What it paints on the court: tidelotl-fx.ts.
 */
import type { Snapshot } from "@arena/shared";
import type { RaidState } from "../../../../../packages/shared/src/raid";
import { NOBODY_LEAVES } from "../../../../../packages/shared/src/story/nobody-leaves";
import { t } from "../../i18n";
import type { AnswerFrom, KeeperView } from "./keeper-view";

/** The lost goes after which the answer arrow shows. */
export const RESCUE_ARROW_AFTER = 1;

/** Over the king's feet to the top of its pips (tidelotl-fx.ts, KING_BUBBLE), with a little air. */
export const KING_HEADROOM = 128;
/** Kept over the foam line: its own foam, and a friend's name plate by it. */
const LINE_AIR = 20;

/** The king's bubble, while your own pips on it aren't all lit. */
function yourKing(raid: RaidState, myId: string) {
  const king = raid.story?.rescue?.king;
  const lit = king?.pips[myId] ?? 0;
  return king && lit < NOBODY_LEAVES.king.pipsEach ? king : undefined;
}

/** What to pop next: the nearest friend still sealed, or else the king. */
export function toPop(
  raid: RaidState,
  from: AnswerFrom,
): { x: number; y: number } | undefined {
  if (!raid.story?.rescue?.king) return undefined;
  const far = (at: { x: number; y: number }) =>
    Math.hypot(at.x - from.x, at.y - from.y);
  const [friend] = [...(raid.prisons ?? [])].sort((a, b) => far(a) - far(b));
  const at = friend ?? yourKing(raid, from.id ?? "");
  return at && { x: at.x, y: at.y };
}

function cue({ raid, players }: Snapshot, myId: string) {
  if (!raid?.story?.rescue) return undefined;
  const friend = raid.prisons?.[0];
  if (friend) {
    const name = players.find((p) => p.id === friend.playerId)?.name;
    return t("raid.cue.trapped", { name: name ?? t("raid.cue.ally") });
  }
  return yourKing(raid, myId) && t("story.keeper.kingsBubble");
}

/** While the sea is out: the king's pips and the foam line it must not cross, both in view. */
function headroom(raid: RaidState) {
  const { sea, king } = raid.story?.rescue ?? {};
  if (!sea?.out || raid.story?.rescue?.islandAt !== undefined) return undefined;
  const { y } = king ?? NOBODY_LEAVES.mosaic;
  return Math.max(KING_HEADROOM, y - NOBODY_LEAVES.reefY + LINE_AIR);
}

/** A sealed friend's name: gone this soon (s); back within this of its spot and this clear of the other's (px). */
const NAME = { goes: 0.2, near: 70, clear: 110, back: 50 };

/** How long the friends' names take to go once the island is up (s). */
const NAMES_FADE = 0.4;

/**
 * The friends' bubbles cross each other and pass under the boss bar as they
 * roll to their spots, so their names wait until they are nearly there. On
 * the island at the end they go: everyone stands close, and the one name
 * that must read there is yours (the friends' stay in the corner).
 */
export function friendsPlate({ raid, time }: Snapshot, id: string) {
  const rescue = raid?.story?.rescue;
  if (rescue?.islandAt !== undefined && id !== rescue.you)
    return Math.max(0, 1 - (time - rescue.islandAt) / NAMES_FADE);
  const prison =
    rescue && raid.prisons?.find(({ playerId }) => playerId === id);
  if (!prison) return undefined;
  const goes = 1 - (time - prison.startedAt) / NAME.goes;
  const away = Math.min(
    ...NOBODY_LEAVES.friends.spots.map((s) =>
      Math.hypot(s.x - prison.x, s.y - prison.y),
    ),
  );
  const apart = Math.min(
    ...raid.prisons!.map((other) =>
      other === prison ? Infinity : Math.abs(other.x - prison.x),
    ),
  );
  const back = Math.min(NAME.near - away, apart - NAME.clear) / NAME.back;
  return Math.round(100 * Math.max(0, Math.min(1, Math.max(goes, back)))) / 100;
}

export const TIDELOTL_VIEW: KeeperView = {
  holding: "story.keeper.panicking",
  settled: {
    title: "story.keeper.atPeace",
    when: (raid) => raid.story?.rescue?.islandAt !== undefined,
  },
  cue,
  headroom,
  plate: friendsPlate,
  answer: (raid, from) =>
    (raid.story?.tries ?? 0) < RESCUE_ARROW_AFTER
      ? undefined
      : toPop(raid, from),
};
