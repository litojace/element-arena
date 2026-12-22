import type { CharacterId, Fighter, Input, Snapshot } from "@arena/shared";
import type { AccountUI } from "../accounts";
import type { RaidCarry } from "../predict-fighter";
import type { RaidBossId } from "../../../../packages/shared/src/raid";
import type { TourHandle } from "../hub-tour";
import type { QuickSearchHandle } from "../quick-match";
import type { RaidTab } from "../screens/raid-hall-view";
import type { SpireTab } from "../screens/spire-view";

/*
 * The client's shared core (docs/code-health-plan.md, step C1): the room
 * you're in, your seat, your fighter, your inputs, and the menu flags that
 * several of main.ts's jobs write. Every other module reads these as live
 * imports; only the setters below write them, so each write can be found
 * by name. `scene` joins them when C3 moves ArenaScene out of main.ts.
 *
 * Nothing here runs at load: main.ts sets `selected` where it always did
 * (lastHomeFighter() reads the device's last choice).
 */

/** The room's latest snapshot, undefined outside a room. */
export let state: Snapshot | undefined;
type StateListener = (next: Snapshot | undefined) => void;
const stateListeners = new Set<StateListener>();
export const setState = (next: Snapshot | undefined) => {
  state = next;
  for (const listener of stateListeners) listener(next);
};
/**
 * Calls `listener` after every write of `state` (each snapshot, and leaving
 * a room), e.g. native-app/match-network.ts. Returns its removal.
 */
export const onStateChange = (listener: StateListener) => {
  stateListeners.add(listener);
  return () => stateListeners.delete(listener);
};

/** Your seat's id in the room ("" outside one). */
export let myId = "";
export const setMyId = (id: string) => {
  myId = id;
};

/** The fighter you have chosen. */
export let selected: CharacterId;
export const setSelected = (fighter: CharacterId) => {
  selected = fighter;
};

/** Your inputs' sequence number; the server acks the last it applied. */
export let seq = 0;
export const setSeq = (next: number) => {
  seq = next;
};
/** The next input's number. */
export const nextSeq = () => ++seq;

/** Your fighter as this device predicts it. */
export let local: Fighter | undefined;
export const setLocal = (next: Fighter | undefined) => {
  local = next;
};

/** Inputs sent and not yet acknowledged. */
export let pending: Input[] = [];
export const setPending = (next: Input[]) => {
  pending = next;
};

/** Render key for menu, lobby and battle state changes. */
export let screen = "";
export const setScreen = (key: string) => {
  screen = key;
};

export let settingsOpen = false;
export const setSettingsOpen = (open: boolean) => {
  settingsOpen = open;
};

export let menuOpen = false;
export const setMenuOpen = (open: boolean) => {
  menuOpen = open;
};

/** The socket is connected. */
export let connected = false;
export const setConnected = (on: boolean) => {
  connected = on;
};

/** Ticks the server held for your late inputs (Fighter.held). */
export let owedSteps = 0;
export const setOwedSteps = (n: number) => {
  owedSteps = n;
};

/** The last room event played (its id): each event plays once. */
export let eventId = 0;
export const setEventId = (id: number) => {
  eventId = id;
};

/** EX skills: armed until this time (ms), 0 when not armed. */
export let exArmedUntil = 0;
export const setExArmedUntil = (until: number) => {
  exArmedUntil = until;
};

/** What Tidelotl does to your fighter between snapshots (predict-fighter.ts). */
export let raidCarryNow: RaidCarry | undefined;
export const setRaidCarryNow = (carry: RaidCarry | undefined) => {
  raidCarryNow = carry;
};

/** The room pick being saved ("code:fighter"), "" when none. */
export let savingRoomPick = "";
export const setSavingRoomPick = (key: string) => {
  savingRoomPick = key;
};

/** Counts lock attempts, so an answer to an older one is ignored. */
export let lockAttempt = 0;
/** The next lock attempt's number. */
export const nextLockAttempt = () => ++lockAttempt;

/** Room code being watched (no seat), or "". */
export let watching = "";
/** Sets the room watched, and gives it back (for `setMyId(setWatching(""))`). */
export const setWatching = (code: string) => (watching = code);

