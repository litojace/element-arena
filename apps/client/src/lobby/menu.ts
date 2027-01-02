import { arcadeWeek } from "../../../../packages/shared/src/arcade";
import {
  type FillMode,
  type Reply,
} from "../../../../packages/shared/src/index";
import { rosterStep } from "../lobby-selection";
import {
  startTraining,
  trainingMayBeDue,
  trainingOwed,
} from "../training/training-entry";
import { curtainEntering } from "../server-connection";
import { syncTraining } from "../training/training-guide";
import {
  pacificDate,
  type RaidBossId,
} from "../../../../packages/shared/src/raid";
import {
  SPIRE_ZONES,
  spireZoneStart,
} from "../../../../packages/shared/src/spire";
import {
  connected,
  inviteHinted,
  lastWornKey,
  myId,
  quickSearch,
  roomMode,
  type RoomMode,
  screen,
  selected,
  setInviteHinted,
  setLastWornKey,
  setMenuOpen,
  setQuickSearch,
  setRaidRoomReturn,
  setRoomMode,
  setScreen,
  setSelected,
  setSettingsOpen,
  state,
  watching,
} from "../app/app-state";
import { matchMusic } from "../battle-music";
import { courtsAhead } from "../courts/court-ahead";
import { songOf } from "../music/song-turns";
import { syncBattleLoop } from "../battle/battle-renderer";
import { setPracticeEx, setSoloBriefing } from "../battle/battle-state";
import { type Feature, featureLocked, unlockOf } from "../feature-unlocks";
import { holdFighterPrepaint, syncFighterPrepaint } from "../fighter-prepaint";
import { setWornLook, setWornSkins } from "../fighter-selection";
import {
  homeShell,
  rememberHomeFighter,
  startRoomSection,
} from "../home-screen";
import { openGoldenInfo } from "./golden-info";
import { locale, t } from "../i18n";
import { clearInvite, pendingInvite } from "../invite";
import {
  ACTION_FEATURE,
  AI_LEVELS,
  type AiLevel,
  aiLevelMark,
  chosenLobbyMode,
  type LobbyAction,
  type LobbyMode,
  partyLobbyMode,
  saveLobbyMode,
} from "../lobby-screen";
import {
  levelNow,
  lobbySpire,
  askTraining,
  openRosterScreen,
  renderGate,
  showRaidBestiary,
  syncHub,
  tellLocked,
  termsStageNow,
  doorStaysForTraining,
  titleWanted,
} from "../lobby/hub";
import { iconLabel } from "../menu-icons";
import { updateMenuShell } from "../menu-shell";
import {
  followPartyRoom,
  party,
  partyLeader,
  showPartyInvite,
  showPartySheet,
  stopWatching,
  watchRoom,
} from "../party/party";
import { kit, phaser } from "../phaser-runtime";
import {
  openPlayModes,
  playModesOpen,
  type PlayTab,
  type RouletteSeats,
} from "../play-modes";
import { loadPracticePrefs } from "../practice-panel";
import { openFillSearch, openQuickSearch } from "../quick-match";
import { raidLookList } from "../raid-look-list";
import type { RaidTab } from "../screens/raid-hall-view";
import type { SpireSetDifficulty } from "../../../../packages/shared/src/spire-floor-set";
import type { SpireTab } from "../screens/spire-view";
import { askConfirm, openHubPanelNow, PANEL_EVENT } from "../ui/hub-panel";
import {
  openStoryMap,
  STORY_OPENS_AT_LEVEL,
  storyLockedAt,
  storyShown,
} from "../story/world/story-entry";
import { myStoryNow } from "../story/intro/my-moment";
import { storyUntold } from "../story/intro/story-now";
import type { AccountUI } from "../accounts";
import type { MenuDeps as Deps } from "../main";
import { rankChip } from "../rank-chip";
import { myRating } from "../results/match-results";

/*
 * The menu (docs/code-health-plan.md, step C8): what the Lobby's buttons
 * and the PLAY screen do (lobbyAction, playModes, lobbyPlay, Quick Match
 * and Fill), starting a raid, the Spire or an arcade week (startRaid,
 * startSpire, startAdventure), the bot level, and drawing the menu itself
 * (renderMenu). Moved out of main.ts as it was. What it uses of main.ts is
 * handed over once by main.ts (bindMenu), under the names it always used;
 * accountsUI and pickRigHost, which main.ts sets later and again, are read
 * through getters.
 */

