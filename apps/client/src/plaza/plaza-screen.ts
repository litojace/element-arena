import type { NotesAudio } from "./notes/note-sounds";
import type {
  QuickSaid,
  Sticker,
} from "../../../../packages/shared/src/stickers";
import type { Socket } from "socket.io-client";
import type { CharacterId, Reply } from "@arena/shared";
import type { PlazaProgress } from "../../../../packages/shared/src/plaza";
import { PLAZA_BALL_RULES } from "../../../../packages/shared/src/plaza-ball";
import { PLAZA_FISH_KNOWN } from "../../../../packages/shared/src/plaza-fish";
import { fightFiles, fightPicturesReady } from "./fight/fight-pictures";
import { guideFiles, guidePicturesReady } from "./fishing-guide/guide-pictures";
import { waterFiles, waterPicturesReady } from "../water/water-pictures";
import {
  plazaPaintReady as plazaWorldReady,
  plazaWorldFiles,
} from "./plaza-painted";
import type { FishingAudio } from "../game-audio/fishing-audio";
import type { PitchAudio } from "../game-audio/pitch-audio";
import { openPlaza } from "./plaza-scene";
import type { Facing } from "../animation/controller";
import type { Flat } from "../creature-design";
import type { toast } from "../app/toast";
import type { WindowBox } from "./plaza-hud-cover";
import { t } from "../i18n";
import type { PartyBarView } from "../party/party-bar";
import { plazaParty, type PlazaPartyAction } from "./plaza-party";

/**
 * The Plaza scene of the hub (hub redesign phase 3): the typed entry point
 * for the ported scene. The game server moves everyone and owns the ball,
 * the Orb Shower, laps, quests and Volt Boba; the scene draws what it sends
 * and predicts only your own steps.
 */
