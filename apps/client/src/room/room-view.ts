import { openRoster, type RosterScreen } from "../screens/roster";
import { warmPhaser } from "../lobby/hub";
import {
  roomKicker,
  roomSeatsMarkup,
  roomWatchMarkup,
} from "../screens/room-view";
import { lowGraphics } from "../graphics-quality";
import { parse, patch } from "../ui/patch";
import {
  accountsUI,
  myId,
  savingRoomPick,
  selected,
  state,
} from "../app/app-state";
import { t } from "../i18n";
import { askConfirm } from "../ui/hub-panel";
import { identityPortrait } from "../portraits";
import { showSettings } from "../settings/settings";
import { showHowToPlay } from "../settings/help";
import { stopWatching } from "../party/party";
import { browseFighter, lockIn, renderPickRoom, roomReady } from "./pick-room";
import { mateData, myLocked, roomData, rosterData } from "./room-data";
import { kickFromRoom } from "./rooms-list";
import type { RoomDeps as Deps } from "../main";

/*
 * The room screen (docs/code-health-plan.md, step D2): its seats and
 * fighter picker, the ⋯ menu, its taps, reporting a photo. Moved out of
 * main.ts as it was; what it uses of main.ts is handed over once
 * (bindRoomView). The menu's two closing listeners stay in main.ts, where
 * they were registered.
 */

// main.ts's part, bound once by bindRoomView.
let $!: Deps["$"],
  audio!: Deps["audio"],
  leave!: Deps["leave"],
  request!: Deps["request"],
  toast!: Deps["toast"];
export function bindRoomView(deps: Deps) {
  ({ $, audio, leave, request, toast } = deps);
}

/**
 * The room screen (UI remodel step 5): the seats column beside the roster,
 * which is the room's fighter picker (Lock in, Ready, the corner leaves).
 */
let roomPicker: RosterScreen | undefined;
let openingRoomPicker = false;
let roomSeatsTemplate: HTMLElement | undefined;
let roomWatchTemplate: HTMLElement | undefined;
/** Close the room's fighter picker: the pick room takes the screen. */
export function closeRoomPicker() {
  roomPicker?.close();
  roomPicker = undefined;
}

/** Draw the room (or a watched room): seats patched in place, the picker
 * opened once and refreshed after. */
