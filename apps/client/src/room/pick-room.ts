import {
  CHARACTERS,
  type CharacterId,
  type Snapshot,
} from "../../../../packages/shared/src/index";
import {
  lockAttempt,
  myId,
  nextLockAttempt,
  savingRoomPick,
  selected,
  setSavingRoomPick,
  setSelected,
  state,
} from "../app/app-state";
import { isRaider } from "../../../../packages/shared/src/raid";
import { identityOf } from "../app/identity";
import { identityPortrait, portraitAvatar } from "../portraits";
import { pickRoomMarkup } from "../screens/pick-room-view";
import { raidPick } from "../raid-pick";
import { lowGraphics } from "../graphics-quality";
import { parse, patch } from "../ui/patch";
import { rememberHomeFighter } from "../home-screen";
import { renderMenu } from "../lobby/menu";
import { t } from "../i18n";
import { closeRoomPicker, onRoomClick, refreshRoom } from "./room-view";
import {
  mateData,
  myLocked,
  pickPets,
  raidMates,
  roomData,
  rosterData,
} from "./room-data";
import { dropPickRig, syncPickRig } from "./pick-rig";
import type { RoomDeps as Deps } from "../main";

/*
 * The PvP pick room (docs/code-health-plan.md, step D2): the fighter on
 * show, browsing, drawing it, fitting its cards, its taps, Lock in and
 * Ready. Moved out of main.ts as it was; what it uses of main.ts is handed
 * over once (bindPickRoom).
 */

// main.ts's part, bound once by bindPickRoom.
let $!: Deps["$"],
  audio!: Deps["audio"],
  leave!: Deps["leave"],
  lobbySelection!: Deps["lobbySelection"],
  request!: Deps["request"],
  toast!: Deps["toast"];
export function bindPickRoom(deps: Deps) {
  ({ $, audio, leave, lobbySelection, request, toast } = deps);
}

/**
 * The PvP pick room (screens/pick-room-view.ts): the fighter on show in
 * its middle (yours until you tap another), the room it belongs to, its
 * markup as last drawn, and the pick clock's end (performance.now()).
 */
export let pickFocus: CharacterId | undefined;
/** The skill whose words are open in the pick room (a tap on a phone). */
let pickSkillOpen: import("../skills-window").SkillSlot | "combo" | undefined;
/** The seat whose pet note is open in the pick room (a tap on its pet). */
let pickPetOpen: string | undefined;
let pickRoomCode = "";
let pickTemplate: HTMLElement | undefined;
let pickClockEnd: number | undefined;
let pickClockSeen: Snapshot | undefined;
let pickClockTimer: ReturnType<typeof setInterval> | undefined;

/** Tell your teammate which fighter you're looking at (a short pause first:
 * paging through cards sends only where you stop). */
let browseTimer = 0;
let browseSent: string | undefined;
export function browseFighter(c: CharacterId) {
  window.clearTimeout(browseTimer);
  browseTimer = window.setTimeout(() => {
    const key = `${state?.code}:${c}`;
    if (!myId || state?.phase !== "lobby" || state.raid || browseSent === key)
      return;
    browseSent = key;
    void request("browse", c);
  }, 250);
}
/**
 * The PvP pick room (owner, 5 Dec 2026): both sides, the fighter on show,
 * every fighter under it and one Lock in (screens/pick-room-view.ts).
 * Patched in place, so a button under a finger stays put.
 */
