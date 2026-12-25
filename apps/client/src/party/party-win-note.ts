/**
 * The results' line about a win with friends (docs/party-wins.md): what it
 * paid, or plainly why it paid nothing. The server decides and sends the
 * answer with the room (`raid.partyWin`); without one (a solo run, a defeat,
 * an older server, a save still on its way) there is no line.
 */
import {
  PARTY_WIN,
  type PartyWinAward,
} from "../../../../packages/shared/src/party-wins";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { esc, price } from "../ui/components";

export function partyWinNote(award: PartyWinAward | undefined) {
  if (!award) return "";
  const { outcome, coins } = award;
  const paid = outcome === "paid";
  return `<p class="rc-save party-note${paid || outcome === "already" ? " is-saved" : ""}" role="status" data-party-win="${outcome}">${menuIcon("friends")}<span>${esc(t(`party.note.${outcome}`, { n: PARTY_WIN.coins }))}</span>${paid ? price(coins) : ""}</p>`;
}