// main.ts's part, bound once by bindMenu.
let audio!: Deps["audio"],
  socket!: Deps["socket"],
  $!: Deps["$"],
  escape!: Deps["escape"],
  homeNavigation!: Deps["homeNavigation"],
  toast!: Deps["toast"],
  request!: Deps["request"],
  identity!: Deps["identity"],
  touch!: Deps["touch"],
  pwa!: Deps["pwa"],
  dropPickRig!: Deps["dropPickRig"],
  renderRoom!: Deps["renderRoom"],
  refreshRoom!: Deps["refreshRoom"],
  looksOf!: Deps["looksOf"],
  identityOf!: Deps["identityOf"],
  syncMenuCosmetic!: Deps["syncMenuCosmetic"],
  syncHomePresentation!: Deps["syncHomePresentation"],
  showRooms!: Deps["showRooms"],
  guide!: Deps["guide"],
  openRanks!: Deps["openRanks"],
  accountsUI!: () => AccountUI,
  pickRigHost!: Deps["pickRigHost"];
export function bindMenu(deps: Deps) {
  ({
    audio,
    socket,
    $,
    escape,
    homeNavigation,
    toast,
    request,
    identity,
    touch,
    pwa,
    dropPickRig,
    renderRoom,
    refreshRoom,
    looksOf,
    identityOf,
    syncMenuCosmetic,
    syncHomePresentation,
    showRooms,
    guide,
    openRanks,
    accountsUI,
    pickRigHost,
  } = deps);
}

type BotLevel = AiLevel;
const BOT_LEVELS: [BotLevel, string, string][] = AI_LEVELS.map((l) => [
  l.id,
  aiLevelMark(l.id),
  l.hint,
]);
let botLevel: BotLevel = (() => {
  try {
    const saved = localStorage.getItem("arena-bot-level");
    return BOT_LEVELS.some(([id]) => id === saved)
      ? (saved as BotLevel)
      : "normal";
  } catch {
    return "normal";
  }
})();
export async function startAdventure(mode: string) {
  if (!accountsUI().ensurePlayer()) return;
  if (myId) return toast(t("hub.toast.leaveRoomFirst"), "warn");
  if (!connected) return toast(t("hub.toast.waitServer"), "warn");
  if (watching) await stopWatching();
  audio.unlock();
  $<HTMLDialogElement>("dialog").close();
  setSettingsOpen(false);
  setMenuOpen(false);
  const name = accountsUI().account?.displayName ?? "Player";
  if (mode === "arcade-bot") {
    identity(
      await request("bot-match", {
        name,
        character: selected,
        difficulty: botLevel,
        arcade: arcadeWeek(pacificDate()).id,
      }),
    );
    return;
  }
  if (!["arcade-duel", "arcade-teams"].includes(mode)) return;
  setRoomMode(mode === "arcade-teams" ? "teams" : "duel");
  const reply = await request("create", {
    name,
    mode: roomMode,
    arcade: arcadeWeek(pacificDate()).id,
  });
  identity(reply);
  if (!reply.ok) return;
  await request("browse", selected);
}
/** Menu, cards and party slots on the Lobby. */
export function lobbyAction(action: LobbyAction) {
  audio.unlock();
  if (tellLocked(ACTION_FEATURE[action])) return;
  // A screen opened from the rail replaces the one that is open (the Shop
  // and the Wardrobe are one screen and switch in place).
  if (action !== "shop" && action !== "wardrobe") openHubPanelNow()?.close();
  if (action === "fighters") openRosterScreen();
  else if (action === "more-play") homeNavigation.open("play");
  else if (action === "guide") guide.open();
  else if (action === "golden") showGoldenInfo();
  else if (action === "story") openStoryFromLobby(myStoryNow()?.stage?.id);
  else if (action === "wardrobe") void accountsUI().showWardrobe();
  else if (action === "shop") void accountsUI().showShop();
  else if (action === "raids") void showRaidBestiary();
  else if (action === "spire")
    void accountsUI().showRaids(undefined, undefined, "climb");
  else if (action === "journey") void accountsUI().showJourney();
  else if (action === "missions") void accountsUI().showMissions();
  else if (action === "ranks") openRanks();
  else if (action === "invite") void showPartyInvite();
  else if (action === "leave-party") void request("party-leave");
  else if (action === "party") showPartySheet();
  else if (action === "party-room") void followPartyRoom(undefined, true);
  else void accountsUI().showFriends();
}
/** Golden Hour's window (a tap on its tag by the coins). */
function showGoldenInfo() {
  openGoldenInfo({
    level: levelNow(),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    locale: locale(),
    play: () => playModes(chosenLobbyMode() ?? "quick"),
    cup: () => void accountsUI().showLeaderboard("cup"),
  });
}
/** The story's map over the Lobby, on the trail of `from` (a stage's id). */
export function openStoryFromLobby(from?: string) {
  void openStoryMap({
    api: (path) => accountsUI().api(path),
    audio,
    leave: "lobby",
    // What waited for the Lobby (a boss just opened) comes up now.
    onLeave: () => document.dispatchEvent(new Event(PANEL_EVENT)),
    from,
  });
}
/**
 * Quick Match (docs/pvp-plan.md, item 1): queue; meet a searching player
 * now or later ("quick-found"), or take a labelled bot after the wait.
 */
