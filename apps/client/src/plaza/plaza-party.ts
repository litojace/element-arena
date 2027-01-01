/**
 * Your party at the Plaza (docs/plaza-party.md): the Lobby's own party bar
 * (party/party-bar.ts) in the HUD, with who of it is here, and in its place
 * an Invite button while you have no party. Its look is
 * themes/poster/party-bar.css, its place themes/poster/plaza-party.css.
 */
import type { Socket } from "socket.io-client";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import {
  partyBar,
  partyBarMarkup,
  partyBarShows,
  type PartyBar,
  type PartyBarAction,
  type PartyBarView,
} from "../party/party-bar";

export type PlazaPartyAction = PartyBarAction | "invite";

const MARKUP = () =>
  `${partyBarMarkup("plaza")}<button type="button" class="pz-round pz-party-invite" id="plaza-party-invite" data-lobby-action="invite" aria-label="${t("hub.seat.invite.aria")}">${menuIcon("add-friend")}<small>${t("hub.seat.invite")}</small></button>`;

export function plazaParty(o: {
  socket: Socket;
  onParty(action: PlazaPartyAction): void;
  toast(message: string): void;
}) {
  let bar: PartyBar | undefined,
    view: PartyBarView = { size: 0, listed: false, faces: [] };
  const invite = () => document.getElementById("plaza-party-invite");
  const draw = () => {
    bar?.update(view);
    invite()?.toggleAttribute("hidden", partyBarShows(view));
  };
  const onClick = (e: Event) => {
    const action = (e.target as Element).closest<HTMLElement>(
      "[data-lobby-action]",
    )?.dataset.lobbyAction;
    if (action) o.onParty(action as PlazaPartyAction);
  };
  // Esc folds the open ticket before it closes anything else.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !bar?.open) return;
    e.stopImmediatePropagation();
    bar.fold();
  };
  // The server took you to another copy of the Plaza, where your party is.
  const onMoved = () => o.toast(t("plaza.party.moved"));
  let host: Element | undefined;
  return {
    mount(hud: Element) {
      host = document.createElement("div");
      host.className = "pz-party";
      host.innerHTML = MARKUP();
      hud.append(host);
      bar = partyBar("plaza");
      host.addEventListener("click", onClick);
      addEventListener("keydown", onKey, true);
      o.socket.on("plaza-moved", onMoved);
      draw();
    },
    update(next: PartyBarView) {
      view = next;
      draw();
    },
    fold: () => bar?.fold(),
    close() {
      bar?.destroy();
      bar = undefined;
      removeEventListener("keydown", onKey, true);
      o.socket.off("plaza-moved", onMoved);
      host?.remove();
    },
  };
}