export interface PlazaScreenOptions {
  socket: Socket;
  character: CharacterId;
  skin: { skin: string; stage?: number } | null;
  /** Your Aura slot (an aura id), shown round your fighter. */
  aura?: string | null;
  /** Your Entrance and Victory slots, played as you arrive and score. */
  entrance?: string | null;
  victory?: string | null;
  /** An image URL for a fighter in a skin (canvas sprite); `flat` leaves
   * out the masked overlay some browsers draw wrong, a skin's pattern
   * (Flat, creature-design.ts). */
  art(
    character: string,
    skin: { skin: string; stage?: number } | null,
    flat?: Flat,
    /** Which way it faces (plaza-view.ts); the front when left out. */
    view?: Facing,
  ): string;
  skinName(skin: string): string | null;
  fighterName(character: string): string;
  playerName(): string;
  loadProgress(): Promise<PlazaProgress>;
  toast: typeof toast;
  /** Take that toast down now, if it is still the one showing. */
  dismissToast(message: string): void;
  /** Where the toast up now stands (window px); null: none is. */
  toastBox(): WindowBox | null;
  /** Whether the Plaza is what the player sees now: not under the
   *  Lobby–Plaza cover, not left for the Lobby (hub.ts). */
  onScreen(): boolean;
  /** The title you wear, and wearing one you hold, by name (the Fish
   *  book's Titles). */
  titles?: { worn(): string | null; wear(name: string): Promise<void> };
  /** What Orb Ball sounds like (game-audio/pitch-audio.ts); none: silent. */
  pitch?: PitchAudio;
  /** What your fishing sounds like (game-audio/fishing-audio.ts). */
  fishing?: FishingAudio;
  /** The Plaza paid coins, XP or a shard (on the server): refresh them. */
  onCoins?(): void;
  /**
   * Open the story's world map from the south gate, the Trailhead
   * (story/world/story-entry.ts). Given only while story screens are
   * allowed: without it the gate is the plain flower arch it always was.
   */
  openStory?(): void;
  /**
   * A player you tapped: add as a friend, invite to your party, block (it
   * asks first) or report. Resolves true when the card should close.
   */
  onPlayer(
    action: "friend" | "party" | "block" | "report" | "report-photo",
    accountId: string,
    name: string,
    /** Their avatar (report-photo reports their own picture). */
    avatar?: string | null,
  ): Promise<boolean | void>;
  /** Players you blocked aren't shown on the Plaza (migration 110). */
  isBlocked?(accountId: string): boolean;
  /** Send an emote or a sticker as quick chat in the Nearby channel. */
  quickChat?(said: QuickSaid): void;
  /** The comic stickers for the wheel (docs/story-stickers.md). */
  stickers?(): Sticker[];
  /** The Keepers' notes (plaza/notes/): the game's sound, and whether to
   * ask for yours (story screens shown), and whether you have a party. */
  notes: { audio: NotesAudio; playable: boolean; inParty: () => boolean };
  /** What the party's bar asks for (plaza-party.ts). */
  onParty(action: PlazaPartyAction): void;
  /** Your account, to find your own fighter for a Nearby bubble. */
  myAccountId?(): string | undefined;
  /** The server closed the Plaza (a room opened) or refused the join. */
  onClose(failed: boolean): void;
  /** Fewer particles (reduced motion). */
  reduced: boolean;
  /** Low graphics: no ambient animals or night glow, 30 fps. */
  low: boolean;
}
export interface PlazaScreen {
  /** Behind another hub scene: off the Plaza on the server, kept here. */
  hide(): void;
  /** Back on the Plaza: shown at once, joined again (where you stood). */
  show(): void;
  look(
    character: CharacterId,
    skin: { skin: string; stage?: number } | null,
    aura?: string | null,
    entrance?: string | null,
    victory?: string | null,
  ): void;
  close(): void;
  /** Your party changed, or who of it is here. */
  party(view: PartyBarView): void;
  /** A Nearby chat line: a bubble over the speaker's head. */
  say(accountId: string, text: string, sticker?: string): void;
  /** `cb` once the Plaza is whole on screen: a frame drawn since it opened
   *  or came back, its ground painted, your fighter in it (hub-cover.ts). */
  whenWhole(cb: () => void): void;
  /** Whether coming back draws it at once (its ground kept painted). */
  keptPainted(): boolean;
}
export function openPlazaScreen(options: PlazaScreenOptions): PlazaScreen {
  document.body.classList.add("hub-screen", "hub-plaza");
  const party = plazaParty(options);
  const scene = openPlaza(options) as {
    look(
      character: string,
      skin: unknown,
      aura?: string | null,
      entrance?: string | null,
      victory?: string | null,
    ): void;
    say(accountId: string, text: string, sticker?: string): void;
    hide(): void;
    show(): void;
    close(): void;
    whenWhole(cb: () => void): void;
    keptPainted(): boolean;
    _dbg?: unknown;
  };
  party.mount(document.querySelector(".plaza-layer .pz-hud")!);
  scene.look(
    options.character,
    options.skin,
    options.aura ?? null,
    options.entrance ?? null,
    options.victory ?? null,
  );
  // Visual tests read positions through this (development builds only).
  if (import.meta.env.DEV)
    (window as unknown as { __plaza?: unknown }).__plaza = scene._dbg;
  let closed = false,
    away = false;
  const finish = (failed: boolean, tellServer: boolean) => {
    if (closed) return;
    closed = true;
    options.socket.off("plaza-closed", onServerClose);
    options.socket.off("connect", rejoin);
    if (tellServer && !away) options.socket.emit("plaza-leave", {}, () => {});
    party.close();
    scene.close();
    document.body.classList.remove("hub-plaza");
    if (!document.querySelector(".lobby-layer"))
      document.body.classList.remove("hub-screen");
    options.onClose(failed);
  };
  const onServerClose = () => finish(false, false);
  let character = options.character;
  const join = () =>
    options.socket.emit(
      "plaza-join",
      // (The ball rules this build plays by: plaza-ball.ts; the fish, prizes
      // and titles it can show: plaza-fish.ts.)
      { character, ball: PLAZA_BALL_RULES, fish: PLAZA_FISH_KNOWN },
      (reply: Reply | undefined) => {
        if (!reply?.ok) {
          options.toast(reply?.error ?? t("plaza.busy"));
          finish(true, false);
        }
      },
    );
  // A dropped connection loses your place: join again when it is back.
  const rejoin = () => join();
  options.socket.on("plaza-closed", onServerClose);
  options.socket.on("connect", rejoin);
  join();
  return {
    party: party.update,
    say: (accountId, text, sticker) => scene.say(accountId, text, sticker),
    look(next, skin, aura, entrance, victory) {
      scene.look(next, skin, aura ?? null, entrance ?? null, victory ?? null);
      // What you put on reaches the others once it is saved (the server
      // looks again then); only another fighter is news from here.
      if (next === character) return;
      character = next;
      options.socket.emit("plaza-look", { character: next }, () => {});
    },
    hide() {
      if (closed || away) return;
      away = true;
      party.fold();
      // Others must not see you standing there: leave the Plaza (the server
      // keeps your spot for a while), and don't rejoin on a reconnect.
      options.socket.off("connect", rejoin);
      options.socket.emit("plaza-leave", {}, () => {});
      scene.hide();
      document.body.classList.remove("hub-plaza");
      if (!document.querySelector(".lobby-layer"))
        document.body.classList.remove("hub-screen");
    },
    show() {
      if (closed || !away) return;
      away = false;
      document.body.classList.add("hub-screen", "hub-plaza");
      scene.show();
      options.socket.on("connect", rejoin);
      join();
    },
    close: () => finish(false, true),
    whenWhole: (cb) => scene.whenWhole(cb),
    keptPainted: () => scene.keptPainted(),
  };
}
/** The Plaza's painted pictures, the fishing close-up's, the fishing guide's
 * and the water, loaded before it opens (hub-worlds.ts). */
export const plazaPaintReady = () =>
  Promise.all([
    plazaWorldReady(),
    fightPicturesReady(),
    guidePicturesReady(),
    waterPicturesReady(),
  ]).then(() => undefined);
/** Every file plazaPaintReady loads, to download ahead (hub-worlds.ts). */
export const plazaFiles = () => [
  ...plazaWorldFiles(),
  ...fightFiles(),
  ...guideFiles(),
  ...waterFiles(),
];
/** The Plaza's sprite cache (released before a battle). */
export { GFX as hubGfx } from "../hub-art/gfx";
