import type { CharacterId, Fighter, Input, Snapshot } from "@arena/shared";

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
