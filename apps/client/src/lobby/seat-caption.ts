import { rankBadge } from "../art/rank-badge";
import { hostCrown } from "../host-crown";
import { t } from "../i18n";
import { titleTag } from "../title-tag";
import { esc } from "../ui/components";

/** What stands under a fighter of the party. */
export interface SeatCaption {
  name: string;
  leader?: boolean;
  /** Their connection dropped; the party keeps their place a while. */
  away?: boolean;
  /** Their answer to a ready check: ready, not, or waiting (null). */
  ready?: boolean | null;
  /** Their PvP rank ("Flare III"); none while they are placing. */
  rank?: string;
  title?: string | null;
  titleColor?: string | null;
}
/**
 * Two lines under each fighter on the Lobby's stage (owner, 2 Jan 2027): the
 * leader's crown, the rank's badge and the name; then the title they wear,
 * whole, between its two icons. Only the name shortens, with "…". The whole
 * row's titles share one size (title-fit.ts).
 */
export const seatCaption = (m: SeatCaption) =>
  `<span class="seat-name">${m.leader ? hostCrown({ cls: "lobby-crown" }) : ""}${rankBadge(m.rank)}<span class="seat-name-words">${esc(m.name)}</span>${m.away ? `<small class="lobby-away">· ${t("hub.seat.reconnecting")}</small>` : ""}${readyMark(m.ready)}</span>${m.title ? titleTag(m.title, m.titleColor, { wrap: true }) : ""}`;

/** A ready check's answer beside a seat's name: ✓, ✗ or … (waiting). */
function readyMark(ready: boolean | null | undefined) {
  if (ready === undefined) return "";
  const [mark, word, cls] =
    ready === true
      ? ["✓", t("hub.ready.yes"), "is-ready"]
      : ready === false
        ? ["✗", t("hub.ready.no"), "is-not-ready"]
        : ["…", t("hub.ready.waiting"), "is-waiting"];
  return `<b class="lobby-ready ${cls}" role="img" aria-label="${word}">${mark}</b>`;
}