export function renderRoom(watch: boolean) {
  // A match follows: have the battle renderer ready (phaser-runtime.ts).
  warmPhaser(0);
  if (!watch) return renderPickRoom();
  const menu = $("menu");
  const d = roomData(watch);
  const seats = roomSeatsMarkup(d);
  let room = menu.querySelector<HTMLElement>(
    ":scope > .room-screen:not(.is-pick)",
  );
  if (!room || room.dataset.roomWatch !== String(watch)) {
    roomPicker?.close();
    roomPicker = undefined;
    menu.innerHTML = `<div class="room-screen ui" data-room-watch="${watch}" data-graphics="${lowGraphics() ? "low" : "high"}">${seats}${watch ? roomWatchMarkup(d) : ""}</div>`;
    room = menu.querySelector<HTMLElement>(":scope > .room-screen")!;
    room.addEventListener("click", onRoomClick);
    roomSeatsTemplate = parse(seats);
    roomWatchTemplate = watch ? parse(roomWatchMarkup(d)) : undefined;
  } else {
    const next = parse(seats);
    patch(room.querySelector(".room-seats")!, roomSeatsTemplate!, next);
    roomSeatsTemplate = next;
    const panel = room.querySelector<HTMLElement>(":scope > .room-watch");
    // Patched too: its buttons stay put under a finger.
    if (watch && panel) {
      const nextWatch = parse(roomWatchMarkup(d));
      if (roomWatchTemplate) patch(panel, roomWatchTemplate, nextWatch);
      else panel.replaceWith(nextWatch.cloneNode(true));
      roomWatchTemplate = nextWatch;
    }
  }
  if (watch) return;
  // Friends stands in the picker's place until it closes (only the sheet
  // opened in this room: one left over from the Lobby is closing).
  // A sheet that is closing (fading out) has given the place back.
  if (
    !roomPicker &&
    room.querySelector(
      ":scope > .ui-panel-host:not([data-ui-leaving]) .friends-sheet",
    )
  )
    return;
  if (roomPicker?.isOpen) roomPicker.refresh();
  // Opening the picker closes the screen it replaces (Friends, left open on
  // the Lobby), and Friends closing draws the room again: that nested draw
  // must not open a second picker before this one is stored.
  else if (!openingRoomPicker) {
    openingRoomPicker = true;
    try {
      roomPicker = openRoster(
        {
          data: () => {
            const me = state?.players.find((p) => p.id === myId);
            return {
              ...rosterData(),
              action: "lock" as const,
              room: {
                kicker: state
                  ? roomKicker(roomData(false))
                  : t("hub.room.fallback"),
                saving: !!savingRoomPick,
                ready: !!me?.ready,
                canReady: state?.phase === "lobby" && !savingRoomPick,
                locked: state?.raid ? undefined : myLocked(),
                mates: mateData(),
              },
            };
          },
          choose: (c) => void lockIn(c),
          skins: () => {},
          ready: (c) => void roomReady(c),
          browse: (c) => browseFighter(c),
          leave: () => void leave(),
          onClose: () => (roomPicker = undefined),
        },
        { focus: selected, room: { host: room } },
      );
    } finally {
      openingRoomPicker = false;
    }
  }
}
/** Report another player's picture, after asking (three reporters hide it). */
export async function reportPhoto(photo: string, name: string) {
  const sure = await askConfirm({
    kicker: t("hub.report.kicker"),
    title: t("hub.report.title", { name }),
    art: identityPortrait({ avatar: `photo:${photo}` }),
    lines: [[t("hub.report.what"), t("hub.report.whatNote")]],
    confirm: t("hub.report.confirm"),
    confirmIcon: "report",
  });
  if (!sure) return;
  try {
    await accountsUI.reportPhoto(photo);
    toast(t("hub.report.done"), "ok");
  } catch (error) {
    toast(
      error instanceof Error ? error.message : t("hub.toast.didntWork"),
      "error",
    );
  }
}

/** The room's ⋯ menu (Settings, Invite, Leave) is open. */
export let roomMenuOpen = false;
export function setRoomMenu(open: boolean) {
  if (roomMenuOpen === open) return;
  roomMenuOpen = open;
  refreshRoom();
  if (open)
    document
      .querySelector<HTMLElement>(".room-menu .room-menu-item")
      ?.focus({ preventScroll: true });
}

/** Clicks on the seats column: invite, teams, shuffle, the ⋯ menu. */
export function onRoomClick(event: MouseEvent) {
  const t = (event.target as Element).closest<HTMLElement>("button");
  if (!t || t.closest(".ui-panel-host") || (t as HTMLButtonElement).disabled)
    return;
  audio.unlock();
  const d = t.dataset;
  if (d.roomMore !== undefined) return setRoomMenu(!roomMenuOpen);
  if (d.roomMenu) {
    setRoomMenu(false);
    if (d.roomMenu === "settings") showSettings();
    else if (d.roomMenu === "help") showHowToPlay();
    else if (d.roomMenu === "invite") void accountsUI.showFriends();
    else if (d.roomMenu === "leave") void leave();
    else if (d.roomMenu === "stop-watching") void stopWatching();
    else if (d.roomMenu === "bots") void request("room-bots");
    else if (d.roomMenu.startsWith("kick:"))
      void kickFromRoom(d.roomMenu.slice(5));
    return;
  }
  if (d.roomReportPhoto)
    return void reportPhoto(d.roomReportPhoto, d.roomReportName ?? "");
  if (d.roomInvite !== undefined) void accountsUI.showFriends();
  else if (d.team !== undefined) void request("team", { team: Number(d.team) });
  else if (d.roomShuffle !== undefined) void request("shuffle");
  else if (t.id === "stop-watching") void stopWatching();
}
/** Redraw the room's seats and picker in place. */
export function refreshRoom() {
  if ($("menu").querySelector(":scope > .room-screen")) {
    const watch = !myId;
    renderRoom(watch);
  }
}