export function renderPickRoom() {
  const s = state!;
  if (pickRoomCode !== s.code) {
    pickRoomCode = s.code;
    pickFocus = selected;
    pickPetOpen = undefined;
  }
  // The clock: the server says what is left with each snapshot; between
  // them it runs here, a redraw a second.
  if (s.pickLeft === undefined) pickClockEnd = undefined;
  else if (pickClockSeen !== s)
    pickClockEnd = performance.now() + s.pickLeft * 1000;
  pickClockSeen = s;
  if (pickClockEnd !== undefined && pickClockTimer === undefined)
    pickClockTimer = setInterval(() => {
      if (
        pickClockEnd === undefined ||
        !$("menu").querySelector(":scope > .room-screen.is-pick")
      ) {
        clearInterval(pickClockTimer);
        pickClockTimer = undefined;
        return;
      }
      refreshRoom();
    }, 1000);
  const me = s.players.find((p) => p.id === myId);
  const room0 = roomData(false);
  // A raid or the Spire: the same pick room, your whole party on one side
  // and the boss on the other (owner, 7 Dec 2026). Every raider's pick is
  // on show, as their seat's picture, ready when they are.
  const raiders = s.raid ? s.players.filter(isRaider) : [];
  if (s.raid)
    room0.seats = room0.seats.map((seat, i) => {
      const p = raiders.find((q) => q.id === seat.id);
      if (!p) return seat;
      const character = p.id === myId ? selected : p.character;
      const who = identityOf(p, character);
      return {
        ...seat,
        avatar: identityPortrait(who),
        pick: {
          locked: p.ready,
          character,
          art: portraitAvatar(who, `room-seat-${i}-pick`),
        },
      };
    });
  const markup = pickRoomMarkup({
    room: room0,
    raid: s.raid ? raidPick(s, raiders.length) : undefined,
    focus: myLocked() ? selected : (pickFocus ?? selected),
    looks: rosterData().looks,
    me: {
      ready: !!me?.ready,
      locked: myLocked(),
      saving: !!savingRoomPick,
    },
    mates: (s.raid ? raidMates() : mateData()) ?? {},
    keys: rosterData().keys,
    look: rosterData().look,
    low: lowGraphics(),
    skillOpen: pickSkillOpen,
    pets: pickPets(),
    petOpen: pickPetOpen,
    clock:
      pickClockEnd === undefined
        ? undefined
        : Math.max(0, (pickClockEnd - performance.now()) / 1000),
  });
  const menu = $("menu");
  let room = menu.querySelector<HTMLElement>(":scope > .room-screen.is-pick");
  if (!room) {
    closeRoomPicker();
    dropPickRig();
    menu.innerHTML = `<div class="room-screen is-pick ui" data-room-watch="false" data-graphics="${lowGraphics() ? "low" : "high"}">${markup}</div>`;
    room = menu.querySelector<HTMLElement>(":scope > .room-screen")!;
    room.addEventListener("click", onPickClick);
    room.addEventListener("click", onRoomClick);
    pickTemplate = parse(markup);
    // Where the fighters' rows scroll (a small phone), your fighter in sight.
    room
      .querySelector(".pr-tile.is-focus")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    syncPickRig(room);
    pickCardsFit = "";
    pickCardsResize?.disconnect();
    pickCardsResize = new ResizeObserver(() => {
      pickCardsFit = "";
      fitPickCards(room!);
    });
    pickCardsResize.observe(room);
    fitPickCards(room);
    return;
  }
  const next = parse(markup);
  // The live fighter's host is swapped whole when the fighter on show
  // changes (its insides are the rig's canvas), then the rig moves to it.
  patch(
    room.querySelector(".pick-room")!,
    pickTemplate!,
    next,
    ".shop-live-stage, .raid-cosmetic-preview, .fighter-rig-stage",
  );
  pickTemplate = next;
  syncPickRig(room);
  fitPickCards(room);
}
/**
 * A phone's player cards share their column's height and their picks take
 * what the words under them leave (pick-room.css). A card whose pet's
 * name or state wraps to a second line would get a smaller pick than its
 * neighbours: every pick of a column is held to the smallest (--pr-fig).
 * Measured only when the cards' words change or the room resizes, never
 * in a match (the pick room is gone by then).
 */