async function quickMatch() {
  if (quickSearch?.open) return;
  const name =
    document.querySelector<HTMLInputElement>("#name")?.value.trim() ||
    accountsUI().account?.displayName ||
    "Trainer";
  const character = selected;
  let paired = false;
  const enter = async (reply: Reply) => {
    paired ||= reply.ok;
    quickSearch?.close();
    setQuickSearch(undefined);
    if (!reply.ok) return;
    identity(reply);
    await request("browse", selected);
  };
  const reply = await request("quick-join", { name, character });
  if (!reply.ok) return;
  if (!reply.queued) return void enter(reply);
  socket.off("quick-found");
  socket.once("quick-found", (found: Reply) => {
    if (found.ok) audio.menu("match-found");
    void enter(found);
  });
  setQuickSearch(
    openQuickSearch({
      online: reply.online ?? 0,
      onCancel: () => {
        socket.off("quick-found");
        setQuickSearch(undefined);
        void request("quick-leave", {}, true);
      },
      onBot: async () => {
        setQuickSearch(undefined);
        const room = await request(
          "bot-match",
          // The server plays Quick Match's stand-in at Hard (FILL_BOT_LEVEL).
          { name, character, difficulty: "hard", quick: true },
          true,
        );
        // Paired with a player at the same moment: that room wins.
        if (room.ok) {
          socket.off("quick-found");
          identity(room);
        } else if (!paired)
          toast(room.error ?? t("hub.toast.tryAgain"), "error");
      },
    }),
  );
}
/**
 * 2v2 or Free-for-all on your own (docs/pvp-plan.md, "Bots fill in"):
 * search for players; after QUICK_FILL_MS, or at Start, bots take the
 * empty seats. The room arrives as "quick-found" either way.
 */
async function fillMatch(mode: FillMode) {
  if (quickSearch?.open) return;
  const name =
    document.querySelector<HTMLInputElement>("#name")?.value.trim() ||
    accountsUI().account?.displayName ||
    "Trainer";
  // Listening before asking: when this search completes a group of four,
  // the room follows the reply at once.
  let arrived = false;
  socket.off("quick-found");
  socket.once("quick-found", (found: Reply) => {
    arrived = true;
    quickSearch?.close();
    setQuickSearch(undefined);
    if (!found.ok) return;
    audio.menu("match-found");
    identity(found);
    // A room with other players: your pick, shown to you only.
    if (!found.started) void request("browse", selected);
  });
  const reply = await request("quick-join", {
    name,
    character: selected,
    mode,
  });
  if (!reply.ok) return void socket.off("quick-found");
  if (arrived) return;
  setQuickSearch(
    openFillSearch({
      mode,
      online: reply.online ?? 0,
      onCancel: () => {
        socket.off("quick-found");
        setQuickSearch(undefined);
        void request("quick-leave", {}, true);
      },
      onFill: async () => {
        // Fill bots are Hard; the server decides (FILL_BOT_LEVEL).
        const filled = await request("quick-fill", {}, true);
        // A full group formed at the same moment: its room is on the way.
        if (!filled.ok && quickSearch?.open) {
          socket.off("quick-found");
          quickSearch.close();
          setQuickSearch(undefined);
          void request("quick-leave", {}, true);
          toast(filled.error ?? t("hub.toast.tryAgain"), "error");
        }
      },
    }),
  );
}
/**
 * PLAY (owner, 5 Dec 2026): the mode screen over the Lobby, every way to
 * play at once (play-modes.ts), under a Solo | Party switch (6 Dec 2026,
 * docs/play-modes.md). A new player's first PLAY goes straight to the
 * training match, the next to an Easy bot, and a party member who isn't the
 * leader follows the party's room, as before. Raids and the Spire open from
 * here only.
 */