/**
 * This account plays on another device now: the game stays paused, across
 * reloads too, until the player takes it back (main.ts reads the stored
 * value at start). Only an explicit button press may reclaim the game.
 */
export let replacedAccount: string | null = null;
/** Sets it, and gives it back (typed as given: a string stays a string). */
export const setReplacedAccount = <T extends string | null>(account: T): T => {
  replacedAccount = account;
  return account;
};

/** Whether this connection's input session is set up (a room's inputs). */
export let inputSessionReady = false;
export const setInputSessionReady = (ready: boolean) => {
  inputSessionReady = ready;
};

/** Quick Match stopped when the game went to the background. */
export let quickSearchStopped = false;
export const setQuickSearchStopped = (stopped: boolean) => {
  quickSearchStopped = stopped;
};

/** Settings → Reduce motion, as last read (reduced-motion.ts); main.ts sets it at start and on change. */
export let reducedMotion = false;
export const noteReducedMotion = (on: boolean) => (reducedMotion = on);

/** The last round trip to the server (ms), for the match's report. */
export let lastPing: number | undefined;
export const setLastPing = (ms: number | undefined) => (lastPing = ms);

/** Your friends' account ids (to skip "Add friend" on the result card). */
export let friendIds = new Set<string>();
export const setFriendIds = (ids: Set<string>) => (friendIds = ids);

/**
 * The match your records now count (the result's mastery tile shows the
 * count with that match in it); main.ts's masteryWaits is the one they
 * were last read for.
 */
export let masteryCounts: string | undefined;
export const setMasteryCounts = (counts: string | undefined) =>
  (masteryCounts = counts);

// main.ts's menu, hub and tour state (docs/code-health-plan.md, step C8):
// written only through these setters, which return what they set.
/** A friend to open from a tapped notification (sw.ts), once signed in.
 * main.ts sets it at start, from the page's address. */
export let friendToOpen: { id: string; name: string } | null = null;
export const setFriendToOpen = (value: { id: string; name: string } | null) =>
  (friendToOpen = value);
/** The raid room to return to after a raid (its code, boss and tab). */
export let raidRoomReturn:
  | { code: string; boss: RaidBossId; tab: RaidTab; spire?: SpireTab }
  | undefined;
export const setRaidRoomReturn = (
  value:
    | { code: string; boss: RaidBossId; tab: RaidTab; spire?: SpireTab }
    | undefined,
) => (raidRoomReturn = value);
/** The Lobby tour (hub-tour.ts): a new account's first look around. */
export let tour: TourHandle | undefined;
export const setTour = (value: TourHandle | undefined) => (tour = value);
/** The tour's start, waiting (hub-tour.ts). */
export let tourTimer: ReturnType<typeof setTimeout> | undefined;
export const setTourTimer = (
  value: ReturnType<typeof setTimeout> | undefined,
) => (tourTimer = value);
/** An invite is waiting for sign-in: say so once. */
export let inviteHinted = true;
export const setInviteHinted = (value: boolean) => (inviteHinted = value);
/** The look last sent as worn (main.ts's menu). */
export let lastWornKey = "{}";
export const setLastWornKey = (value: string) => (lastWornKey = value);
/** The kind of room Create makes. main.ts sets it at start, from this
 * device's last choice. */
export type RoomMode = "duel" | "teams" | "ffa" | "raid";
export let roomMode: RoomMode = "duel";
export const setRoomMode = (value: RoomMode) => (roomMode = value);
/** The Plaza was left closed on purpose (the hub reopens it only when asked). */
export let wantedPlazaClosed = false;
export const setWantedPlazaClosed = (value: boolean) =>
  (wantedPlazaClosed = value);
/** Quick Match's search sheet, while searching (quick-match.ts). */
export let quickSearch: QuickSearchHandle | undefined;
export const setQuickSearch = (value: QuickSearchHandle | undefined) =>
  (quickSearch = value);
/**
 * Your account's side of the game (sign-in, coins, wardrobe), made once at
 * startup by main.ts (docs/code-health-plan.md, step D1). Typed as made,
 * though it is undefined before then: code that can run earlier reads it
 * with `?.`, as it always did.
 */
export let accountsUI: AccountUI;
export const setAccountsUI = (ui: AccountUI) => (accountsUI = ui);
