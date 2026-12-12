import type { CharacterId, Fighter, Input, Snapshot } from "@arena/shared";
import type { RaidCarry } from "../predict-fighter";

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
export const setState = (next: Snapshot | undefined) => {
  state = next;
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