export function playModes(fallback: LobbyMode, tab?: PlayTab) {
  const g = guide.view();
  const size = party?.members.length ?? 0;
  // A new player's first battle is the training match (training/); with
  // friends in the party, they go straight to them.
  if (size <= 1 && trainingMayBeDue())
    return void trainingOwed().then((owed) =>
      owed ? startTraining() : playModes(fallback, tab),
    );
  // The first match is the Easy bot whatever this device played before:
  // the Lobby's remembered mode belongs to the device, not the account.
  if (g.active && !g.done.bot)
    return void lobbyPlay(size > 1 ? fallback : "bot-easy");
  if (size > 1 && !partyLeader()) return void lobbyPlay(fallback);
  const level = levelNow();
  const lockedAt = (f: Feature) =>
    featureLocked(f, level)
      ? t("hub.modes.blocked.level", { n: unlockOf(f).level })
      : undefined;
  openPlayModes({
    fighter: selected,
    partySize: size,
    tab,
    last: chosenLobbyMode() ?? undefined,
    rank: rankChip(myRating, featureLocked("ranks", level)),
    streak: accountsUI().economy?.pvpStreak?.now,
    spireNew: !featureLocked("spire", level) && !!lobbySpire()?.fresh,
    story: storyShown() ? (myStoryNow() ?? storyUntold()) : undefined,
    blocked: (choice, tab) => {
      if (choice === "spire") return lockedAt("spire");
      if (choice === "story")
        return storyLockedAt(level)
          ? t("hub.modes.blocked.level", { n: STORY_OPENS_AT_LEVEL })
          : undefined;
      // Solo lists only what you play alone; the party's cards say the
      // size they need, in their line.
      if (tab === "solo" || size < 2 || choice === "room") return undefined;
      if (choice === "duel" && size !== 2)
        return t("hub.modes.blocked.party", { n: 2 });
      return undefined;
    },
    onPick: (choice, tab, seats) => {
      if (choice === "room") return showRooms();
      if (choice === "story")
        return void openStoryMap({
          api: (path) => accountsUI().api(path),
          audio,
          leave: "play",
          onLeave: () => playModes(fallback, "solo"),
        });
      if (choice === "spire")
        return void accountsUI().showRaids(undefined, undefined, "climb", tab);
      saveLobbyMode(choice);
      if (choice === "raid")
        return void accountsUI().showRaids(
          undefined,
          undefined,
          undefined,
          tab,
        );
      void lobbyPlay(choice, seats);
    },
    onInvite: () => void showPartyInvite(),
    onFindPlayers: () => showRooms("party"),
    onLeaveParty: () => void leavePartyToPlaySolo(),
  });
}
/**
 * PLAY's Solo tab in a party: leave it (red, asked first: your friends
 * stay together without you), then the Solo list.
 */
async function leavePartyToPlaySolo() {
  const sure = await askConfirm({
    kicker: t("hub.party.kicker"),
    title: t("hub.modes.leaveAsk.title"),
    lines: [],
    extra: `<p class="ui-note">${escape(t("hub.modes.leaveAsk.line"))}</p>`,
    confirm: t("hub.party.leave"),
    confirmIcon: "leave",
    danger: true,
  });
  if (!sure) return;
  const reply = await request("party-leave");
  if (!reply.ok) return;
  playModesOpen()?.close();
  playModes("quick", "solo");
}
/** The next room PLAY creates is a Roulette room (a party's Roulette). */
let createRandom = false;
/** The next room PLAY creates is a party's 2v2 bots complete (fewer than four). */
let createFill = false;
/** The next Roulette room PLAY creates is "Just us": no bots, ever. */
let createJustUs = false;
/**
 * PLAY: the remembered mode, through the same controls as the Play panel.
 * `seats`: Roulette in a party of two or three, as its leader chose on
 * PLAY's mode screen (Just us when it wasn't asked).
 */