let pickCardsFit = "";
let pickCardsResize: ResizeObserver | undefined;
function fitPickCards(room: HTMLElement) {
  const sides = Array.from(room.querySelectorAll<HTMLElement>(".pr-side"));
  const key = sides
    .map((side) => side.querySelector(".pr-seats")?.textContent ?? "")
    .join("|");
  if (key === pickCardsFit) return;
  pickCardsFit = key;
  for (const side of sides) side.style.removeProperty("--pr-fig");
  const least = sides.map((side) =>
    Math.min(
      ...Array.from(
        side.querySelectorAll<HTMLElement>(".pr-seat-figure"),
        (f) => f.getBoundingClientRect().height,
      ),
    ),
  );
  sides.forEach((side, i) => {
    if (Number.isFinite(least[i]))
      side.style.setProperty("--pr-fig", `${Math.floor(least[i])}px`);
  });
}
/** The pick room's own buttons: look at a fighter, Lock in, Change, Leave. */
function onPickClick(event: MouseEvent) {
  const b = (event.target as Element).closest<HTMLButtonElement>("button");
  if (!b || b.disabled) return;
  const d = b.dataset;
  // A skill: on a phone its words drop down under its row (no room for
  // all five); a second tap, on the row or the words, puts them away.
  if (d.pickSkill !== undefined) {
    const slot = (
      d.pickSkill === "basic" || d.pickSkill === "combo"
        ? d.pickSkill
        : Number(d.pickSkill)
    ) as import("../skills-window").SkillSlot | "combo";
    pickSkillOpen = pickSkillOpen === slot ? undefined : slot;
    return refreshRoom();
  }
  // A pet on your side: its note (what it does in this match) opens
  // under the seats; a tap on it, or on the pet again, puts it away.
  if (d.pickPet !== undefined) {
    pickPetOpen = pickPetOpen === d.pickPet ? undefined : d.pickPet;
    return refreshRoom();
  }
  if (d.pickFocus) {
    audio.unlock();
    pickSkillOpen = undefined;
    pickFocus = d.pickFocus as CharacterId;
    browseFighter(pickFocus);
    return refreshRoom();
  }
  if (d.pickLock) return void roomReady(d.pickLock as CharacterId);
  // Roulette: Ready, with nothing to lock in.
  if (d.pickReady !== undefined) {
    audio.unlock();
    return void request("ready");
  }
  if (d.pickChange !== undefined) {
    audio.unlock();
    return void request("ready");
  }
  if (d.pickLeave !== undefined) return void leave();
}

/** Lock in a fighter for this room; the server's answer counts (a refusal
 * puts its pick back). */
export async function lockIn(choice: CharacterId) {
  const me = state?.players.find((p) => p.id === myId);
  if (!state || !me) return false;
  audio.unlock();
  const roomCode = state.code;
  // Already the server's pick: nothing to send. In a PvP room only once it
  // is locked: joining with the Lobby's fighter leaves `locked` unset, and
  // Lock in on that fighter used to do nothing (owner, 19 Nov 2026). A raid
  // room has no locking (unset): its pick is the pick.
  const already = state.raid ? me.locked !== false : me.locked === true;
  if (choice === selected && me.character === choice && already) {
    refreshRoom();
    return true;
  }
  const attempt = nextLockAttempt();
  setSavingRoomPick(`${roomCode}:${choice}`);
  setSelected(choice);
  rememberHomeFighter(choice);
  const revision = lobbySelection.choose(choice);
  renderMenu(true);
  // The pick room says Confirming… at once: renderMenu skips a redraw when
  // nothing in its key moved (the fighter was already the one on show), and
  // a slow phone then kept a live Lock in until the next snapshot.
  refreshRoom();
  const reply = await request("select", choice);
  const mine = state?.players.find((p) => p.id === myId);
  let ok = false;
  if (attempt === lockAttempt) {
    setSavingRoomPick("");
    if (
      reply.ok &&
      state &&
      state.code === roomCode &&
      state.phase === "lobby"
    ) {
      ok = true;
      // The pick room's own button says it (Locked in); the raid room's
      // picker needs the word.
      if (state.raid)
        toast(t("hub.room.lockedIn", { fighter: CHARACTERS[choice].name }));
    }
    refreshRoom();
  }
  // The server said no (e.g. the match is starting): show its pick again.
  if (
    !reply.ok &&
    revision !== undefined &&
    lobbySelection.reject(revision) &&
    mine
  ) {
    setSelected(mine.character);
    renderMenu();
  }
  return ok;
}
/** Ready (or Cancel ready) with the fighter shown: locking it in first. */
export async function roomReady(choice: CharacterId) {
  audio.unlock();
  const me = state?.players.find((p) => p.id === myId);
  if (!me) return;
  if (
    !me.ready &&
    (choice !== selected || (!state?.raid && !myLocked())) &&
    !(await lockIn(choice))
  )
    return;
  void request("ready");
}