export async function lobbyPlay(
  chosen: LobbyMode,
  seats: RouletteSeats = "us",
) {
  audio.unlock();
  if (!accountsUI().ensurePlayer()) return;
  if (!connected) return toast(t("hub.toast.waitServer"), "warn");
  const size = party?.members.length ?? 0;
  const mode = partyLobbyMode(chosen, size);
  if (size > 1) {
    if (!partyLeader() && party?.room)
      return void followPartyRoom(undefined, true);
    if (!partyLeader()) return toast(t("hub.play.leaderStarts"));
    if (mode.startsWith("bot-") || mode === "practice" || mode === "quick")
      return toast(t("hub.play.partyRoom"));
    if ((mode === "duel" && size > 2) || (mode === "teams" && size > 4))
      return toast(t("hub.play.partyBig", { n: size }));
  }
  if (mode === "raid") return void accountsUI().showRaids();
  if (mode === "quick") return void quickMatch();
  // Roulette: a Free-for-all search where nobody picks (fighter roulette);
  // a party gets its own room with the same rule. Two or three friends
  // choose (owner, 9 Dec 2026): Just us (two play a 1v1, three a
  // Free-for-all of three, no bots) or bots in the seats left once
  // everyone is ready, a Free-for-all of four.
  if (mode === "roulette" && size < 2) return void fillMatch("roulette");
  if (mode === "roulette") {
    const justUs = seats === "us" && size < 4;
    document
      .querySelector<HTMLButtonElement>(
        `#menu [data-mode="${justUs && size === 2 ? "duel" : "ffa"}"]`,
      )
      ?.click();
    createRandom = true;
    createJustUs = justUs;
    return document.getElementById("play-create")?.click();
  }
  // Alone, 2v2 and Free-for-all are searches bots fill; a party makes a room.
  if ((mode === "teams" || mode === "ffa") && size < 2)
    return void fillMatch(mode);
  if (mode === "practice") return document.getElementById("practice")?.click();
  if (mode.startsWith("bot-")) {
    document
      .querySelector<HTMLButtonElement>(`#menu [data-bot="${mode.slice(4)}"]`)
      ?.click();
    return document.getElementById("bot-match")?.click();
  }
  document
    .querySelector<HTMLButtonElement>(`#menu [data-mode="${mode}"]`)
    ?.click();
  // A party of two or three in 2v2: its side together, bots on the other
  // once everyone is ready (6 Dec 2026). Free-for-all (9 Dec 2026): two
  // friends always with bots (just two is a duel), three with a bot if
  // they chose it on PLAY's mode screen.
  createFill =
    (mode === "teams" && size > 1 && size < 4) ||
    (mode === "ffa" && (size === 2 || (size === 3 && seats === "bots")));
  document.getElementById("play-create")?.click();
}
/** The Lobby's ‹ › arrows: the previous or next fighter on the roster. */
export function stepHomeFighter(direction: -1 | 1) {
  audio.unlock();
  const next = rosterStep(selected, direction);
  setSelected(next);
  rememberHomeFighter(next);
  renderMenu();
  syncHub();
}
/** Start a raid from the Raid Hub. */
export async function startRaid(
  boss: RaidBossId,
  options: { solo?: boolean; returnTab?: RaidTab },
) {
  if (!accountsUI().ensurePlayer()) return;
  if (myId) return toast(t("hub.toast.leaveRoomFirst"), "warn");
  if (!connected) return toast(t("hub.toast.waitServer"), "warn");
  if (watching) await stopWatching();
  audio.unlock();
  $<HTMLDialogElement>("dialog").close();
  setSettingsOpen(false);
  setMenuOpen(false);
  setRoomMode("raid");
  const reply = await request("create", {
    name:
      accountsUI().account?.displayName ??
      localStorage.getItem("arena-name") ??
      "Player",
    mode: "raid",
    boss,
  });
  identity(reply);
  if (!reply.ok) return;
  setRaidRoomReturn({
    code: reply.code!,
    boss,
    tab: options.returnTab ?? "party",
  });
  await request("select", selected);
  if (options.solo) {
    // Solo was confirmed with the boss's tips (raid-hall.ts): its briefing
    // goes by on its own once the arena is loaded.
    setSoloBriefing(reply.code!);
    await request("ready");
  }
}
/**
 * Rasterize ahead the fighters the next battle will load (fighter-prepaint.ts):
 * everyone in the room, or your own pick in the menus. A battle that is on
 * stops it and takes what was painted.
 */
export function syncFighterArt() {
  if (state && state.phase !== "lobby") return holdFighterPrepaint();
  // Hidden picks are not known yet: they load at the briefing.
  const room = (state?.players ?? [])
    .filter((p) => !p.raidBoss && !p.veiled)
    .map((p) => ({
      character: p.character,
      look: p.championLooks?.[p.character] ?? null,
    }));
  syncFighterPrepaint([
    ...room,
    {
      character: selected,
      look: accountsUI()?.economy?.looks?.[selected] ?? null,
    },
  ]);
}
/** Start a Spire climb, or the week's challenge, from the Raid Hub (a raid room; the server checks where it starts). */
export async function startSpire(options: {
  solo?: boolean;
  returnTab?: SpireTab;
  /** The zone to climb (the server checks every climber has earned it). */
  zone?: number;
  /** The week's challenge at this difficulty, instead of a climb. */
  weekly?: SpireSetDifficulty;
}) {
  const zone = SPIRE_ZONES[options.zone ?? 1] ? (options.zone ?? 1) : 1;
  if (!accountsUI().ensurePlayer()) return;
  if (myId) return toast(t("hub.toast.leaveRoomFirst"), "warn");
  if (!connected) return toast(t("hub.toast.waitServer"), "warn");
  if (watching) await stopWatching();
  audio.unlock();
  $<HTMLDialogElement>("dialog").close();
  setSettingsOpen(false);
  setMenuOpen(false);
  setRoomMode("raid");
  const reply = await request("create", {
    name:
      accountsUI().account?.displayName ??
      localStorage.getItem("arena-name") ??
      "Player",
    mode: "raid",
    ...(options.weekly
      ? { weekly: options.weekly }
      : { spire: spireZoneStart(zone) }),
  });
  identity(reply);
  if (!reply.ok) return;
  setRaidRoomReturn({
    code: reply.code!,
    boss: SPIRE_ZONES[zone].boss,
    tab: "party",
    spire: options.returnTab ?? "climb",
  });
  await request("select", selected);
  if (options.solo) {
    setSoloBriefing(reply.code!);
    await request("ready");
  }
}
/** What you wear on every fighter: the home screen is built again when it changes. */
const wornLooksKey = () =>
  JSON.stringify([
    accountsUI()?.economy?.looks ?? {},
    accountsUI()?.raidLook ?? {},
  ]);
export function renderMenu(revealSelection = false) {
  // Out of its room: the training match's guide goes with it.
  syncTraining();
  // The pick room has gone: its live fighter goes with it.
  if (pickRigHost() && !pickRigHost()!.isConnected) dropPickRig();
  // In a raid room, the boss's atlas is painted ahead (boss-prepaint.ts).
  if (phaser()) kit.syncBossPrepaint(state);
  syncFighterArt();
  document.body.classList.remove("practice-active");
  // One tune for the whole hub: going between the Lobby and the Plaza
  // doesn't restart it (owner, 26 Nov 2026).
  audio.setTheme(songOf("lobby"));
  pwa.sync();
  const p = state?.players.find((p) => p.id === myId);
  const isRoom = !!p;
  const watchingRoom = !isRoom && !!watching && state?.code === watching;
  // A room's match music downloads while it fills, not in the fight.
  if (state && (isRoom || watchingRoom)) {
    audio.prepare(matchMusic(state));
    // And the pictures of the ground it is fought on.
    void courtsAhead(state);
  }
  if (!isRoom && !watchingRoom && accountsUI()?.checked) askTraining();
  // Everyone plays from the shared hub, so the game needs an account.
  // No hub without an account or a connection: the welcome screen instead.
  // Nor before the whole profile is in (skins, saved fighter, avatar): the
  // hub opens complete instead of changing in front of the player.
  if (
    !isRoom &&
    !watchingRoom &&
    (!accountsUI()?.account ||
      !accountsUI().checked ||
      !connected ||
      titleWanted() ||
      termsStageNow() !== "settled")
  )
    return renderGate();
  if (!isRoom && !watchingRoom && doorStaysForTraining())
    return void curtainEntering()?.then(() => renderMenu());
  document.body.classList.remove("gate-active");
  // Your skins and looks first: the Lobby's stage (syncHub) draws your
  // fighter from them. Set after it, an account that answered once the
  // Lobby was up left the fighter undressed until the next visit.
  setWornSkins(accountsUI()?.economy?.looks);
  setWornLook(accountsUI()?.raidLook);
  syncHub();
  const raidChallenge = state?.raid
    ? `${state.raid.boss}/${state.raid.peril}`
    : "";
  const key = `${isRoom ? `room-${state!.mode ?? "duel"}` : watchingRoom ? `watch-${watching}` : "home"}:${(state?.mutators ?? []).join(",")}|${raidChallenge}|${(state?.watchers ?? []).join(",")}:${state?.players
    .map(
      (p) =>
        // The pet too: the server reads it after the player joins, and the
        // pick room's cards show it (pickPets).
        `${p.id}${p.id === myId ? "" : p.character}${p.ready}${p.connected}${p.team ?? ""}${p.flair ?? ""}${p.pet ? `${p.pet.skin}${p.pet.power}` : ""}${raidLookList(identityOf(p).raidLook)}${JSON.stringify(identityOf(p).raidClears ?? {})}${Object.values(
          looksOf(p) ?? {},
        )
          .map((l) => `${l?.skin}${l?.stage}`)
          .join(",")}`,
    )
    .join(":")}:${
    accountsUI()?.economy
      ? `${accountsUI().economy!.journey?.xp ?? ""}/${accountsUI().economy!.journey?.season.xp ?? ""}/${accountsUI().economy!.balance}/${accountsUI()
          .economy!.missions.map((m) => m.progress)
          .join(",")}/${Object.values(accountsUI().economy!.looks)
          .map((l) => `${l?.skin}${l?.stage}`)
          .join(",")}`
      : ""
  }:${selected}`;
  if (screen === key) return;
  const previous = screen;
  setScreen(key);
  // Only the fighter changed (a tap on a card): update in place so the page
  // under the player's finger is never torn down and the scroll stays put.
  const fighterOnly =
    !!previous &&
    !$("menu").hidden &&
    previous.slice(0, previous.lastIndexOf(":")) ===
      key.slice(0, key.lastIndexOf(":"));
  if (fighterOnly && $("menu").querySelector(":scope > .room-screen")) {
    refreshRoom();
    syncMenuCosmetic();
    syncHomePresentation();
    return;
  }
  // The Lobby's arrows: the home screen shows no fighter of its own (the
  // Lobby's stage does, syncHub above) and its buttons read the fighter
  // when pressed. Building its panel again and reading the scroll made the
  // browser restyle and lay out the page twice in the tap (15 Dec 2026).
  if (
    fighterOnly &&
    !isRoom &&
    !watchingRoom &&
    !!$("menu").querySelector(".home-screen") &&
    wornLooksKey() === lastWornKey
  ) {
    syncMenuCosmetic();
    syncHomePresentation();
    return;
  }
  // Keep the reader's place when the menu re-renders while already visible.
  const keepScroll = !$("menu").hidden ? scrollY : null;
  touch.reset();
  document.body.classList.remove(
    "battle-active",
    "battle-raid",
    "raid-downed",
    "pvp-knocked-out",
  );
  const home = !isRoom && !watchingRoom;
  document.body.classList.toggle("home-active", home);
  document.body.classList.toggle("lobby-active", !home);
  // Home and lobby share a mounted shell; only returning from battle fades in.
  // The menu was hidden (display: none) then, so its entrance starts when it
  // shows: no layout forced here to restart it, which built the whole Lobby's
  // style and layout once more inside the leave (back from a battle,
  // 16 Dec 2026).
  const arriving = $("menu").hidden;
  $("battle").hidden = true;
  syncBattleLoop();
  $("menu").hidden = false;
  $("menu").classList.toggle("screen-enter", arriving);
  const wornKey = wornLooksKey();
  const wornChanged = wornKey !== lastWornKey;
  setLastWornKey(wornKey);
  // A room (or a room you watch): the seats beside the roster picker.
  if (!home) {
    renderRoom(watchingRoom);
    syncMenuCosmetic();
    syncHomePresentation();
    return;
  }
  // The drawer ("Join or watch" in the Lobby's mode menu) shows only what
  // the mode menu doesn't: a room code to join or watch, and your name. The
  // room types, bot levels and the practice room are the mode menu's; their
  // buttons stay here, hidden, because PLAY starts a match through them
  // (lobbyPlay) and they keep one code path for every way in.
  const panelMarkup = `<label for="name">${t("hub.drawer.name")}</label><input id="name" maxlength="20" placeholder="${t("hub.drawer.namePlaceholder")}" value="${escape(accountsUI()?.account?.displayName ?? localStorage.getItem("arena-name") ?? "")}" autocomplete="nickname"><div class="home-play-options"><section><label for="code">${t("hub.drawer.code")}</label><div class="join-row"><input id="code" maxlength="6" placeholder="ABC123" aria-label="${t("hub.drawer.code")}"><button id="join" class="secondary btn-secondary">${iconLabel("enter", t("hub.drawer.join"))}</button></div><button id="watch" class="quiet full">${iconLabel("watch", t("hub.drawer.watch"))}</button></section>${startRoomSection(roomMode)}</div><div class="play-engine" hidden><div class="bot-picker" role="radiogroup" aria-label="${t("hub.drawer.botLevel")}">${BOT_LEVELS.map(([id, label, hint]) => `<button type="button" role="radio" class="bot-level${botLevel === id ? " active" : ""}" data-bot="${id}" aria-checked="${botLevel === id}"><b>${label}</b><small>${hint}</small></button>`).join("")}</div><button class="secondary btn-secondary full" id="bot-match">${iconLabel("bot", t("hub.drawer.bot"))}</button>${accountsUI()?.account ? '<button class="quiet full" id="practice">' + iconLabel("target", t("hub.drawer.practice")) + "</button>" : ""}</div>`;
  updateMenuShell(
    $("menu"),
    panelMarkup,
    () => homeShell(panelMarkup),
    keepScroll !== null &&
      !wornChanged &&
      !!$("menu").querySelector(".home-screen"),
  );
  syncMenuCosmetic();
  syncHomePresentation();
  if (keepScroll !== null && Math.abs(scrollY - keepScroll) > 1)
    scrollTo(0, keepScroll);
  if (accountsUI()?.account) $<HTMLInputElement>("name").readOnly = true;
  {
    const play = async (event: "create" | "join") => {
      if (!accountsUI().ensurePlayer()) return;
      if (!connected) return toast(t("hub.toast.waitServer"), "warn");
      audio.unlock();
      const name = $<HTMLInputElement>("name").value.trim();
      localStorage.setItem("arena-name", name);
      const button = $(event === "create" ? "play-create" : event);
      (button as HTMLButtonElement).disabled = true;
      const reply = await request(
        event,
        event === "create"
          ? {
              name,
              mode: roomMode,
              // Roulette with friends: random fighters, in a Free-for-all
              // room, or a duel for two playing "Just us" (no bots).
              ...(createRandom &&
              (roomMode === "ffa" || (createJustUs && roomMode === "duel"))
                ? {
                    random: true,
                    ...(createJustUs ? { fill: false } : {}),
                  }
                : {}),
              // A party of two or three in 2v2, or a party's Free-for-all
              // with bots: bots take the seats left.
              ...(createFill && (roomMode === "teams" || roomMode === "ffa")
                ? { fill: true }
                : {}),
            }
          : {
              name,
              code: $<HTMLInputElement>("code").value.trim().toUpperCase(),
            },
      );
      (button as HTMLButtonElement).disabled = false;
      createRandom = false;
      createFill = false;
      createJustUs = false;
      identity(reply);
      if (reply.ok) await request("browse", selected);
    };
    // Boss Raid goes through the Raid Hub, where the boss is chosen.
    $("play-create").onclick = () => {
      homeNavigation.close();
      if (roomMode === "raid") void accountsUI().showRaids();
      else void play("create");
    };
    $("join").onclick = () => void play("join");
    $("watch").onclick = () =>
      void watchRoom($<HTMLInputElement>("code").value);
    // Opened from an invite link: join as soon as we're signed in and online.
    const invite = pendingInvite();
    if (invite) {
      $<HTMLInputElement>("code").value = invite;
      homeNavigation.open("play");
      if (connected && accountsUI()?.account) {
        clearInvite();
        void play("join");
      } else if (!inviteHinted && accountsUI() && !accountsUI().account) {
        setInviteHinted(true);
        toast(t("hub.drawer.inviteLogIn", { code: invite }));
      }
    }
    document.querySelectorAll<HTMLButtonElement>("[data-bot]").forEach(
      (button) =>
        (button.onclick = () => {
          botLevel = button.dataset.bot as BotLevel;
          try {
            localStorage.setItem("arena-bot-level", botLevel);
          } catch {
            /* optional */
          }
          // Update in place: no re-render, so the page keeps its scroll.
          document
            .querySelectorAll<HTMLButtonElement>("[data-bot]")
            .forEach((b) => {
              const on = b === button;
              b.classList.toggle("active", on);
              b.setAttribute("aria-checked", String(on));
            });
        }),
    );
    document.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach(
      (button) =>
        (button.onclick = () => {
          setRoomMode(button.dataset.mode as RoomMode);
          try {
            localStorage.setItem("arena-room-mode", roomMode);
          } catch {
            /* optional */
          }
          // The same choice can appear in more than one list: match by value.
          document
            .querySelectorAll<HTMLButtonElement>("[data-mode]")
            .forEach((b) => {
              const on = b.dataset.mode === roomMode;
              b.classList.toggle("active", on);
              b.setAttribute("aria-checked", String(on));
            });
        }),
    );
    $("bot-match").onclick = async () => {
      if (!accountsUI().ensurePlayer()) return;
      if (!connected) return toast(t("hub.toast.waitServer"), "warn");
      audio.unlock();
      const button = $<HTMLButtonElement>("bot-match");
      button.disabled = true;
      const name = $<HTMLInputElement>("name").value.trim() || "Trainer";
      identity(
        await request("bot-match", {
          name,
          character: selected,
          difficulty: botLevel,
        }),
      );
      button.disabled = false;
    };
    if ($("practice"))
      $("practice").onclick = async () => {
        if (!accountsUI().ensurePlayer()) return;
        if (!connected) return toast(t("hub.toast.waitServer"), "warn");
        const button = $<HTMLButtonElement>("practice");
        button.disabled = true;
        const name = $<HTMLInputElement>("name").value.trim() || "Trainer";
        // A new Solo test starts with the switches you left on last time.
        const prefs = loadPracticePrefs();
        setPracticeEx(prefs.ex);
        const reply = await request("practice", { name, character: selected });
        identity(reply);
        if (reply.ok && (prefs.unlimitedCooldowns || prefs.targetAttacks))
          void request("practice-options", {
            unlimitedCooldowns: prefs.unlimitedCooldowns,
            targetAttacks: prefs.targetAttacks,
          });
        button.disabled = false;
      };
  }
}
