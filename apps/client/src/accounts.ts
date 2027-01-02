import { confirmAge, saidUnderAge } from "./age-gate";
import { appleSignInHere, googleSignInHere } from "./native-app/app-platform";
import {
  GOOGLE_CLIENT_ID,
  signInWithGoogleNatively,
} from "./native-app/google-sign-in";
import { googleButton } from "./auth/google-button";
import { t, translated } from "./i18n";
import {
  isNativeApp,
  nativePlatform,
  PRIVACY_URL,
  signInWithAppleNatively,
} from "./native";
import {
  browserDeviceHints,
  rememberAppleChoice,
  showAppleSignInAtOnce,
} from "../../../packages/shared/src/apple-device";
import "./apple-sign-in.css";
import { carriedSession } from "./domain-move";
import { confirmedRead } from "../../../packages/shared/src/session-cookie";
import { remember, sharedCookie, storage, storageKey } from "./auth-storage";
import {
  nameAllowed,
  NAME_NOT_ALLOWED,
} from "../../../packages/shared/src/name-filter";
import { identityPortrait } from "./portraits";
import { AVATAR_BY_ID, isAvatar } from "../../../packages/shared/src/avatars";
import { preparePhoto } from "./avatar-photo";
import { idle } from "./svg-raster";
import type { FitFocus, FittingRoom } from "./screens/fitting-room";
import {
  recoverFounder,
  resetFounder,
  type FounderDeps,
} from "./iap/founder-purchase";
import { balanceButtons } from "./iap/balance-button";
import { openCoinPanel } from "./iap/coin-panel";
import {
  loadCoinPacks,
  recoverCoins,
  onCoinSale,
  resetCoinPacks,
  type CoinDeps,
} from "./iap/coin-purchase";
import { agreeToTerms, askTermsStanding } from "./legal/terms-agreement";
import { celebrateFounder } from "./iap/founder-celebration";
import type {
  FitMode,
  ShopSection,
  WardrobeTab,
} from "./screens/fitting-room-view";
import type { JourneyScreen } from "./screens/journey";
import type { JourneyTab } from "./screens/journey-view";
import {
  playerLevel,
  JOURNEY_ITEM_BY_ID,
} from "../../../packages/shared/src/journey";
import { formSubmitButton } from "./dialog";
import type { RaidScreen } from "./screens/raid-hall";
import type { RaidData, RaidSeat, RaidTab } from "./screens/raid-hall-view";
import { opensAt } from "./feature-unlocks";
import { openBosses } from "./raid-doors/doors";
import type { SpireTab } from "./screens/spire-view";
import { achievementStateSchema } from "../../../packages/shared/src/achievements/api";
import type { SpireProgress } from "../../../packages/shared/src/spire";
import type { SpireWeeklyProgress } from "../../../packages/shared/src/spire-weekly";
import { weekendCupSchema } from "../../../packages/shared/src/weekend-cup";
import { markSpireSeen, spireSeenKeys } from "./spire-nudge";
import { iconLabel } from "./menu-icons";
import { storyResultsUp } from "./story/results-up";
import { openMissions, type MissionsScreen } from "./screens/missions";
import { loadPartyProgress, partyProgressOf } from "./party/party-progress";
import {
  BOUNTY,
  MYTHIC_SHARDS,
  bountyFor,
  type Economy,
  type ShopBuy,
} from "../../../packages/shared/src/shop";
import type { DailyGiftState } from "../../../packages/shared/src/daily-gifts";
import { noteSeenRewards } from "./reward-reveal";
import {
  bossClears,
  frameStars,
  isWornSlot,
  RAID_BOSS_ORDER,
  raidLookOf,
  type RaidBossId,
  type RaidLoadout,
  type RaidProgress,
  type RaidSlot,
} from "../../../packages/shared/src/raid";
import { focusForTyping } from "./screen-pin";
import type { WearPiece } from "../../../packages/shared/src/wearing";
import { AccountNews } from "./wearing/account-news";
import { Wardrobe } from "./wearing/wardrobe";
import { isQuietRefresh } from "./session-refresh";
import { curtainCovers, waitForServer } from "./server-connection";
import {
  forgetProfileCopy,
  keepProfileCopy,
  readProfileCopy,
  type ProfileCopy,
} from "./profile-copy";
import type { Session } from "@supabase/supabase-js";
import { supabaseAuth } from "./supabase-auth";
import {
  accountSchema,
  REPORT_CATEGORIES,
  type Account,
  type Title,
  leaderboardSchema,
  friendsBoardSchema,
  recentPlayersSchema,
  matchHistorySchema,
  nameChangedSchema,
  nameStatusSchema,
  type NameChange,
  type RecentPlayer,
  progressSchema,
  friendsSchema,
  type Friend,
  blockedListSchema,
  type BlockedPlayer,
} from "../../../packages/shared/src/accounts";
import { LANGUAGE_FIELD_ID } from "./language/field";
import { askConfirm } from "./ui/hub-panel";
import {
  guestWarning,
  guestWarningAnswered,
  guestWarningOwed,
  oweGuestWarning,
} from "./guest-warning";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
  petLook,
  petStateOf,
  type PetSpecies,
  type PetState,
} from "../../../packages/shared/src/pets";
import {
  denStateOf,
  type DenId,
  type DenState,
} from "../../../packages/shared/src/lobby-dens";
// The Admin panel's code loads when an admin opens it (showAdmin): no one
// else runs it. Its stylesheet stays in the startup one, at this place.
import type { AdminPanel, AdminView } from "./admin-panel";
import "./admin-panel.css";
import { openProfile, type ProfileScreen } from "./screens/profile";
import { openFriendCard } from "./screens/friend-card";
import { friendLevels, loadFriendsMet } from "./story/friends-met";
import { storyScreensAllowed } from "./story/story-flag";
import { loadStamps } from "./story/load-stamps";
import type { HistoryQuery } from "./screens/match-history";
import type { ProfileData } from "./screens/profile-view";
import { claimTitle } from "./screens/titles/title-claim";
import { openRanks, type RanksScreen } from "./screens/ranks";
import type { RanksData, RanksScope } from "./screens/ranks-view";
import {
  openFriends,
  readPinnedFriends,
  savePinnedFriends,
  type FriendsScreen,
} from "./screens/friends";
import type { FriendsData, FriendsRoom } from "./screens/friends-view";
import { authLine } from "./auth/auth-problem";
import {
  ApiProblem,
  isSuspended,
  problemLine,
  untoldPurchases,
} from "./net/api-problem";
import {
  ACCOUNT_PURCHASES_API,
  NO_PURCHASES,
  accountPurchasesSchema,
  type AccountPurchases,
} from "../../../packages/shared/src/account-purchases";
import { askApi, type AskOptions } from "./net/api-request";
import type { NewItems } from "./new-marks/new-items";
import { denItem, itemPlace, titleItem } from "./new-marks/item-place";
import { cardRankMarkup } from "./lobby/card-rank";
import { hasWayMark, showWayMark } from "./new-marks/live-marks";
import { ServerCopies } from "./server-copies";
import { curtainWaitsFor } from "./startup-curtain";
import { preloadDens } from "./lobby-dens";
import { warmFonts } from "./font-warm";
import { warmFighterPictures } from "./art/fighter-pictures-warm";
import { historyState } from "./screens/match-history-view";
import { setStoredTitleTiers } from "../../../packages/shared/src/title-tier";
import { setTitleColors } from "./title-colors";
import {
  authRedirectUrl,
  authErrorMessage,
  readAuthError,
  readAuthReturn,
  withoutAuthError,
  withoutAuthMarker,
} from "./auth-redirect";
import { appEmailLink, listenForEmailLinks } from "./auth/app-links";
import type { ResetResult } from "./auth/email-link-verify";
import {
  type EmailSentKind,
  noteEmailSent,
  showEmailSent,
} from "./auth/email-sent";
const EYE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>';
const EYE_OFF =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
/** Password input with an eye button inside the box to show or hide it. */
const passwordField = (label: string, name: string, attrs: string) =>
  `<label class="auth-field"><span>${label}</span><span class="password-field"><input name="${name}" type="password" ${attrs}><button class="password-toggle" type="button" aria-label="${t("welcome.auth.showPassword")}" aria-pressed="false" title="${t("welcome.auth.showPassword")}">${EYE}</button></span></label>`;
const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
/** The shared name filter's message, in the player's language. */
const nameNotAllowed = () =>
  translated("welcome.auth.nameNotAllowed", NAME_NOT_ALLOWED);
/** What a report includes on its own (the screen, the player, the room). */
const reportIntro = (context: Record<string, string>) => {
  const room = context.room ? escape(context.room) : "";
  return context.playerName
    ? room
      ? t("welcome.report.intro.playerRoom", { room })
      : t("welcome.report.intro.player")
    : room
      ? t("welcome.report.intro.room", { room })
      : t("welcome.report.intro");
};
const element = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
/** Sign in with Apple, hidden until it is set up (docs/accounts-setup.md). */
const APPLE_SIGN_IN = import.meta.env.VITE_APPLE_SIGN_IN === "on";
/** Apple's logo for its sign-in button (Apple's button guidelines). */
const APPLE_LOGO =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';
/**
 * How long a screen reuses the server's copy it was last shown (ms). Every
 * open re-asking (records, raids, ranks, your name…) was a blank-then-filled
 * screen and a second redraw when the answers came: the hitch players saw on
 * each open (Nov 2026). Whatever changes these copies forgets them sooner
 * (see `copies`).
 */
export const COPY_MAX_AGE_MS = 30_000;
/** Friends are who's online right now: asked again sooner. */
export const FRIENDS_MAX_AGE_MS = 10_000;
/** Between screens' code loaded ahead (preloadScreens), and before the first. */
const PRELOAD_GAP_MS = 4000;
/**
 * How long a login waits for the saved fighter and avatar before showing the
 * hub anyway (they then arrive a moment later, as before).
 */
const PROFILE_EXTRAS_MS = 4000;
/** The Lobby has been clear this long before a new guest is warned. */
const GUEST_WARNING_BREATH_MS = 600;
// A session carried from the game's old address (domain-move.ts): out of
// the address bar before anything else reads it, and "Remember me" set
// before Supabase stores the session it is swapped for (AccountUI).
const CARRIED_KEY = "ea-carried-session";
const carried =
  typeof location !== "undefined" ? carriedSession(location.hash) : null;
if (carried) {
  history.replaceState(
    history.state,
    "",
    `${location.pathname}${location.search}`,
  );
  if (carried.remember) remember(true);
  // The old address has already forgotten this session, so keep the token
  // here until Supabase has answered for it (adoptCarried): a guest whose
  // swap got no answer, or who closed the tab mid-swap, still has it on the
  // next visit.
  keepCarried(carried.refreshToken);
}
function keepCarried(token: string | null) {
  try {
    if (token) localStorage.setItem(CARRIED_KEY, token);
    else localStorage.removeItem(CARRIED_KEY);
  } catch {
    // Storage blocked: the swap below still runs once.
  }
}
function keptCarried(): string | null {
  try {
    return localStorage.getItem(CARRIED_KEY);
  } catch {
    return null;
  }
}

/** The session this device keeps (Supabase's JSON), for domain-move.ts. */
export function keptSession(): string | null {
  return storage.getItem(storageKey);
}
/** Is "Remember me" on for the kept session? */
export function remembersSession(): boolean {
  return sharedCookie
    ? sharedCookie.remembered()
    : localStorage.getItem("parena-remember") === "yes";
}
/** Forget the kept session on this device without signing out (it moved). */
export function forgetKeptSession() {
  storage.removeItem(storageKey);
}
type Hooks = {
  openDialog: (html: string) => void;
  /** The daily gift's calendar for this account, once loaded (Missions). */
  giftState?: () => DailyGiftState | null;
  /** Missions' Claim or Calendar: the daily gift's dialog (main.ts). */
  openGift?: () => void;
  /** Join or watch a friend's room from the friends list. */
  joinRoom?: (code: string) => void;
  watchRoom?: (code: string) => void;
  friendsRoom?: () => FriendsRoom;
  inviteFriend?: (id: string) => Promise<{ ok: boolean; error?: string }>;
  /** Where Friends opens while you are in a private room (its picker's place). */
  friendsHost?: () => HTMLElement | undefined;
  /** Open the chat on a conversation with a friend (chat/chat-ui.ts). */
  messageFriend?: (id: string, name: string) => void;
  /** Friends closed (a room puts its picker back). */
  onFriendsClosed?: () => void;
  notify: (message: string, kind?: "ok" | "warn" | "error") => void;
  /** Something was bought in the Shop, the Den or the pets' plans. */
  bought?: () => void;
  /** The NEW marks (app/new-marks-wiring.ts); none in tests. */
  newItems?: Pick<NewItems, "ids" | "looked" | "reload">;
  /** Running announcements from the admins, fetched at sign-in (announcements.ts). */
  announce?: (list: unknown) => void;
  onChange: () => void;
  onSession: (token: string | null, accountId?: string) => void;
  /** Same player, fresh token (background refresh): keep it for reconnects only. */
  onToken: (token: string) => void;
  beforeSignOut: () => Promise<void>;
  selectedCharacter?: () => CharacterId;
  /** Open a fighter's page (the Lobby's Fighters screen). */
  fighterPage?: (id: CharacterId) => void;
  /** Report another player's own picture (asks first; main.ts). */
  reportPhoto?: (photo: string, name: string) => Promise<void>;
  /** Make a fighter your Lobby fighter. */
  chooseFighter?: (id: CharacterId) => void;
  /** Start a match against a bot of that level (match history). */
  playBot?: (level: "easy" | "normal" | "hard") => void;
  /** The fighter saved with the account (picked on another device). */
  restoreFighter?: (id: CharacterId) => void;
  /** Show the Lobby (the Shop and Wardrobe open inside it). */
  toLobby?: () => void;
  /** The Lobby is there with nothing over it, and nothing due before it. */
  lobbyClear: () => boolean;
  /**
   * Where your card (the header's avatar) and the Shop (the header's
   * coins) open instead of the Lobby: the Plaza while you are on it, so
   * they don't send you back to the Lobby (owner, 24 Nov and 2 Dec). None:
   * they open in the Lobby.
   */
  profileHost?: () => HTMLElement | undefined;
  /** Create a raid room for a boss (today's challenge, or straight in solo). */
  startAdventure?: (mode: string) => void;
  startRaid?: (
    boss: RaidBossId,
    options: { solo?: boolean; returnTab?: RaidTab },
  ) => void;
  /** Start a Spire climb (from your party's checkpoint, checked by the server). */
  startSpire?: (options: { solo?: boolean; returnTab?: SpireTab }) => void;
  /** PLAY's mode screen on a tab: Back from Raids opened from there. */
  playModes?: (tab: "solo" | "party") => void;
  /** The story's door to a boss, and the way through it (raid-doors/). */
  storyDoor?: RaidData["storyDoor"];
  toStory?: (stage: string) => void;
  /** Your Lobby party for the raid seats, and whether you can start. */
  raidParty?: () => {
    party: RaidSeat[];
    leader: boolean;
    inRoom: boolean;
  };
  /** Invite a friend to your Lobby party (the server answers). */
  inviteToParty?: (id: string) => Promise<{ ok: boolean; error?: string }>;
  /** Ask to join a friend's party (Friends: Ask to join). */
  askToJoin?: (
    id: string,
  ) => Promise<{ ok: boolean; error?: string; joined?: boolean }>;
  /**
   * Friends with an invitation from you still open (party or room): every
   * Invite button says Invited until they answer or it expires.
   */
  invitedFriends?: () => ReadonlySet<string>;
};
/**
 * Swap a refresh token carried from the old address for this address's own
 * session (a few tries: the old address already forgot it). Supabase stores
 * the session and announces it as a sign-in.
 */
async function adoptCarried(client: NonNullable<AccountUI["client"]>) {
  let token = carried?.refreshToken ?? null;
  if (!token) {
    // An earlier visit's swap got no answer. Try it again, unless someone
    // has signed in on this device since: never switch them to another
    // account.
    token = keptCarried();
    if (!token) return;
    const { data } = await client.auth.getSession();
    if (data.session) return keepCarried(null);
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { error } = await client.auth.refreshSession({
        refresh_token: token,
      });
      // A token Supabase refused (ended, or already swapped) won't work
      // on a retry either: carry on signed out. Only no answer, or a
      // server error, is worth another try.
      const retry =
        !!error &&
        (error.name === "AuthRetryableFetchError" ||
          (error.status ?? 0) >= 500);
      if (!retry) return keepCarried(null);
    } catch {
      // No answer: try again shortly.
    }
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
  }
  // Still no answer: the token stays kept for the next visit.
}

/**
 * The corner drawn again keeps the avatar it had: coins and XP arrive as a
 * match's results open, when nothing should load or be decoded anew
 * (results-opens.spec.ts). syncAvatar changes it when it is another one.
 */
function keepAvatar(corner: HTMLElement, worn: HTMLElement | null) {
  const place = corner.querySelector<HTMLElement>(".account-avatar");
  if (!place || !worn) return;
  worn.dataset.champion = place.dataset.champion;
  place.replaceWith(worn);
}

/** A choice the server hasn't answered for by now is asked again. */
const WEAR_WAIT_MS = 12_000;
/** Loading the same account again leaves the title tiers and announcements
 *  alone for this long: they hardly change. */
const NOTICES_MS = 5 * 60_000;

export class AccountUI {
  /*
   * What the first screen shows is kept on this device as it changes
   * (profile-copy.ts): the setters below note each change, and the next
   * start draws the hub from that copy while the server's loads.
   */
  /**
   * What you wear and your choices on the way to the server
   * (wearing/wardrobe.ts): the six fields below show it.
   */
  readonly wardrobe = new Wardrobe({
    ask: (path, body, leaving) =>
      this.ask(path, body, false, { timeoutMs: WEAR_WAIT_MS, leaving }),
    changed: () => this.wornChanged(),
    progress: (progress) => {
      this.copyStore.answer(this.copyKey("/api/raids"), progress);
      this.raidRecordsAre(progress);
    },
    saved: () => {
      this.news.own("worn");
      // Other screens show you too (Ranks, Friends): they ask again.
      this.forgetCopies();
      const { saved } = this.wardrobe.economy;
      if (saved) this.copyStore.put(this.copyKey("/api/economy"), saved);
      this.rememberSoon();
    },
    say: (line) => this.hooks.notify(line, "error"),
  });
  /** The server says something of yours changed ("account-changed"). */
  readonly news = new AccountNews({
    refresh: (what) =>
      what === "account" ? this.refreshAccount() : this.refresh(),
    busy: () => this.wardrobe.busy,
  });
  get account() {
    return this.wardrobe.account.shown;
  }
  set account(value: Account | null) {
    this.wardrobe.account.saved = value;
    this.rememberSoon();
  }
  /**
   * The saved session has been checked: the profile loaded (or failed), or
   * this device's copy of it is shown while the fresh one loads
   * (`fromCopy`).
   */
  checked = false;
  /**
   * The profile on screen is this device's saved copy; the server's fresh
   * copy is still on its way (it replaces it, or is dropped on failure).
   */
  fromCopy = false;
  /** Equipped raid look (undefined until loaded). */
  get raidLook() {
    return this.wardrobe.look.shown;
  }
  set raidLook(value: RaidLoadout | undefined) {
    this.wardrobe.look.saved = value;
    this.rememberSoon();
  }
  #raidClears: Partial<Record<RaidBossId, number>> = {};
  /** Saved clears per boss: stars on your boss frame. */
  get raidClears() {
    return this.#raidClears;
  }
  set raidClears(value: Partial<Record<RaidBossId, number>>) {
    this.#raidClears = value;
    this.rememberSoon();
  }
  /** Coins, owned items, missions (undefined until loaded or before migration 010). */
  get economy() {
    return this.wardrobe.economy.shown;
  }
  set economy(value: Economy | undefined) {
    this.wardrobe.economy.saved = value;
    this.rememberSoon();
  }
  /** Coins left after a purchase; nothing else of the economy changed. */
  private balanceIs(balance: number) {
    const { saved } = this.wardrobe.economy;
    if (saved) this.economy = { ...saved, balance };
  }
  session: Session | null = null;
  /** Your library avatar (avatars.ts); null: none chosen (the default). */
  get avatar() {
    return this.wardrobe.avatar.shown;
  }
  set avatar(value: string | null) {
    this.wardrobe.avatar.saved = value;
    this.rememberSoon();
  }
  /**
   * Your dens (lobby-dens.ts): the one you stand in and those you bought.
   * Undefined until loaded (or before the dens' migration): the default.
   */
  get dens() {
    return this.wardrobe.dens.shown;
  }
  set dens(value: DenState | undefined) {
    this.wardrobe.dens.saved = value;
  }
  #savedFighter: string | null | undefined = undefined;
  /** The fighter the account has saved (undefined until asked, null: none). */
  private get savedFighter() {
    return this.#savedFighter;
  }
  private set savedFighter(value: string | null | undefined) {
    this.#savedFighter = value;
    this.rememberSoon();
  }
  private rememberTimer: ReturnType<typeof setTimeout> | undefined;
  /**
   * Keep the first screen's data on this device, shortly after it changes
   * (several fields change together). Never mid-load: a half-loaded profile
   * (a new account with the last one's coins, say) is not a copy.
   */
  private rememberSoon() {
    clearTimeout(this.rememberTimer);
    this.rememberTimer = setTimeout(() => this.rememberProfile(), 300);
  }
  private rememberProfile() {
    clearTimeout(this.rememberTimer);
    this.rememberTimer = undefined;
    const { account } = this;
    if (
      !account ||
      this.sessionLoad ||
      this.fromCopy ||
      this.session?.user.id !== account.id
    )
      return;
    keepProfileCopy({
      account,
      economy: this.economy,
      raidLook: this.raidLook,
      raidClears: this.#raidClears,
      spire: this.spireProgress,
      avatar: this.avatar,
      fighter:
        this.#savedFighter === undefined
          ? undefined
          : this.#savedFighter && Object.hasOwn(CHARACTERS, this.#savedFighter)
            ? (this.#savedFighter as CharacterId)
            : null,
    });
  }
  /** Show this device's copy of the profile while the fresh one loads. */
  private showCopy(copy: ProfileCopy) {
    this.fromCopy = true;
    this.wardrobe.account.saved = copy.account;
    this.wardrobe.economy.saved = copy.economy;
    this.wardrobe.look.saved = copy.raidLook;
    this.#raidClears = copy.raidClears;
    this.spireProgress = copy.spire;
    this.wardrobe.avatar.saved = copy.avatar;
    this.#savedFighter = copy.fighter;
    this.checked = true;
    this.renderNav();
    this.syncAvatar();
    if (copy.fighter) this.hooks.restoreFighter?.(copy.fighter);
  }
  /** The fresh profile couldn't load: nothing from the copy stays. */
  private dropCopy() {
    if (this.fromCopy) this.dropProfile();
  }
  private dropProfile() {
    this.fromCopy = false;
    this.wardrobe.forget();
    this.wardrobe.account.saved = null;
    this.wardrobe.economy.saved = undefined;
    this.wardrobe.look.saved = undefined;
    this.#raidClears = {};
    this.spireProgress = null;
    this.wardrobe.avatar.saved = null;
    this.#savedFighter = undefined;
  }
  /** The server refused this account: it is suspended (suspended-gate.ts). */
  suspended = false;
  /** Signed in with a guest pass, as the login says (no profile needed). */
  get guestSession() {
    return !!this.session?.user?.is_anonymous;
  }
  /** Counts this device's picks, so a slow answer never undoes a new one. */
  private fighterPicks = 0;
  private fighterTimer: ReturnType<typeof setTimeout> | undefined;
  private confirmedGuestLogout = false;
  generation = 0;
  /** The latest loadEconomy, by number. */
  private economyAsk = 0;
  /** When the title tiers and announcements were last asked for. */
  private noticesAt = 0;
  private sessionLoad:
    { accountId: string | null; promise: Promise<void> } | undefined;
  client = supabaseAuth(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY,
    storage,
    storageKey,
  );
  constructor(private hooks: Hooks) {
    this.renderNav();
    onCoinSale(() => this.renderNav());
    if (!this.client) {
      this.checked = true;
      hooks.onSession(null);
      return;
    }
    // The website shares this session (syncSharedSession): look every 30 s.
    if (sharedCookie)
      setInterval(() => void this.syncSharedSession().catch(() => {}), 30_000);
    this.client.auth.onAuthStateChange((event, session) => {
      setTimeout(() => {
        void this.setSession(session).then(() => {
          // A reset link opened in the app shows its own form first
          // (appEmailLink), and saving there raises this event again.
          if (event === "PASSWORD_RECOVERY" && !this.linkReset)
            this.showAuth("reset");
        });
      }, 0);
    });
    const client = this.client;
    void adoptCarried(client)
      .then(() => client.auth.getSession())
      .then(({ data }) => this.setSession(data.session));
    const returned = readAuthReturn(location.pathname, location.search);
    // An expired or reused link still returns here, with Supabase's error in
    // the hash; it can also land on the bare root when the redirect was not
    // accepted. Report the failure instead of claiming the email is confirmed.
    const failed = readAuthError(location.search, location.hash);
    if (returned || failed) {
      // Keep Supabase's own ?code= / #access_token; drop only our marker and
      // any error so a refresh doesn't announce the result again.
      history.replaceState(
        history.state,
        "",
        withoutAuthError(withoutAuthMarker(location.href)),
      );
      if (failed) hooks.notify(authErrorMessage(returned, failed));
    }
    // Email links that open the app (a browser gets auth/landing.ts).
    void listenForEmailLinks(
      (link) =>
        void appEmailLink(client.auth, link, {
          notify: hooks.notify,
          reset: (save) => {
            this.linkReset = save;
            this.showAuth("reset");
          },
        }),
    );
  }
  /** A reset link opened in the app: saves its new password (passwordReset). */
  private linkReset?: (password: string) => Promise<ResetResult>;
  setSession(session: Session | null, force = false): Promise<void> {
    // Sign-in returns a session and also raises SIGNED_IN. Share the pending
    // profile load instead of reconnecting twice before the profile arrives.
    const accountId = session?.user.id ?? null;
    if (!force && this.sessionLoad?.accountId === accountId) {
      this.session = session;
      if (session) this.hooks.onToken(session.access_token);
      return this.sessionLoad.promise;
    }
    const loading = { accountId, promise: this.loadSession(session, force) };
    this.sessionLoad = loading;
    const clear = () => {
      if (this.sessionLoad === loading) this.sessionLoad = undefined;
    };
    void loading.promise.then(clear, clear);
    return loading.promise;
  }
  private async loadSession(session: Session | null, force: boolean) {
    // Supabase re-announces the session on every background token refresh and
    // whenever the tab regains focus. For the same signed-in player nothing on
    // screen changes: keep the fresh token quietly instead of reloading the
    // profile, re-rendering the menu and reconnecting the game socket.
    if (
      session &&
      isQuietRefresh(
        this.session,
        session,
        // The suspended screen stays as it is too, with what is typed in it.
        !!this.account || this.suspended,
        force,
      )
    ) {
      this.session = session;
      this.hooks.onToken(session.access_token);
      return;
    }
    const version = ++this.generation;
    this.suspended = false;
    // A fresh load of the profile (a login, the server saying the account
    // changed, after an equip…) asks the server for everything again.
    this.forgetCopies();
    // Reloading the same player (after a purchase, an equip, a title change…)
    // keeps what's on screen until the fresh copy arrives. Clearing it first
    // made an open Shop say "Log in" and ask a signed-in player to sign in.
    // (A profile shown from this device's copy is not loaded yet: it loads
    // in full, as a new login does.)
    const samePlayer =
      !!session &&
      !!this.account &&
      !this.fromCopy &&
      session.user?.id === this.account.id;
    this.session = session;
    if (!samePlayer) {
      // A previous signed-out check says nothing about this new profile load.
      // Keep the gate in its loading state until this request has completed.
      this.checked = false;
      // Another player: the Shop and Wardrobe show nothing of the last one.
      this.fittingRoom?.close();
      this.fittingRoom = undefined;
      // Nor any other screen's last copy (each kept it for the next open).
      this.copyStore.forgetAll();
      this.profileShown = [];
      this.friendsListRaw = undefined;
      this.ranksBoardRaw = undefined;
      this.friendsBoardRaw = undefined;
      // Nor what they were putting on, or their pet (the Lobby's companion,
      // the Shop's Pets tab).
      this.wardrobe.forget();
      this.pets = null;
      this.petsProblem = "";
      this.raidProgress = null;
      this.raidFriends = null;
      this.profileData = { progress: null, raids: null, nameStatus: null };
      this.ranksData = { board: null, friends: null };
      this.friendsData = { list: null, recent: null };
      this.account = null;
      this.raidLook = undefined;
      this.raidClears = {};
      this.spireProgress = null;
      this.economy = undefined;
      this.savedFighter = undefined;
      this.dens = undefined;
      this.avatar = null;
      this.blocked = [];
      this.fromCopy = false;
      clearTimeout(this.fighterTimer);
      // Signed out: this device keeps no one's profile.
      if (!session) forgetProfileCopy();
      // Signed in: draw the hub from this device's copy at once (the fresh
      // profile below replaces it as it arrives).
      const copy = session ? readProfileCopy(session.user.id) : null;
      if (copy) this.showCopy(copy);
    }
    this.hooks.onSession(session?.access_token ?? null, session?.user.id);
    if (session && !samePlayer) this.hooks.onChange();
    let freshAccount = false;
    // A new sign-in: the loading screen also waits (briefly, capped:
    // startup-curtain.ts LOBBY_WAIT_MS) for the Lobby's panels to be ready
    // (warmLobby), from this first moment.
    let lobbyReady = () => {};
    let warming = false;
    if (session && !samePlayer)
      curtainWaitsFor(new Promise<void>((resolve) => (lobbyReady = resolve)));
    if (session) {
      try {
        if (!samePlayer) await waitForServer();
        if (version !== this.generation) return;
        const account = accountSchema.parse(await this.api("/api/account"));
        if (version !== this.generation) return;
        freshAccount = true;
        this.account = account;
        // The tiers administrators gave the titles they made (migration
        // 20261128060000): none before it, and never in the way.
        const again = samePlayer && Date.now() - this.noticesAt < NOTICES_MS;
        if (!again) {
          this.noticesAt = Date.now();
          void this.loadTitleTiers();
          // Announcements still running (migration 20261122120000); none
          // before it, and never in the way of signing in. New ones come to
          // an open game by themselves.
          void this.api("/api/announcements").then(
            (list) => this.hooks.announce?.(list),
            () => {},
          );
        }
        // Every Lobby panel's data and code, while the loading screen is
        // up (owner, 28 Nov): a tap on any of them opens it complete.
        if (!samePlayer) {
          warming = true;
          void this.warmLobby(account.id, version).finally(lobbyReady);
        }
        // A new login: start on the fighter this account last picked, on
        // whatever device, wearing their avatar. Both are part of the first
        // screen (waited for below, briefly), so it never opens on the
        // default fighter and swaps a moment later.
        const extras = samePlayer
          ? []
          : [
              this.loadSavedFighter(version),
              this.loadAvatar(version),
              this.loadDens(version),
              this.loadBlocked(version),
              this.loadTermsStanding(account.id, version),
            ];
        // Bought but not yet granted (the app closed, no network): sent
        // again now, never in the way of signing in.
        if (!samePlayer && !account.guest) {
          void recoverFounder(this.founderDeps());
          void recoverCoins(this.coinDeps());
        }
        // Are coin packs sold to this player? The balance's "+" says so.
        if (!samePlayer) void loadCoinPacks(this.coinDeps());
        // Raids, the Spire and the Shop are separate records: asked for
        // together, the profile (and the skins it wears) arrives in one
        // round trip instead of three in a row.
        // The pet you take along, too: it stands with your fighter in the
        // Lobby (lobby-pet.ts). Never a cached copy: the Shop's timers
        // count from its clock.
        const [raids, spire, economy, pets] = await Promise.allSettled([
          this.fetchCopy("/api/raids"),
          this.fetchCopy("/api/spire"),
          this.fetchCopy("/api/economy"),
          this.api("/api/pets"),
        ]);
        if (version !== this.generation) return;
        // Raid storage is optional until migration 007 is installed.
        if (raids.status === "fulfilled") {
          try {
            const progress = raids.value as RaidProgress;
            // Raids and the Wardrobe open with it at once (and ask again
            // only once it's old).
            this.raidRecordsAre(progress);
            noteSeenRewards(account.id, progress);
          } catch {
            /* An older server's record: no raid look. */
          }
        }
        // The Spire's climb, for the Lobby's Spire card (spire-nudge.ts).
        // Before the Spire's migration: no climb, no card.
        if (spire.status === "fulfilled" && spire.value)
          this.spireProgress = spire.value as SpireProgress;
        // The Shop needs migration 010.
        if (economy.status === "fulfilled")
          this.economy = economy.value as Economy;
        // Before the pets' migration, or offline: no pet (the Shop asks again).
        if (pets.status === "fulfilled") {
          this.pets = petStateOf(pets.value);
          this.petsAt = Date.now();
        }
        if (extras.length)
          await Promise.race([
            Promise.allSettled(extras),
            new Promise((resolve) => setTimeout(resolve, PROFILE_EXTRAS_MS)),
          ]);
        if (version !== this.generation) return;
        // An open Shop or Missions screen shows the fresh copy.
        this.fittingRoom?.refresh();
        this.missionsScreen?.refresh();
        this.journeyScreen?.refresh();
      } catch (error) {
        if (version !== this.generation) return;
        // Without the fresh account the saved copy goes too: the front door
        // offers to try again, as it always has. A refused login also
        // forgets it on this device.
        this.suspended = isSuspended(error);
        if (this.suspended) {
          // Also one suspended while playing, whose profile was loaded.
          this.dropProfile();
          forgetProfileCopy();
        } else if (!freshAccount) {
          this.dropCopy();
          const status = (error as { status?: number } | null)?.status;
          if (status === 401 || status === 403 || status === 404)
            forgetProfileCopy();
        }
        // The suspended screen says it itself.
        if (!this.suspended)
          this.hooks.notify(
            problemLine(
              error,
              "loading the account",
              t("welcome.auth.profileFailed"),
            ),
          );
      } finally {
        // No account (refused, offline, another sign-in began): nothing to
        // wait for.
        if (!warming) lobbyReady();
      }
    }
    this.fromCopy = false;
    this.checked = true;
    void this.warnNewGuest();
    if (this.account) {
      try {
        localStorage.setItem("arena-has-account", "yes");
      } catch {
        /* optional */
      }
    }
    this.renderNav();
    this.hooks.onChange();
    this.rememberSoon();
    if (this.account) this.preloadScreens();
  }
  private preloaded = false;
  /**
   * The Raids, Shop and Journey code and styles load on demand, not with the
   * game (it starts sooner). Loaded in quiet moments after sign-in, the
   * first open of each is as quick as the next: on a 4× slowed CPU the first
   * Raids open took about twice as long as the next (Nov 2026). Raids and
   * the Shop keep what loaded, so their first open is in the tap's moment
   * too (see loadShop).
   */
  private preloadScreens() {
    if (this.preloaded) return;
    this.preloaded = true;
    const loads: (() => Promise<unknown>)[] = [
      () => this.loadRaids(),
      () => this.loadShop(),
      () => this.loadJourney(),
    ];
    const next = () => {
      const load = loads.shift();
      if (!load) return;
      window.setTimeout(() => {
        // Not while a battle runs (it would compete): later.
        if (document.body.classList.contains("battle-active")) {
          loads.unshift(load);
          return next();
        }
        void idle(2000)
          .then(load)
          .catch(() => undefined)
          .finally(next);
      }, PRELOAD_GAP_MS);
    };
    next();
  }
  /**
   * The Lobby's panels, ready before the player taps one (owner, 28 Nov:
   * "no wait, not even a short second"). While the loading screen is up,
   * each panel's data is asked for at once, the way the panel itself asks
   * (the same copies: it then opens on them, and asks again behind them
   * only once they are old), and the code of the screens that load on
   * demand comes in, so preloadScreens has nothing left to do, with every
   * den's drawing (preloadDens), every font (warmFonts) and every fighter's
   * pictures (warmFighterPictures). Small JSON, code and fonts; then,
   * without the curtain waiting for them, every picture Raids shows,
   * downloaded and not decoded (warmRaidPictures, below). Never while a
   * battle runs (a room rejoined at startup): it waits for the battle to
   * end. Never fails.
   */
  private async warmLobby(accountId: string, version: number) {
    const fresh = () =>
      version === this.generation && this.account?.id === accountId;
    while (document.body.classList.contains("battle-active")) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (!fresh()) return;
    }
    if (!fresh()) return;
    this.preloaded = true;
    await Promise.allSettled([
      // The player card: records, raids, the name's status, the first page
      // of matches, and who of the players in it are friends.
      this.loadProfile(accountId),
      this.matchHistory({ kind: historyState().kind }),
      // Friends, and the Raids panel's friends from the same list.
      this.loadFriendList(accountId, FRIENDS_MAX_AGE_MS).then(() => {
        const list = this.friendsData.list;
        if (fresh() && list && !this.raidFriends)
          this.raidFriends = list.friends;
      }),
      // Ranks, both boards.
      this.loadRanks("everyone", accountId),
      this.loadRanks("friends", accountId),
      // Every den's drawing: the Lobby stands in one, and a den chosen in
      // the picker shows and moves at once.
      preloadDens(this.dens?.den),
      // Every font, so no screen draws its words in a stand-in first.
      warmFonts(),
      // The screens whose code loads on demand.
      this.raidHall ?? this.loadRaids(),
      this.shopCode ?? this.loadShop(),
      this.journeyCode ?? this.loadJourney(),
      // Every fighter in the skin it wears, for the Fighters screen and the
      // Wardrobe (the same copy of the economy the sign-in asks for).
      this.fetchCopy("/api/economy").then((economy) =>
        warmFighterPictures(
          (economy as Economy | null)?.looks ?? {},
          () => fresh() && !document.body.classList.contains("battle-active"),
        ),
      ),
    ]);
    // Every picture Raids shows (downloaded, not decoded:
    // warmRaidPictures): its bosses can be looked at from level 1. Behind the data and
    // code, and the curtain doesn't wait for them.
    if (fresh() && this.raidHall) void this.raidHall.warmRaidPictures();
  }
  async refresh() {
    await this.setSession(this.session, true);
  }
  /** Only the account itself (its name and titles), after a purchase whose
   *  answer said the rest. */
  private async refreshAccount() {
    const version = this.generation;
    try {
      const account = accountSchema.parse(await this.api("/api/account"));
      if (version !== this.generation) return;
      this.account = account;
      this.wornChanged();
    } catch (error) {
      // The next full load says it, if it still fails.
      console.warn("Couldn't load the account after a purchase", error);
    }
  }
  /** What you wear changed, here or on the server: every place shows it. */
  private wornChanged() {
    this.rememberSoon();
    this.syncAvatar();
    this.hooks.onChange();
    this.fittingRoom?.refresh();
    this.profileScreen?.refresh();
    this.journeyScreen?.refresh();
  }
  /**
   * The server's copies screens were shown, by account and path, with when
   * each was asked for (the request itself while it's on its way, so two
   * screens asking at once share it). Forgotten whenever they may have
   * changed: a request that changes something (any POST), the server saying
   * records changed (economy-changed → loadEconomy), another player.
   */
  private copyStore = new ServerCopies((path) => this.api(path));
  /**
   * GET `path`, or the copy asked for less than `maxAge` ms ago. An answer
   * the same as the last one is the same object (server-copies.ts): the
   * screen drawn from it draws nothing again.
   */
  fetchCopy(path: string, maxAge = COPY_MAX_AGE_MS): Promise<unknown> {
    return this.copyStore.get(this.copyKey(path), path, maxAge);
  }
  private copyKey(path: string) {
    return `${this.account?.id ?? ""} ${path}`;
  }
  /** The next screen asks the server again (its copies may be old). */
  forgetCopies() {
    this.copyStore.forget();
  }
  /**
   * With the shared cookie (tussletails.com), the website may refresh
   * the token or sign out while this tab is open: Supabase announces neither
   * to this origin. Take whatever the cookie holds now: a fresh token
   * quietly, another player (or none) as a real change.
   */
  async syncSharedSession() {
    if (!sharedCookie || !this.client || !this.checked) return;
    const client = this.client;
    const read = async () => (await client.auth.getSession()).data.session;
    const who = (s: Session | null) => s?.user.id ?? null;
    const now = await read();
    if (who(now) !== who(this.session)) {
      // Signed out, or someone else: only if a second look agrees.
      const sure = await confirmedRead(read, (a, b) => who(a) === who(b));
      if (sure === undefined || who(sure) === who(this.session)) return;
      return this.setSession(sure);
    }
    if (now && now.access_token !== this.session?.access_token) {
      this.session = now;
      this.hooks.onToken(now.access_token);
    }
  }
  async api(path: string, body?: unknown): Promise<unknown> {
    // Something changes on the server: every copy may be old now.
    return this.ask(path, body, body !== undefined);
  }
  /** Ask the server as this player. `changes`: what the screens keep may be
   * old after it (api()); without it their copies stay. */
  async ask(
    path: string,
    body?: unknown,
    changes = false,
    options?: AskOptions,
  ): Promise<unknown> {
    await this.syncSharedSession();
    if (changes) this.forgetCopies();
    return askApi(path, this.session?.access_token, body, options);
  }
  /**
   * The fighter saved with the account: shown here unless this device
   * picked another one while it was asked for. With none saved yet, the
   * fighter on screen is saved.
   */
  /** The players you blocked (migration 110), newest first. */
  blocked: BlockedPlayer[] = [];
  private async loadBlocked(version = this.generation) {
    try {
      const list = blockedListSchema.parse(await this.api("/api/blocks"));
      if (version === this.generation) this.blocked = list;
    } catch {
      // Before migration 110 nobody is blocked.
    }
    this.friendsScreen?.refresh();
  }
  isBlocked(id: string | null | undefined) {
    return !!id && this.blocked.some((b) => b.id === id);
  }
  /**
   * Block a player, after asking: they leave your friends, can't send you
   * requests or invites, and disappear from your Plaza. Resolves true once
   * blocked; throws the server's reason.
   */
  async block(id: string, name: string) {
    const sure = await askConfirm({
      kicker: t("welcome.block.kicker"),
      title: t("welcome.block.title", { name }),
      lines: [
        [t("welcome.block.friends"), t("welcome.block.friendsWhat")],
        [t("welcome.block.requests"), t("welcome.block.requestsWhat")],
        [t("welcome.block.plaza"), t("welcome.block.plazaWhat")],
      ],
      extra: `<p class="ui-note">${t("welcome.block.note")}</p>`,
      confirm: t("welcome.block.confirm"),
      cancel: t("welcome.cancel"),
      danger: true,
      confirmIcon: "block",
    });
    if (!sure) return false;
    await this.api("/api/blocks", { playerId: id, block: true });
    this.blocked = [{ id, name }, ...this.blocked.filter((b) => b.id !== id)];
    await this.afterBlockChange(id);
    return true;
  }
  async unblock(id: string) {
    await this.api("/api/blocks", { playerId: id, block: false });
    this.blocked = this.blocked.filter((b) => b.id !== id);
    await this.afterBlockChange(id);
  }
  private async afterBlockChange(id: string) {
    const account = this.account?.id;
    if (!account) return;
    const recent = this.friendsData.recent;
    if (recent && this.isBlocked(id))
      this.friendsData = {
        ...this.friendsData,
        recent: recent.map((p) =>
          p.id === id ? { ...p, relation: "none" } : p,
        ),
      };
    if (this.friendsScreen?.isOpen) await this.loadFriendList(account);
    this.friendsScreen?.refresh();
  }
  /** Your avatar, from the account (optional until its migration runs). */
  /** Your dens, part of the first Lobby (so it never opens in the default and swaps). */
  private async loadDens(version: number) {
    try {
      const dens = denStateOf(await this.api("/api/account/dens"));
      if (version !== this.generation) return;
      this.dens = dens;
      this.hooks.onChange();
    } catch {
      // Before the dens' migration: the default den.
    }
  }
  /**
   * Stand in a den you may use. It shows at once (owner, 9 Dec: switching
   * dens had a delay: the stage waited for the server's answer, a trip to
   * the server and on to the database). Refused or unreachable: back to
   * the den the server has, and the error is yours to show.
   */
  async chooseDen(den: DenId) {
    this.hooks.newItems?.looked([denItem(den)]);
    await this.wearOne({ kind: "den", den });
  }
  /** Buy a den for coins: the server sets the price and checks the balance. */
  async buyDen(den: DenId) {
    const account = this.account?.id;
    const result = (await this.api("/api/account/den/buy", { den })) as {
      balance?: unknown;
    };
    const dens = denStateOf(result);
    if (this.account?.id !== account) return dens;
    // Bought from its own tile: they have looked at it.
    this.hooks.newItems?.looked([denItem(den)], true);
    this.wardrobe.release("den");
    this.dens = dens;
    this.news.own("bought");
    if (typeof result.balance === "number") this.balanceIs(result.balance);
    this.hooks.bought?.();
    this.renderNav();
    this.hooks.onChange();
    return dens;
  }
  private async loadAvatar(version: number) {
    try {
      const { avatar } = (await this.api("/api/account/avatar")) as {
        avatar: unknown;
      };
      if (version !== this.generation) return;
      this.avatar = isAvatar(avatar) ? (avatar as string) : null;
      this.syncAvatar();
      this.profileScreen?.refresh();
      this.hooks.onChange();
    } catch {
      // The default shows.
    }
  }
  /**
   * Your own picture (13 and over, with an account): the photo made small
   * on this device (avatar-photo.ts), stored on the account, worn at once.
   */
  canUsePhoto() {
    return !!this.account && !this.account.guest && !saidUnderAge();
  }
  async uploadPhoto(file: File) {
    if (!this.canUsePhoto()) throw new Error(t("welcome.photo.needAccount"));
    const blob = await preparePhoto(file);
    // An avatar tapped just before goes first, so the photo stays on.
    await this.wardrobe.settle();
    await this.syncSharedSession();
    let avatar: unknown;
    try {
      const reply = await askApi(
        "/api/account/avatar-photo",
        this.session?.access_token,
        blob,
      );
      avatar = (reply as { avatar?: unknown } | null)?.avatar;
    } catch (error) {
      throw new Error(
        problemLine(error, "saving a picture", t("welcome.photo.saveFailed")),
      );
    }
    if (!isAvatar(avatar)) throw new Error(t("welcome.photo.saveFailed"));
    this.wardrobe.release("avatar");
    this.avatar = avatar as string;
    this.news.own("worn");
    this.syncAvatar();
    this.hooks.onChange();
  }
  /** Report another player's picture (three reporters hide it). */
  async reportPhoto(photoId: string) {
    return (await this.api("/api/avatar-photo/report", { photo: photoId })) as {
      hidden?: boolean;
    };
  }
  /** Wear a library avatar: saved on the account, seen everywhere at once. */
  async chooseAvatar(id: string) {
    if (!AVATAR_BY_ID.has(id)) throw new Error(t("welcome.avatar.pick"));
    await this.wearOne({ kind: "avatar", avatar: id });
  }
  /**
   * Put one thing on: it shows at once. Resolves once the server has it, or
   * a newer choice took its place; rejects when the server refused, and
   * what is truly worn shows again. `now`: a button that waits for the
   * answer (a reward's Equip), not a tap in a row of them.
   */
  private async wearOne(piece: WearPiece, now = false) {
    const [refused] = await this.wardrobe.wear([piece], { now });
    if (refused) throw refused.error;
  }
  private async loadSavedFighter(version: number) {
    const picks = this.fighterPicks;
    let fighter: unknown;
    try {
      ({ fighter } = (await this.api("/api/account/fighter")) as {
        fighter: unknown;
      });
    } catch {
      return; // Optional until migration 108 is installed.
    }
    if (version !== this.generation) return;
    if (typeof fighter === "string" && Object.hasOwn(CHARACTERS, fighter)) {
      this.savedFighter = fighter;
      // A pick made meanwhile is already on its way to the account.
      if (picks === this.fighterPicks)
        this.hooks.restoreFighter?.(fighter as CharacterId);
      return;
    }
    this.savedFighter = null;
    const current = this.hooks.selectedCharacter?.();
    if (current) this.saveFighter(current);
  }
  /** Keep a fighter you picked with your account (once you stop browsing). */
  saveFighter(id: CharacterId) {
    this.fighterPicks++;
    if (!this.account || !this.session) return;
    clearTimeout(this.fighterTimer);
    if (id === this.savedFighter) return;
    const version = this.generation;
    this.fighterTimer = setTimeout(() => {
      if (version !== this.generation || id === this.savedFighter) return;
      this.api("/api/account/fighter", { fighter: id }).then(
        () => {
          if (version === this.generation) this.savedFighter = id;
        },
        () => {
          /* Kept on this device; the next pick tries again. */
        },
      );
    }, 800);
  }
  ensurePlayer() {
    if (!this.account) {
      this.showAuth("login");
      return false;
    }
    return true;
  }
  /** Refresh frame/skin/fighter together without rebuilding an unchanged avatar. */
  syncAvatar() {
    const avatar = document.querySelector<HTMLElement>(
      "#account-profile .account-avatar",
    );
    if (!avatar || !this.account) return;
    // You, as everyone sees you: your avatar in your frame, whatever
    // fighter you play (docs/hidden-picks.md, "Avatars").
    const key = JSON.stringify([
      this.avatar,
      this.raidLook?.frame ?? null,
      frameStars(this.raidLook?.frame, this.raidClears),
    ]);
    if (avatar.dataset.avatarLook === key) return;
    avatar.innerHTML = identityPortrait({
      avatar: this.avatar,
      raidLook: this.raidLook,
      raidClears: this.raidClears,
    });
    avatar.dataset.avatarLook = key;
  }
  /** The tiers of admin-made titles, for every place a title shows
   *  (title-tier.ts); the corner is drawn again once they are here. */
  async loadTitleTiers() {
    try {
      setStoredTitleTiers(await this.api("/api/title-tiers"));
      this.renderNav();
    } catch {
      // An older server, or offline: admin-made titles stay Common.
    }
    try {
      // The catalogue's colours, for reward previews (title-colors.ts).
      setTitleColors(await this.api("/api/title-colors"));
    } catch {
      // An older server, or offline: previews use the default title gold.
    }
  }
  renderNav() {
    const root = element("account-nav");
    if (!root) return;
    // The player card: picture, rank, name, level and the bar to the next
    // one. No title (owner, 4 Dec): the Profile and the Plaza show it, and the name
    // has the room.
    const marked = hasWayMark(document.getElementById("account-profile")),
      worn = root.querySelector<HTMLElement>(".account-avatar");
    root.innerHTML = this.account
      ? `${balanceButtons(this.economy)}<button class="quiet" id="account-profile"><span class="account-avatar" data-champion="${this.hooks.selectedCharacter?.() ?? "voltkit"}" aria-hidden="true"></span>${cardRankMarkup()}<span class="account-name">${escape(this.account.displayName)}</span>${this.economy?.journey ? `<small class="nav-level">${t("welcome.nav.level", { level: playerLevel(this.economy.journey.xp).level })}</small><span class="nav-xp" aria-hidden="true"><i style="width:${Math.round(playerLevel(this.economy.journey.xp).percent)}%"></i></span>` : ""}</button>${this.account.isAdmin ? `<button class="quiet" id="account-admin" aria-label="Admin" title="Admin">${iconLabel("admin", "Admin")}</button>` : ""}<button class="quiet" id="account-logout" aria-label="${t("welcome.nav.logout")}" title="${t("welcome.nav.logout")}">${iconLabel("leave", t("welcome.nav.logout"))}</button>`
      : `<button class="quiet" id="account-login">${iconLabel("enter", t("welcome.auth.login"))}</button><button class="secondary" id="account-signup">${iconLabel("add-friend", t("welcome.nav.signup"))}</button>`;
    keepAvatar(root, worn);
    this.syncAvatar();
    this.markNewTitles(marked);
    if (this.account) {
      // A second tap on the card or the coins closes the screen it opened,
      // as the rail's icons and the den icon close theirs. The coins close
      // only the Shop: on the Wardrobe they switch to the Shop.
      element("account-profile").onclick = () => {
        if (this.profileScreen?.isOpen) this.profileScreen.close();
        else void this.showProfile();
      };
      element("account-coins").onclick = () => {
        if (this.fittingRoom?.isOpen && this.fittingRoom.view.mode === "shop")
          this.fittingRoom.close();
        else void this.showShop();
      };
      const add = document.getElementById("account-coins-add");
      if (add) add.onclick = () => this.openCoins();
      element("account-logout").onclick = () => void this.logOut();
      if (this.account.isAdmin)
        element("account-admin").onclick = () => void this.showAdmin();
    } else {
      element("account-login").onclick = () => this.showAuth("login");
      element("account-signup").onclick = () => this.showAuth("signup");
    }
  }
  /** The player card's quiet mark: a title not looked at yet. `still`: the
   * card had it before it was drawn again. */
  private markNewTitles(still = false) {
    const card = document.getElementById("account-profile");
    const ids = [...(this.hooks.newItems?.ids() ?? [])];
    if (card)
      showWayMark(
        card,
        ids.some((id) => itemPlace(id)?.picker === "titles"),
        still,
      );
  }
  /** New titles this copy of the account was asked again for. */
  private titlesAskedFor = new Set<string>();
  /** The NEW titles changed: the card, and the Profile if it is open. A
   * title this copy of the account doesn't have yet is asked for, once. */
  refreshNewTitles() {
    this.markNewTitles();
    this.profileScreen?.refresh();
    if (!this.account) return;
    const known = new Set(this.account.ownedTitles.map((x) => titleItem(x.id)));
    const missing = [...(this.hooks.newItems?.ids() ?? [])].filter(
      (id) =>
        itemPlace(id)?.picker === "titles" &&
        !known.has(id) &&
        !this.titlesAskedFor.has(id),
    );
    if (!missing.length) return;
    for (const id of missing) this.titlesAskedFor.add(id);
    // Offline: the title is there at the next sign-in or refresh.
    void this.refresh().catch(() => {});
  }
  /**
   * Log out on this device (the header's button, the title screen's Switch
   * account). A guest is warned first: their pass can't be recovered.
   */
  async logOut() {
    if (this.account?.guest && !this.confirmedGuestLogout) {
      this.hooks.openDialog(
        `<div class="eyebrow">${t("welcome.guestLogout.kicker")}</div><h2>${t("welcome.guestLogout.title")}</h2><p>${t("welcome.guestLogout.text")}</p><div class="dialog-actions is-even"><button class="primary" id="guest-save">${iconLabel("save", t("welcome.guestLogout.save"))}</button><button class="secondary is-danger" id="guest-leave">${iconLabel("leave", t("welcome.guestLogout.leave"))}</button></div>`,
      );
      element("guest-save").onclick = () => void this.showProfile();
      element("guest-leave").onclick = () => {
        this.confirmedGuestLogout = true;
        element<HTMLDialogElement>("dialog").close();
        void this.logOut();
      };
      return;
    }
    this.confirmedGuestLogout = false;
    await this.signOutHere();
  }
  /** Whether the Terms still have to be agreed to (terms-agreement.ts). */
  private async loadTermsStanding(id: string, version: number) {
    await askTermsStanding(id, (path) => this.api(path));
    // The front door stands waiting for this word when it comes after the
    // rest of the profile.
    if (version === this.generation && this.checked) this.hooks.onChange();
  }
  /** The front door's Terms panel: your yes, kept with the account. */
  async agreeToTerms() {
    if (this.account)
      await agreeToTerms(this.account.id, (path, body) => this.api(path, body));
  }
  /** Your avatar in your frame, as the header shows it (title screen). */
  identityPicture() {
    return identityPortrait({
      avatar: this.avatar,
      raidLook: this.raidLook,
      raidClears: this.raidClears,
    });
  }
  /** Your level, once the profile is in. */
  get level() {
    return this.economy?.journey
      ? playerLevel(this.economy.journey.xp).level
      : null;
  }
  /** How this account signs in: "apple", "google", "email" or "guest". */
  get signInMethod() {
    if (this.account?.guest) return "guest";
    const provider = (
      this.session?.user?.app_metadata as { provider?: unknown } | undefined
    )?.provider;
    return typeof provider === "string" ? provider : "email";
  }
  /**
   * Sign in with Apple in the iPhone app: Apple's own sheet, then Supabase
   * with its identity token. The server then trades Apple's one-time code
   * for a refresh token, so deleting the account can revoke it.
   */
  private async signInWithAppleApp(message: HTMLElement) {
    if (!this.client) return;
    if (!(await confirmAge(this.hooks.notify))) return;
    message.textContent = "";
    try {
      const apple = await signInWithAppleNatively();
      if (!apple) return;
      message.textContent = t("welcome.auth.signingIn");
      remember(true);
      const { data, error } = await this.client.auth.signInWithIdToken({
        provider: "apple",
        token: apple.identityToken,
        nonce: apple.nonce,
      });
      if (error) throw error;
      // Apple shares the name only on the first sign-in, and not in the
      // token: keep it for the profile (migration 001 reads full_name).
      if (apple.fullName)
        await this.client.auth
          .updateUser({ data: { full_name: apple.fullName } })
          .catch(() => undefined);
      await this.setSession(data.session);
      element<HTMLDialogElement>("dialog").close();
      void this.api("/api/account/apple", {
        code: apple.authorizationCode,
      }).catch((reason) =>
        console.warn("[apple] couldn't keep the sign-in token", reason),
      );
    } catch (error) {
      message.textContent = authLine(
        error,
        "signing in with Apple",
        t("welcome.auth.appleFailed"),
      );
    }
  }
  /**
   * Sign in with Google in the Android app: Android's account sheet, then
   * Supabase with Google's identity token.
   */
  private async signInWithGoogleApp(message: HTMLElement) {
    if (!this.client) return;
    // It can make a new account: the age question first (age-gate.ts).
    if (!(await confirmAge(this.hooks.notify))) return;
    message.textContent = "";
    try {
      const google = await signInWithGoogleNatively();
      if (!google) return;
      message.textContent = t("welcome.auth.signingIn");
      remember(true);
      const { data, error } = await this.client.auth.signInWithIdToken({
        provider: "google",
        token: google.identityToken,
        nonce: google.nonce,
      });
      if (error) throw error;
      await this.setSession(data.session);
      element<HTMLDialogElement>("dialog").close();
    } catch (error) {
      message.textContent = authLine(
        error,
        "signing in with Google",
        t("welcome.auth.googleFailed"),
      );
    }
  }
  /**
   * Sign out on this device: leave rooms and worlds, forget the session.
   * After an account deletion the login is already gone, so Supabase's own
   * sign-out may complain; the session is forgotten either way.
   */
  private async signOutHere(afterDelete = false) {
    // What was just put on is saved while this player can still ask.
    await this.wardrobe.settle();
    await this.hooks.beforeSignOut();
    const result = await this.client?.auth.signOut({ scope: "local" });
    if (result?.error && !afterDelete) {
      this.hooks.notify(authLine(result.error, "signing out"));
      return;
    }
    storage.removeItem(storageKey);
    resetFounder();
    resetCoinPacks();
    await this.setSession(null);
  }
  /**
   * Delete the account that is signed in, for good: the server deletes the
   * login and everything that's yours (and revokes Sign in with Apple when
   * it kept the app's token). `told`: the purchases the player was told go
   * with it; the server refuses when it knows of more (untoldPurchases).
   */
  async deleteAccount(told: AccountPurchases) {
    const apple = !!this.session?.user.identities?.some(
      (i) => i.provider === "apple",
    );
    const reply = (await this.api("/api/account/delete", {
      confirm: true,
      purchasesLost: told.founder || undefined,
      coinsLost: told.coins,
    })) as { appleRevoked?: boolean };
    this.confirmedGuestLogout = false;
    await this.signOutHere(true);
    this.hooks.notify(
      reply.appleRevoked
        ? "Your account and its data are deleted, and Sign in with Apple is disconnected. Thanks for playing."
        : apple
          ? "Your account and its data are deleted. To also disconnect Sign in with Apple, open your Apple Account settings, Sign in with Apple, and remove TussleTails."
          : "Your account and its data are deleted. Thanks for playing.",
    );
  }
  showAuth(mode: "login" | "signup" | "forgot" | "reset") {
    const copy = {
      login: [t("welcome.auth.login.title"), t("welcome.auth.login.lead")],
      signup: [t("welcome.auth.signup.title"), t("welcome.auth.signup.lead")],
      forgot: [t("welcome.auth.forgot.title"), t("welcome.auth.forgot.lead")],
      reset: [t("welcome.auth.reset.title"), t("welcome.auth.reset.lead")],
    }[mode];
    const field = (label: string, input: string) =>
      `<label class="auth-field"><span>${label}</span>${input}</label>`;
    const tabs =
      mode === "login" || mode === "signup"
        ? `<div class="auth-tabs" role="tablist" aria-label="${t("welcome.auth.tabs")}">${(["login", "signup"] as const).map((m) => `<button type="button" role="tab" data-auth-tab="${m}" aria-selected="${m === mode}">${m === "login" ? t("welcome.auth.login") : t("welcome.auth.signup")}</button>`).join("")}</div>`
        : "";
    const fields = [
      mode === "signup"
        ? field(
            t("welcome.auth.displayName"),
            `<input name="displayName" maxlength="20" required autocomplete="nickname" placeholder="${t("welcome.auth.displayName.placeholder")}">`,
          )
        : "",
      mode !== "reset"
        ? field(
            t("welcome.auth.email"),
            `<input name="email" type="email" required autocomplete="email" placeholder="${t("welcome.auth.email.placeholder")}">`,
          )
        : "",
      mode !== "forgot"
        ? passwordField(
            mode === "reset"
              ? t("welcome.auth.newPassword")
              : t("welcome.auth.password"),
            "password",
            `${mode === "login" ? "" : 'minlength="8"'} maxlength="128" required autocomplete="${mode === "login" ? "current-password" : "new-password"}" placeholder="${mode === "login" ? "" : t("welcome.auth.password.placeholder")}"`,
          )
        : "",
      mode === "signup" || mode === "reset"
        ? passwordField(
            t("welcome.auth.confirmPassword"),
            "confirmPassword",
            `minlength="8" maxlength="128" required autocomplete="new-password" placeholder="${t("welcome.auth.confirmPassword.placeholder")}"`,
          )
        : "",
    ].join("");
    const extras =
      mode === "login"
        ? `<div class="auth-row"><label class="auth-check"><input id="auth-remember" type="checkbox"><span>${t("welcome.auth.remember")}</span></label><button type="button" class="auth-link" id="auth-forgot">${t("welcome.auth.forgot")}</button></div>`
        : "";
    const submitLabel = {
      login: t("welcome.auth.login"),
      signup: t("welcome.auth.signup"),
      forgot: t("welcome.auth.forgot.submit"),
      reset: t("welcome.auth.reset.submit"),
    }[mode];
    const guest =
      (mode === "login" || mode === "signup") && this.client
        ? `<div class="auth-divider"><span>${t("welcome.auth.or")}</span></div><form id="guest-form" class="auth-guest"><input name="nickname" maxlength="20" placeholder="${t("welcome.auth.guest.placeholder")}" autocomplete="nickname" aria-label="${t("welcome.auth.guest.aria")}"><button class="auth-secondary" type="submit">${t("welcome.auth.guest")}</button></form><p class="auth-note">${t("welcome.auth.guest.note")}</p>`
        : "";
    const back =
      mode === "forgot" || mode === "reset"
        ? `<button type="button" class="auth-link auth-back" id="auth-switch">${t("welcome.auth.back")}</button>`
        : "";
    // Apple devices show the Apple button; others keep it behind a small
    // link (packages/shared/src/apple-device.ts), for players who made their
    // account on an iPhone.
    // The Android app has Google's button in its place (native-app/
    // app-platform.ts).
    const appleOffered =
      APPLE_SIGN_IN &&
      appleSignInHere(nativePlatform()) &&
      (mode === "login" || mode === "signup");
    const appleAtOnce =
      appleOffered &&
      showAppleSignInAtOnce(browserDeviceHints(nativePlatform()));
    const appleMarkup = appleOffered
      ? `${appleAtOnce ? "" : `<button id="auth-apple-reveal" class="auth-link auth-apple-reveal" type="button" aria-controls="auth-apple" aria-expanded="false">${t("welcome.auth.appleReveal")}</button>`}<button id="auth-apple" class="auth-secondary auth-apple" type="button" ${appleAtOnce ? "" : "hidden"} ${!this.client ? "disabled" : ""}>${APPLE_LOGO}<span>${t("welcome.auth.apple")}</span></button>`
      : "";
    const googleOffered =
      googleSignInHere(nativePlatform(), GOOGLE_CLIENT_ID) &&
      (mode === "login" || mode === "signup");
    const html = `<section class="auth-panel" data-mode="${mode}"><div class="auth-head"><span class="auth-crest" aria-hidden="true"><svg viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M32 2 42 21 62 32 43 43 32 62 21 43 2 32 21 21Zm0 14L16 32l16 16 16-16Z"/></svg></span><div class="auth-title">${copy[0]}</div><p>${copy[1]}</p></div>${tabs}${!this.client ? `<p class="auth-warning">${t("welcome.auth.unavailable")}</p>` : ""}<form id="auth-form" class="auth-form">${fields}${extras}<button class="auth-submit" type="submit" ${!this.client ? "disabled" : ""}>${submitLabel}</button>${appleMarkup}${googleOffered ? googleButton(!!this.client) : ""}<p id="auth-message" class="auth-message" role="status"></p></form>${guest}${back}<p class="auth-legal"><a href="${PRIVACY_URL}" target="_blank" rel="noopener">${t("settings.privacy")}</a></p></section>`;
    // On the welcome screen the panel sits in the page; elsewhere in a dialog.
    const host = document.getElementById("gate-auth");
    if (host) {
      host.innerHTML = html;
      // The welcome screen's art follows the form's height (themes/poster/
      // onboarding.css: Voltkit stays clear of the heading above it).
      host.parentElement?.setAttribute("data-auth-mode", mode);
      // A reset link's form can't come back after the reload a language
      // change makes (language/change.ts): no field beside it.
      const language = document.getElementById(LANGUAGE_FIELD_ID);
      if (language) language.hidden = mode === "reset";
    } else this.hooks.openDialog(html);
    document
      .querySelectorAll<HTMLButtonElement>("[data-auth-tab]")
      .forEach((tab) => {
        tab.onclick = () =>
          this.showAuth(tab.dataset.authTab as "login" | "signup");
      });
    document
      .getElementById("auth-switch")
      ?.addEventListener("click", () => this.showAuth("login"));
    if (mode === "login") {
      element("auth-forgot").onclick = () => this.showAuth("forgot");
      element<HTMLInputElement>("auth-remember").checked = sharedCookie
        ? sharedCookie.remembered()
        : localStorage.getItem("parena-remember") === "yes";
    }
    const form = element<HTMLFormElement>("auth-form");
    const message = element("auth-message");
    const submit = formSubmitButton(form);
    const site = import.meta.env.VITE_SITE_URL || location.origin;
    // Each password box has its own eye toggle.
    form
      .querySelectorAll<HTMLButtonElement>(".password-toggle")
      .forEach((toggle) => {
        toggle.onclick = () => {
          const field = toggle.parentElement!.querySelector("input")!;
          const show = field.type === "password";
          field.type = show ? "text" : "password";
          toggle.innerHTML = show ? EYE_OFF : EYE;
          toggle.setAttribute("aria-pressed", String(show));
          toggle.setAttribute(
            "aria-label",
            show
              ? t("welcome.auth.hidePassword")
              : t("welcome.auth.showPassword"),
          );
          toggle.title = show
            ? t("welcome.auth.hidePassword")
            : t("welcome.auth.showPassword");
          field.focus();
        };
      });
    // On the website, Apple sign-in leaves for Apple's page and comes back
    // signed in.
    const signInWithApple = async () => {
      if (!this.client) return;
      // It can make a new account: the age question first (age-gate.ts).
      if (!(await confirmAge(this.hooks.notify))) return;
      remember(
        mode === "login" && element<HTMLInputElement>("auth-remember").checked,
      );
      const { error } = await this.client.auth.signInWithOAuth({
        provider: "apple",
        options: { redirectTo: authRedirectUrl(site, "auth-callback") },
      });
      if (error)
        message.textContent = authLine(
          error,
          "signing in with Apple",
          t("welcome.auth.appleFailed"),
        );
    };
    if (appleOffered) {
      const appleButton = element<HTMLButtonElement>("auth-apple");
      appleButton.onclick = () =>
        void (isNativeApp()
          ? this.signInWithAppleApp(message)
          : signInWithApple());
      const reveal = document.getElementById("auth-apple-reveal");
      if (reveal)
        reveal.onclick = () => {
          rememberAppleChoice();
          appleButton.hidden = false;
          reveal.remove();
          appleButton.focus();
        };
    }
    if (googleOffered)
      element("auth-google").onclick = () =>
        void this.signInWithGoogleApp(message);
    const guestForm = element<HTMLFormElement>("guest-form");
    if (guestForm)
      guestForm.onsubmit = async (event) => {
        event.preventDefault();
        if (!this.client) return;
        const button = formSubmitButton(guestForm);
        const nickname = String(
          new FormData(guestForm).get("nickname") ?? "",
        ).trim();
        if (nickname && !nameAllowed(nickname)) {
          message.textContent = nameNotAllowed();
          return;
        }
        if (!(await confirmAge(this.hooks.notify))) return;
        button.disabled = true;
        message.textContent = t("welcome.auth.guest.wait");
        // Keep the guest login on this device: it can't be recovered later.
        remember(true);
        const { data, error } = await this.client.auth.signInAnonymously(
          nickname ? { options: { data: { display_name: nickname } } } : {},
        );
        button.disabled = false;
        if (error) {
          message.textContent = authLine(error, "starting as a guest");
          return;
        }
        if (data.session) oweGuestWarning(data.session.user.id);
        await this.setSession(data.session);
        element<HTMLDialogElement>("dialog").close();
      };
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (!this.client) return;
      const fields = new FormData(form),
        email = String(fields.get("email") ?? "").trim(),
        password = String(fields.get("password") ?? "");
      const resendSignup = () =>
        this.client!.auth.resend({
          type: "signup",
          email,
          options: {
            emailRedirectTo: authRedirectUrl(site, "email-confirmed"),
          },
        });
      if (
        (mode === "signup" || mode === "reset") &&
        password !== fields.get("confirmPassword")
      ) {
        message.textContent = t("welcome.auth.mismatch");
        return;
      }
      // The database would quietly name them "Trainer": say so first.
      if (
        mode === "signup" &&
        !nameAllowed(String(fields.get("displayName") ?? ""))
      ) {
        message.textContent = nameNotAllowed();
        return;
      }
      // A new account: the neutral age question first (age-gate.ts).
      if (mode === "signup" && !(await confirmAge(this.hooks.notify))) return;
      submit.disabled = true;
      message.textContent = t("welcome.auth.wait");
      try {
        if (mode === "login") {
          remember(element<HTMLInputElement>("auth-remember").checked);
          const result = await this.client.auth.signInWithPassword({
            email,
            password,
          });
          if (result.error) throw result.error;
          await this.setSession(result.data.session);
          element<HTMLDialogElement>("dialog").close();
        }
        if (mode === "signup") {
          remember(false);
          const result = await this.client.auth.signUp({
            email,
            password,
            options: {
              data: {
                display_name: String(fields.get("displayName") ?? "").trim(),
              },
              emailRedirectTo: authRedirectUrl(site, "email-confirmed"),
            },
          });
          if (result.error) throw result.error;
          if (result.data.session)
            message.textContent = t("welcome.auth.created");
          else {
            message.textContent = "";
            await this.emailSent("signup", email, resendSignup);
            this.showAuthWith("login", email);
          }
        }
        if (mode === "forgot") {
          const result = await this.client.auth.resetPasswordForEmail(email, {
            redirectTo: authRedirectUrl(site, "reset-password"),
          });
          if (result.error) throw result.error;
          message.textContent = "";
          await this.emailSent("reset", email, () =>
            this.client!.auth.resetPasswordForEmail(email, {
              redirectTo: authRedirectUrl(site, "reset-password"),
            }),
          );
          this.showAuthWith("login", email);
        }
        if (mode === "reset") await this.saveNewPassword(password, message);
      } catch (error) {
        // Not confirmed yet: the popup says where the link went, and can
        // send it again.
        if (
          mode === "login" &&
          (error as { code?: string }).code === "email_not_confirmed"
        ) {
          message.textContent = "";
          await this.emailSent("unconfirmed", email, resendSignup, false);
          return;
        }
        message.textContent = authLine(error, `the ${mode} form`);
      } finally {
        submit.disabled = false;
      }
    };
  }
  /** The auth form in `mode`, its email box filled in. */
  private showAuthWith(mode: "login", email: string) {
    this.showAuth(mode);
    const box =
      element<HTMLFormElement>("auth-form")?.elements.namedItem("email");
    if (box instanceof HTMLInputElement) box.value = email;
  }
  /**
   * "Check your email" (auth/email-sent.ts) after a step that sent a link,
   * or (`sent` false) when a log-in finds the address not confirmed.
   */
  private async emailSent(
    kind: EmailSentKind,
    email: string,
    resend: () => Promise<{ error: { message: string } | null }>,
    sent = true,
  ) {
    if (sent) noteEmailSent(email);
    await showEmailSent({
      kind,
      email,
      resend: async () => {
        const { error } = await resend();
        return error
          ? authLine(error, "sending an email again", t("welcome.sent.failed"))
          : undefined;
      },
    });
  }
  /**
   * The reset form's save: a reset link opened in the app saves through
   * its token (linkReset); an older link's session is already here.
   */
  private async saveNewPassword(password: string, message: HTMLElement) {
    if (!this.linkReset) {
      if (!this.session)
        throw new ApiProblem(t("welcome.auth.reset.needLink"), true);
      const result = await this.client!.auth.updateUser({ password });
      if (result.error) throw result.error;
    } else {
      const result = await this.linkReset(password);
      if (result === "expired") this.linkReset = undefined;
      if (result === "expired")
        throw new ApiProblem(t("welcome.link.expired.text"), true);
      if (result === "failed")
        throw new ApiProblem(t("welcome.link.failed.text"), true);
      if (result !== "done") throw new ApiProblem(result.message, true);
      this.linkReset = undefined;
    }
    message.textContent = t("welcome.auth.reset.done");
  }
  /** The open Raids panel, if any (UI remodel step 5). */
  private raidScreen?: RaidScreen;
  /** The PLAY tab Raids was opened from (Back goes to it). */
  private raidPlayTab: "solo" | "party" = "solo";
  /** Your raid records, for every screen that shows them: Raids, Journey
   *  and the Wardrobe (earned boss rewards, frame stars). */
  private raidProgress: RaidProgress | null = null;
  /** The server's raid records, and what they say you wear and have won.
   *  The one way to set them, so no screen is left with older ones: a load
   *  waits for all it asked for, and by then a save may have been answered. */
  private raidRecordsAre(loaded: RaidProgress) {
    const latest = this.copyStore.latest(this.copyKey("/api/raids"));
    const progress = (latest as RaidProgress | undefined) ?? loaded;
    this.raidProgress = progress;
    this.raidLook = raidLookOf(progress);
    this.raidClears = bossClears(progress);
  }
  /** The bosses open to you, or undefined while that isn't known. */
  get openBosses() {
    return openBosses(this.raidProgress);
  }
  /** Your bosses beaten as the story's Keepers (empty until known). */
  get storyBosses() {
    return this.raidProgress?.doors?.story ?? [];
  }
  /** What just changed may have opened a boss: ask, while any is shut. */
  private async loadDoors() {
    const open = this.openBosses;
    if (!open || open.length === RAID_BOSS_ORDER.length) return;
    const version = this.generation;
    try {
      const progress = (await this.fetchCopy("/api/raids")) as RaidProgress;
      if (version !== this.generation) return;
      this.raidRecordsAre(progress);
      this.hooks.onChange();
    } catch {
      /* Offline: the next change asks again. */
    }
  }
  private raidProblem = "";
  private raidLoading = false;
  private raidFriends: Friend[] | null = null;
  private spireProgress: SpireProgress | null = null;
  /** The account's Spire climb, once loaded (null: unknown). */
  get spire() {
    return this.spireProgress;
  }
  /** A climb's floor was saved: known here before the record is read again. */
  noteSpireFloor(floor: number) {
    const s = this.spireProgress;
    if (!s || floor <= s.highestFloor) return;
    this.spireProgress = { ...s, highestFloor: floor };
    this.hooks.onChange();
  }
  /** The same for the weekly challenge's floors (spire/weekly/record.ts). */
  noteSpireWeek(weekly: SpireWeeklyProgress) {
    if (this.spireProgress)
      this.spireProgress = { ...this.spireProgress, weekly };
  }
  /** The Spire page is showing: its open zones are seen (spire-nudge.ts). */
  private noteSpireSeen() {
    if (markSpireSeen(this.account?.id, spireSeenKeys(this.spireProgress)))
      this.hooks.onChange();
  }
  /**
   * Raids: the boss list and a boss's page, a panel inside the Lobby. It
   * opens at once with what is known, then shows the server's fresh copy of
   * your raid records and your friends.
   */
  private raidHall?: typeof import("./screens/raid-hall");
  /** The Raids screen's code, loaded ahead (leaving a raid room). */
  loadRaids() {
    return import("./screens/raid-hall").then((module) => {
      this.raidHall = module;
      return module;
    });
  }
  /**
   * `instant`: back from a fight to the screen it started from; it is drawn
   * in place, with the Lobby, rather than sliding in over it.
   */
  async showRaids(
    boss?: RaidBossId,
    tab?: RaidTab,
    spire?: SpireTab,
    /** The PLAY tab it came from: the page's Solo | Party starts there. */
    play?: "solo" | "party",
    instant = false,
  ) {
    if (!this.ensurePlayer()) return;
    this.toLobbyScreen();
    const accountId = this.account?.id;
    // The raid screens' code and styles load the first time they open, not
    // with the game (a phone starts faster). Once loaded (or loaded ahead by
    // loadRaids), the screen opens in this same moment.
    const { openRaids } = this.raidHall ?? (await this.loadRaids());
    if (this.account?.id !== accountId) return;
    if (this.raidScreen?.isOpen) {
      if (play) {
        this.raidScreen.view.play = play;
        this.raidScreen.view.leave = "play";
        this.raidPlayTab = play;
      }
      if (spire) this.raidScreen.showSpire(spire);
      else this.raidScreen.show(boss, tab);
    } else {
      // It opens with the last copies (friends too), then asks again only
      // what is old.
      this.raidLoading = !this.raidProgress;
      this.raidProblem = "";
      this.raidPlayTab = play ?? "solo";
      this.raidScreen = openRaids(
        {
          data: () => {
            const room = this.hooks.raidParty?.() ?? {
              party: [],
              leader: true,
              inRoom: false,
            };
            return {
              progress: this.raidProgress,
              spire: this.spireProgress,
              loading: this.raidLoading,
              problem: this.raidProblem,
              me: {
                name: this.account?.displayName ?? "You",
                character: this.hooks.selectedCharacter?.() ?? "voltkit",
                avatar: this.avatar,
                pets: this.petsWoken,
              },
              party: room.party,
              leader: room.leader,
              inRoom: room.inRoom,
              friends: this.raidFriends,
              invited: [...(this.hooks.invitedFriends?.() ?? [])],
              storyDoor: this.hooks.storyDoor,
              spireOpensAt: opensAt("spire", this.level ?? undefined),
            };
          },
          story: (stage) => this.hooks.toStory?.(stage),
          start: (id, options) => this.hooks.startRaid?.(id, options),
          startSpire: (options) => this.hooks.startSpire?.(options),
          friends: () => void this.showFriends(),
          wardrobe: () => void this.showWardrobe(),
          onSpire: () => this.noteSpireSeen(),
          // Back out of Raids opened from PLAY: PLAY again, on its tab.
          onLeave: (to) => {
            if (to === "play") this.hooks.playModes?.(this.raidPlayTab);
          },
          onClose: () => (this.raidScreen = undefined),
        },
        { boss, tab, spire, play, instant, leave: play ? "play" : "lobby" },
      );
    }
    const screen = this.raidScreen;
    if (screen.view.mode === "spire") this.noteSpireSeen();
    const shown = [
      this.raidProgress,
      this.raidFriends,
      this.spireProgress,
      this.raidProblem,
      this.raidLoading,
    ];
    const [raids, friends, climb] = await Promise.allSettled([
      this.fetchCopy("/api/raids") as Promise<RaidProgress>,
      this.nearbyFriends(),
      this.fetchCopy("/api/spire") as Promise<SpireProgress>,
    ]);
    // The Spire's records (before its migration runs: none, still playable).
    // A new climb is news for the Lobby too (its Spire card, the Raids
    // badge), even when the raid records came back the same.
    if (
      climb.status === "fulfilled" &&
      climb.value &&
      climb.value !== this.spireProgress
    ) {
      this.spireProgress = climb.value;
      if (this.account?.id === accountId) this.hooks.onChange();
    }
    if (this.account?.id !== accountId || !screen.isOpen) return;
    if (screen.view.mode === "spire") this.noteSpireSeen();
    if (raids.status === "fulfilled") {
      if (raids.value !== this.raidProgress) {
        this.raidRecordsAre(raids.value);
        this.hooks.onChange();
      }
      this.raidProblem = "";
    } else if (!this.raidProgress)
      this.raidProblem = problemLine(
        raids.reason,
        "loading raid records",
        t("welcome.raids.unavailable"),
      );
    // The same list as last time stays the same array (no redraw).
    if (friends.status === "rejected") this.raidFriends ??= [];
    else if (
      !this.raidFriends ||
      JSON.stringify(friends.value.friends) !== JSON.stringify(this.raidFriends)
    )
      this.raidFriends = friends.value.friends;
    this.raidLoading = false;
    // The copies it opened with were still fresh: nothing to redraw.
    const now = [
      this.raidProgress,
      this.raidFriends,
      this.spireProgress,
      this.raidProblem,
      this.raidLoading,
    ];
    if (now.some((v, i) => v !== shown[i])) screen.refresh();
  }
  /** Redraw the Raids panel (your party changed). */
  refreshRaids() {
    this.raidScreen?.refresh();
  }
  /** Invitations you sent changed: redraw every Invite button. */
  refreshInvites() {
    this.raidScreen?.refresh();
    this.friendsScreen?.refresh();
  }
  /** Reload coins and missions (after a match, a raid or a purchase). */
  async loadEconomy() {
    if (!this.account) return;
    const version = this.generation;
    // Only the latest ask counts: an older answer arriving after it (asked
    // before a match was saved) would put the old XP back.
    const ask = ++this.economyAsk;
    // A match, a raid or a purchase changed records, ranks and raids too.
    this.forgetCopies();
    void this.hooks.newItems?.reload();
    void this.loadDoors();
    try {
      const economy = (await this.fetchCopy("/api/economy")) as Economy;
      if (version !== this.generation || ask !== this.economyAsk) return;
      const before = this.economy;
      this.economy = economy;
      this.renderNav();
      this.hooks.onChange();
      this.fittingRoom?.refresh();
      this.missionsScreen?.refresh();
      const gained = shardsGained(before, economy, storyResultsUp());
      if (gained) this.hooks.notify(gained, "ok");
      const news = streakNews(before, economy);
      if (news) this.hooks.notify(news, "ok");
      const rival = rivalNews(before, economy);
      if (rival) this.hooks.notify(rival, "ok");
      const cup = cupNews(before, economy);
      if (cup) this.hooks.notify(cup, "ok");
      const prize = cupPrizeNews(economy, this.account?.id);
      if (prize) this.hooks.notify(prize, "ok");
    } catch {
      /* Shop storage needs migration 010. */
    }
  }
  /** The open fitting room (Shop + Wardrobe), if any. */
  private fittingRoom?: FittingRoom;
  /** Where the Shop is open (the Plaza's layer), or none (the Lobby). */
  private fitHost?: HTMLElement;
  private fitProblem = "";
  private fitLoading = false;
  /** Your pets for the Shop's Pets tab (docs/pets.md), and when they came. */
  private get pets() {
    return this.wardrobe.pets.shown;
  }
  private set pets(value: PetState | null) {
    this.wardrobe.pets.saved = value;
  }
  /**
   * The pet that follows you, in the skin it wears (null: none, or not
   * loaded yet). The companion is kept for good once woken, so it shows
   * whether or not its power is awake, as in a match (arena_my_pet).
   */
  get companion(): { species: PetSpecies; skin: string } | null {
    const species = this.pets?.active;
    if (!species || !this.pets?.pets[species]?.adopted) return null;
    return { species, skin: petLook(species, this.pets.wearing[species]).id };
  }
  /** The pets you have woken, the one that follows you first. */
  get petsWoken(): PetSpecies[] {
    const { active, pets } = this.pets ?? {};
    return PET_SPECIES_IDS.filter((s) => pets?.[s]?.adopted).sort(
      (a, b) => Number(b === active) - Number(a === active),
    );
  }
  private petsAt = 0;
  private petsProblem = "";
  private fitRequest = 0;
  /**
   * Wear an item you own in its appearance slot (the reward reveal's "Wear
   * it now"); the server checks you own it.
   */
  async wearLook(slot: RaidSlot, item: string) {
    if (!isWornSlot(slot)) return;
    await this.wearOne({ kind: "look", slot, item }, true);
    this.hooks.newItems?.looked([item], true);
  }
  /** A pet's look goes on, and that pet comes along (the reward reveal). */
  async wearPetLook(skin: string) {
    const { species } = PET_SKIN_BY_ID[skin];
    await this.wearOne({ kind: "pet", species, skin }, true);
    this.hooks.newItems?.looked([skin], true);
  }
  /**
   * The Wardrobe, its own place on the Lobby rail (owner, 16 Dec): the
   * fitting room on what you own, on its Outfit tab or My Pets; `focus`
   * opens it on one item you own (or a fighter's own look).
   */
  async showWardrobe(tab: WardrobeTab = "wardrobe", focus?: FitFocus) {
    return this.showFittingRoom(tab, undefined, focus?.champion, focus);
  }
  /** The Shop: Today, Skins, the Mythic Hall and Collections. */
  async showShop(section?: ShopSection, champion?: CharacterId) {
    return this.showFittingRoom("shop", section, champion);
  }
  /** The NEW marks changed: an open Shop or Wardrobe shows them. */
  refreshFittingRoom() {
    this.fittingRoom?.refresh();
  }
  /** Close the fitting room (another screen is opening). */
  closeFittingRoom() {
    this.fittingRoom?.close();
  }
  /**
   * The Shop's code, once loaded (ahead, or by its first open). Awaiting
   * `import()` of code already loaded still waited several tasks: 330-380 ms
   * in the visual harness, 1.5-1.75 s at 4× CPU, so the Shop opened that
   * long after the tap (Nov 2026, #582). As Raids does, an open with it
   * here runs in the tap's own moment.
   */
  private shopCode?: typeof import("./screens/fitting-room");
  private loadShop() {
    return import("./screens/fitting-room").then((module) => {
      this.shopCode = module;
      return module;
    });
  }
  /**
   * The fitting room opens inside the Lobby at once with what is known, then
   * shows the server's fresh copy of your coins, items and raid rewards.
   */
  private async showFittingRoom(
    mode: FitMode,
    section?: ShopSection,
    champion?: CharacterId,
    focus?: FitFocus,
  ) {
    if (!this.ensurePlayer()) return;
    // On the Plaza it opens over it, as your card does (owner, 2 Dec);
    // elsewhere it lives in the Lobby: come back to it. Either way any old
    // dialog closes.
    const host = this.hooks.profileHost?.();
    if (host) this.closeDialog();
    else this.toLobbyScreen();
    // Its code and styles load the first time it opens, not with the game.
    const accountId = this.account?.id;
    const { openFittingRoom } = this.shopCode ?? (await this.loadShop());
    if (this.account?.id !== accountId) return;
    // Open where you are now: one left open in the other scene goes.
    if (this.fittingRoom?.isOpen && this.fitHost !== host)
      this.fittingRoom.close();
    this.fitHost = host;
    if (this.fittingRoom?.isOpen) this.fittingRoom.show(mode, section, focus);
    else {
      this.fitLoading = !this.economy;
      this.fitProblem = "";
      this.fittingRoom = openFittingRoom(mode, this.fitHooks(), {
        section,
        focus,
        champion: champion ?? this.hooks.selectedCharacter?.() ?? "voltkit",
        host,
      });
    }
    await this.loadFittingRoom();
  }
  private async loadFittingRoom() {
    const request = ++this.fitRequest;
    const accountId = this.account?.id;
    const shown = [this.economy, this.raidProgress, this.fitLoading];
    void this.hooks.newItems?.reload();
    const [economy, raids, pets] = await Promise.allSettled([
      this.fetchCopy("/api/economy"),
      this.fetchCopy("/api/raids"),
      // Never a cached copy: its timers count from the server's clock.
      this.api("/api/pets"),
    ]);
    // A newer load, another player or a closed screen: leave it.
    if (
      request !== this.fitRequest ||
      this.account?.id !== accountId ||
      !this.fittingRoom?.isOpen
    )
      return;
    this.fitLoading = false;
    // Pets changed, or failed to load? (Their clock, `now`, moves on
    // every load: not a change.)
    const petsKey = () =>
      `${this.pets && JSON.stringify({ ...this.pets, now: 0 })}|${this.petsProblem}`;
    const petsBefore = petsKey();
    if (pets.status === "fulfilled") {
      this.pets = petStateOf(pets.value);
      this.petsAt = Date.now();
      this.petsProblem = "";
    } else
      this.petsProblem = problemLine(
        pets.reason,
        "loading pets",
        t("progress.pets.unavailable.text"),
      );
    if (economy.status === "fulfilled") this.economy = economy.value as Economy;
    if (raids.status === "fulfilled")
      this.raidRecordsAre(raids.value as RaidProgress);
    this.fitProblem =
      economy.status === "rejected"
        ? problemLine(
            economy.reason,
            "loading the Shop",
            t("welcome.fit.shopFailed"),
          )
        : raids.status === "rejected"
          ? t("welcome.fit.raidsFailed")
          : "";
    // Opened again on the copies it already showed: nothing to redraw.
    if (
      !this.fitProblem &&
      petsKey() === petsBefore &&
      [this.economy, this.raidProgress, this.fitLoading].every(
        (v, i) => v === shown[i],
      )
    )
      return;
    this.renderNav();
    this.syncAvatar();
    this.fittingRoom.refresh();
  }
  private fitHooks() {
    const accountId = this.account?.id;
    // Equipping reloads the same player's profile (a new generation), so
    // only a different signed-in account stops further saves.
    const same = () => {
      if (this.account?.id !== accountId)
        throw new Error(t("welcome.session.shop"));
    };
    const changed = () => {
      this.renderNav();
      try {
        this.hooks.onChange();
      } catch (error) {
        console.error(error);
      }
    };
    return {
      account: accountId ?? "guest",
      data: () => ({
        economy: this.economy ?? null,
        progress: this.raidProgress,
        look: this.raidLook ?? {},
        avatar: this.avatar,
        problem: this.fitProblem,
        loading: this.fitLoading,
        pets: this.pets,
        petsAt: this.petsAt,
        petsLoading: !this.pets && !this.petsProblem,
        petsProblem: this.petsProblem,
        fresh: this.hooks.newItems?.ids(),
      }),
      looked: (items: string[], sure?: boolean) =>
        this.hooks.newItems?.looked(items, sure),
      pets: async (
        action: "try" | "rent" | "skin",
        body: Record<string, string | null>,
      ) => {
        same();
        this.fitRequest++;
        const result = (await this.api(`/api/pets/${action}`, body)) as {
          pets?: unknown;
        };
        same();
        this.pets = petStateOf(result.pets);
        this.petsAt = Date.now();
        this.news.own("bought");
        // A pet adopted, or a skin bought: in the Wardrobe now.
        void this.hooks.newItems?.reload();
        // Coins spent on a plan or a skin.
        if (this.pets) this.balanceIs(this.pets.balance);
        if (action !== "try") this.hooks.bought?.();
        changed();
      },
      buy: async (item: string, price: number) => {
        same();
        // A load still on its way is older than this answer: drop it.
        this.fitRequest++;
        // The server checks the price shown and the balance: its answer
        // counts. Refused, what the Shop shows may be old (today's deal
        // ended, a piece bought on another device): load it again.
        const order: ShopBuy = { item, price };
        const result = (await this.api("/api/shop/buy", order).catch(
          (error: unknown) => {
            void this.loadFittingRoom();
            throw error;
          },
        )) as { economy: Economy };
        same();
        this.economy = result.economy;
        this.news.own("bought");
        this.hooks.bought?.();
        void this.hooks.newItems?.reload();
        changed();
      },
      wear: async (pieces: readonly WearPiece[], how?: { now?: boolean }) => {
        if (this.account?.id !== accountId) {
          const error = new Error(t("welcome.session.shop"));
          return pieces.map((piece) => ({ piece, error }));
        }
        // A load still on its way is older than this choice: drop it.
        this.fitRequest++;
        return how?.now
          ? this.wardrobe.wear(pieces, how)
          : this.wardrobe.tap(pieces);
      },
      playAs: (champion: CharacterId) => this.hooks.chooseFighter?.(champion),
      missions: () => {
        this.fittingRoom?.close();
        void this.showMissions();
      },
      retry: () => {
        this.fitLoading = true;
        this.fittingRoom?.refresh();
        void this.loadFittingRoom();
      },
      notify: (message: string, kind?: "ok" | "warn" | "error") =>
        this.hooks.notify(message, kind),
      founder: this.founderDeps(),
      coinPacks: this.coinDeps(),
      getCoins: () => this.openCoins(),
      saveAccount: () =>
        void this.saveAccount(() => void this.showShop("today")),
    };
  }
  /** The coin packs, over wherever the player is. A guest who saves the
   * account comes back to them, over the same tab of the Shop if it was up. */
  private openCoins() {
    const room = this.fittingRoom;
    openCoinPanel({
      coinPacks: this.coinDeps(),
      saveAccount: () => {
        const from = room?.isOpen ? { ...room.view } : undefined;
        void this.saveAccount(async () => {
          if (from) await this.showFittingRoom(from.mode, from.section);
          this.openCoins();
        });
      },
    });
  }
  /** Coin packs, bought as this player (iap/coin-purchase.ts). */
  private coinDeps(): CoinDeps {
    return {
      api: (path, body) => this.api(path, body),
      credited: () => {
        void this.loadFittingRoom();
        void this.refresh();
      },
      landed: (coins) =>
        this.hooks.notify(
          t("shop.coins.landed", { coins: coins.toLocaleString() }),
          "ok",
        ),
    };
  }
  /** The Founder pack's purchases talk to the server as this player. */
  private founderDeps(): FounderDeps {
    return {
      api: (path, body) => this.api(path, body),
      // Coins, the frame, the aura and the title arrived: the wallet, the
      // Shop and the account (its titles) from the server again.
      granted: () => {
        void this.loadFittingRoom();
        void this.refresh();
      },
      // A new pack: thank them, with Equip all (founder-celebration.ts).
      celebrate: () =>
        void celebrateFounder({
          champion: () => this.hooks.selectedCharacter?.() ?? "voltkit",
          wearLook: (slot, item) => this.wearLook(slot, item),
          wearTitle: (name) => this.wearTitleNamed(name),
        }),
    };
  }
  /**
   * Wear an owned title by its name (Equip all on a pack, the Plaza's Fish
   * book): its id from the account, read again once if the grant is newer
   * than our copy.
   */
  async wearTitleNamed(name: string) {
    const find = () => this.account?.ownedTitles.find((x) => x.name === name);
    if (!find()) await this.refresh();
    const title = find();
    if (!title) throw new Error(`wear title: "${name}" is not on the account`);
    await this.wearOne({ kind: "title", titleId: title.id }, true);
    this.hooks.newItems?.looked([titleItem(title.id)], true);
  }
  /** The open Journey panel, if any (UI remodel step 4). */
  private journeyScreen?: JourneyScreen;
  private journeyCode?: typeof import("./screens/journey");
  private loadJourney() {
    return import("./screens/journey").then((module) => {
      this.journeyCode = module;
      return module;
    });
  }
  private journeyProblem = "";
  private journeyLoading = false;
  /**
   * The Journey: a panel inside the Lobby (Season · Levels · Weekly arcade).
   * It opens at once with what is known, then shows the server's fresh copy.
   */
  async showJourney(tab: JourneyTab = "season") {
    if (!this.ensurePlayer()) return;
    this.toLobbyScreen();
    const accountId = this.account?.id;
    // Its code and styles load the first time it opens, not with the game
    // (or during the loading screen: warmLobby). Kept once loaded, as the
    // Shop's is: an open then runs in the tap's own moment.
    const { openJourney } = this.journeyCode ?? (await this.loadJourney());
    if (this.account?.id !== accountId) return;
    if (!this.journeyScreen?.isOpen) {
      this.journeyLoading = !this.economy;
      this.journeyProblem = "";
      this.journeyScreen = openJourney(
        {
          data: () => ({
            economy: this.economy ?? null,
            look: this.raidLook ?? {},
            champion: this.hooks.selectedCharacter?.() ?? "voltkit",
            loading: this.journeyLoading,
            problem: this.journeyProblem,
          }),
          equip: async (id) => {
            if (this.account?.id !== accountId)
              throw new Error(t("welcome.session.journey"));
            const item = JOURNEY_ITEM_BY_ID[id];
            await this.wearLook(item.slot, item.id);
          },
          wardrobe: () => void this.showWardrobe(),
          play: (mode) => this.hooks.startAdventure?.(mode),
          retry: () => {
            this.journeyLoading = true;
            this.journeyProblem = "";
            this.journeyScreen?.refresh();
            void this.showJourney();
          },
          onClose: () => (this.journeyScreen = undefined),
        },
        { tab },
      );
    }
    const screen = this.journeyScreen;
    const shown = this.economy;
    try {
      const economy = (await this.fetchCopy("/api/economy")) as Economy;
      if (this.account?.id !== accountId || !screen.isOpen) return;
      // Opened again on the copy it already shows: nothing to redraw.
      if (economy === shown && !this.journeyLoading) return;
      this.economy = economy;
      this.journeyProblem = "";
      this.renderNav();
    } catch (error) {
      if (this.account?.id !== accountId || !screen.isOpen) return;
      // The arcade still works before progression storage is installed.
      if (!this.economy)
        this.journeyProblem = problemLine(
          error,
          "loading the Journey",
          t("welcome.journey.unavailable"),
        );
    }
    this.journeyLoading = false;
    screen.refresh();
  }
  /** The open Missions sheet, if any (UI remodel step 4). */
  private missionsScreen?: MissionsScreen;
  private missionsProblem = "";
  private missionsLoading = false;
  /** Leave for the Lobby (a hub screen lives there) and close any old dialog. */
  private toLobbyScreen() {
    this.hooks.toLobby?.();
    this.closeDialog();
  }
  /** Close any old dialog (a hub screen is opening). */
  private closeDialog() {
    const dialog = document.getElementById(
      "dialog",
    ) as HTMLDialogElement | null;
    // The close button also resets the game's "menu open" input guard.
    if (dialog?.open)
      dialog.querySelector<HTMLButtonElement>("#close-dialog")?.click();
    if (dialog?.open) dialog.close();
  }
  /** Missions open: draw them again (the daily gift was taken or loaded). */
  refreshMissions() {
    if (this.missionsScreen?.isOpen) this.missionsScreen.refresh();
  }
  /**
   * Daily missions: a sheet inside the Lobby. It opens at once with what is
   * known, then shows the server's fresh copy.
   */
  async showMissions() {
    if (!this.ensurePlayer()) return;
    this.toLobbyScreen();
    const accountId = this.account?.id;
    if (!this.missionsScreen?.isOpen) {
      this.missionsLoading = !this.economy;
      this.missionsProblem = "";
      this.missionsScreen = openMissions({
        data: () => ({
          economy: this.economy ?? null,
          problem: this.missionsProblem,
          loading: this.missionsLoading,
          gift: this.hooks.giftState?.() ?? null,
          party: partyProgressOf(this.account?.id),
        }),
        openGift: () => this.hooks.openGift?.(),
        openRaids: () =>
          void this.showRaids(undefined, undefined, undefined, "party"),
        change: async (slot) => {
          if (this.account?.id !== accountId)
            throw new Error(t("welcome.session.missions"));
          // The server picks the new mission and counts the change.
          this.economy = (
            (await this.api("/api/missions/reroll", { slot })) as {
              economy: Economy;
            }
          ).economy;
          this.renderNav();
          this.hooks.onChange();
        },
        retry: () => {
          this.missionsLoading = true;
          this.missionsScreen?.refresh();
          void this.showMissions();
        },
        onClose: () => (this.missionsScreen = undefined),
      });
    }
    const screen = this.missionsScreen;
    void loadPartyProgress(accountId, () =>
      this.fetchCopy("/api/party-wins"),
    ).then((loaded) => loaded && screen.isOpen && screen.refresh());
    const shown = this.economy;
    try {
      const economy = (await this.fetchCopy("/api/economy")) as Economy;
      if (this.account?.id !== accountId || !screen.isOpen) return;
      // Opened again on the copy it already shows: nothing to redraw.
      if (economy === shown && !this.missionsLoading) return;
      this.economy = economy;
      this.missionsProblem = "";
      this.renderNav();
    } catch (error) {
      if (this.account?.id !== accountId || !screen.isOpen) return;
      this.missionsProblem = problemLine(
        error,
        "loading missions",
        t("welcome.missions.unavailable"),
      );
    }
    this.missionsLoading = false;
    screen.refresh();
  }
  /** The open player card, if any (UI remodel step 7). */
  private profileScreen?: ProfileScreen;
  /** Where the card is open (the Plaza's layer), or none (the Lobby). */
  private profileHost?: HTMLElement;
  private profileData: Pick<
    ProfileData,
    | "progress"
    | "progressProblem"
    | "raids"
    | "nameStatus"
    | "stamps"
    | "purchases"
    | "achievements"
  > = { progress: null, raids: null, nameStatus: null };
  /**
   * The player card and profile: a panel inside the Lobby (HUD → your
   * name). It opens at once and fills in from the server.
   */
  async showProfile() {
    if (!this.account) return;
    const host = this.hooks.profileHost?.();
    if (host) this.closeDialog();
    else this.toLobbyScreen();
    // Open where you are now: one left open in the other scene goes.
    if (this.profileScreen?.isOpen && this.profileHost !== host)
      this.profileScreen.close();
    this.profileHost = host;
    const accountId = this.account.id;
    if (!this.profileScreen?.isOpen) {
      // It opens on the records it showed last (another player's are
      // forgotten at sign-in), then asks again only what is old.
      this.profileData = {
        ...this.profileData,
        raids: this.profileData.raids ?? this.raidProgress ?? null,
      };
      this.profileScreen = openProfile({
        host,
        data: () => {
          const a = this.account!;
          return {
            ...this.profileData,
            name: a.displayName,
            title: a.title,
            titleColor: a.titleColor,
            titles: a.ownedTitles as Title[],
            guest: !!a.guest,
            role: a.isAdmin ? "Administrator" : a.guest ? "Guest" : "Player",
            email: this.session?.user.email ?? undefined,
            fighter: this.hooks.selectedCharacter?.() ?? "voltkit",
            avatar: this.avatar,
            friends: friendLevels(a.id),
            canUsePhoto: this.canUsePhoto(),
            look: this.raidLook,
            looks: this.economy?.looks,
            clears: this.raidClears,
            spireFloor: this.spireProgress?.highestFloor,
            journey: this.economy?.journey,
            canDelete: !a.isAdmin,
            coins: this.economy,
            fresh: this.hooks.newItems?.ids(),
          };
        },
        photo: async (file) => {
          if (this.account?.id !== accountId)
            throw new Error(t("welcome.session.card"));
          await this.uploadPhoto(file);
        },
        avatar: async (id) => {
          if (this.account?.id !== accountId)
            throw new Error(t("welcome.session.card"));
          await this.chooseAvatar(id);
        },
        missed: (message) => this.hooks.notify(message, "error"),
        looked: (titleId) => this.hooks.newItems?.looked([titleItem(titleId)]),
        equip: async (titleId) => {
          if (this.account?.id !== accountId)
            throw new Error(t("welcome.session.card"));
          await this.wearOne({ kind: "title", titleId: titleId || null });
        },
        claimTitle: async (ref) => {
          if (this.account?.id !== accountId)
            throw new Error(t("welcome.session.card"));
          const said = await claimTitle(ref, (path, body) =>
            this.api(path, body),
          );
          this.copyStore.answer(this.copyKey("/api/achievements"), said.state);
          this.profileData = { ...this.profileData, achievements: said.state };
          // The coins in the top bar rise at once; the title comes with the
          // account.
          this.balanceIs(said.balance);
          this.renderNav();
          await this.refreshAccount();
          return said.coins;
        },
        nameTerms: () => this.loadNameTerms(accountId),
        rename: async (name, price) => {
          if (this.account?.id !== accountId)
            throw new Error(t("welcome.session.card"));
          // The database cleans the name, owns the 14 days and takes the
          // price shown. Refused, what the card shows may be old (changed on
          // another device): load it again.
          const order: NameChange = { name, price };
          const { balance, ...status } = nameChangedSchema.parse(
            await this.api("/api/account/name", order).catch(
              (error: unknown) => {
                void this.loadNameTerms(accountId);
                throw error;
              },
            ),
          );
          this.profileData = { ...this.profileData, nameStatus: status };
          // The coins in the top bar fall at once.
          if (balance !== undefined) this.balanceIs(balance);
          this.renderNav();
          // The account (the HUD, the card) from the server.
          await this.refresh();
          return this.account?.displayName ?? name;
        },
        save: async (email) => {
          if (!this.client) throw new Error(t("welcome.accounts.unavailable"));
          const site = import.meta.env.VITE_SITE_URL || location.origin;
          const emailRedirectTo = authRedirectUrl(site, "email-changed");
          const { error } = await this.client.auth.updateUser(
            { email },
            { emailRedirectTo },
          );
          if (error) throw new Error(authLine(error, "changing the email"));
          // The popup says where the link went; no line under the form.
          void this.emailSent(
            this.account?.guest ? "save" : "change",
            email,
            () =>
              this.client!.auth.resend({
                type: "email_change",
                email,
                options: { emailRedirectTo },
              }),
          );
          return "";
        },
        deleteAccount: async () => {
          if (this.account?.id !== accountId)
            throw new Error(t("welcome.session.card"));
          // The server asks again when the account bought something the form
          // didn't name: the form then names it.
          await this.deleteAccount(
            this.profileData.purchases ?? NO_PURCHASES,
          ).catch((error: unknown) => {
            const purchases = untoldPurchases(error);
            if (purchases)
              this.profileData = { ...this.profileData, purchases };
            throw error;
          });
        },
        retry: () => this.loadProfile(accountId),
        ranks: () => void this.showLeaderboard(),
        journey: () => void this.showJourney(),
        raids: (boss) =>
          void this.showRaids(boss, boss ? "rewards" : undefined),
        spire: () => void this.showRaids(undefined, undefined, "climb"),
        history: (q) => this.matchHistory(q),
        playBot: this.hooks.playBot,
        // The Fighters screen is the Lobby's: no way to it from the Plaza.
        fighterPage: host ? undefined : this.hooks.fighterPage,
        isFriend: (id) => this.isFriend(id),
        friendCard: (id) => void this.showFriendCard(id, false),
        onClose: (byPlayer) => {
          this.profileScreen = undefined;
          const back = this.afterSaveAccount;
          this.afterSaveAccount = undefined;
          if (byPlayer && this.account?.id === accountId) void back?.();
        },
      });
      // Which players in your matches are friends (their names open cards).
      // (Guests can have friends too.)
      void this.loadFriendList(accountId, FRIENDS_MAX_AGE_MS).then(() =>
        this.profileScreen?.refresh(),
      );
    }
    if (storyScreensAllowed())
      void loadFriendsMet(accountId, (path) => this.api(path)).then(() =>
        this.profileScreen?.refresh(),
      );
    // What the account bought for real money, for the delete warning.
    void this.api(ACCOUNT_PURCHASES_API)
      .then((said) => {
        const purchases = accountPurchasesSchema.parse(said);
        if (this.account?.id !== accountId) return;
        this.profileData = { ...this.profileData, purchases };
        this.profileScreen?.refresh();
      })
      // Unknown: the server asks before it deletes (untoldPurchases).
      .catch(() => {});
    void loadStamps((path) => this.fetchCopy(path)).then((stamps) => {
      if (this.account?.id !== accountId) return;
      this.profileData = { ...this.profileData, stamps };
      if (stamps.length) this.profileScreen?.refresh();
    });
    void this.loadTitleCounts(accountId);
    await this.loadProfile(accountId);
  }
  /** What the server counted: how far each title is (the Titles tab). */
  private async loadTitleCounts(accountId: string) {
    const said = await this.fetchCopy("/api/achievements").catch(() => null);
    const parsed = achievementStateSchema.safeParse(said);
    // Without it the page still has every title, with no numbers.
    if (said && !parsed.success)
      console.warn(
        "GET /api/achievements: not the shape this app knows, at",
        parsed.error.issues.map((i) => i.path.join(".")),
      );
    if (!parsed.success || this.account?.id !== accountId) return;
    this.profileData = { ...this.profileData, achievements: parsed.data };
    this.profileScreen?.refresh();
  }
  /** What a name change costs and the coins there are for it. */
  private async loadNameTerms(accountId: string) {
    // The coins first: asking for them forgets the copies the card reads.
    await this.loadEconomy();
    await this.loadProfile(accountId);
  }
  /** The raw answers the card was last drawn from (the same: no redraw). */
  private profileShown: unknown[] = [];
  private async loadProfile(accountId: string) {
    const screen = this.profileScreen;
    const [progress, raids, name] = await Promise.allSettled([
      this.fetchCopy("/api/progress"),
      this.fetchCopy("/api/raids") as Promise<RaidProgress>,
      this.fetchCopy("/api/account/name"),
    ]);
    if (this.account?.id !== accountId) return;
    const answers = [progress, raids, name].map((r) =>
      r.status === "fulfilled" ? r.value : r.reason,
    );
    // Opened again on copies it already drew: nothing to redraw.
    if (
      this.profileData.progress &&
      answers.every((v, i) => v === this.profileShown[i])
    )
      return;
    this.profileShown = answers;
    if (progress.status === "fulfilled")
      this.profileData = {
        ...this.profileData,
        progress: progressSchema.parse(progress.value),
        progressProblem: "",
      };
    else
      this.profileData = {
        ...this.profileData,
        progressProblem: problemLine(
          progress.reason,
          "loading records",
          t("welcome.records.failed"),
        ),
      };
    if (raids.status === "fulfilled")
      this.profileData = { ...this.profileData, raids: raids.value };
    // Before migration 066 there is no name status: the button stays and
    // the server explains if it can't change the name.
    if (name.status === "fulfilled") {
      const parsed = nameStatusSchema.safeParse(name.value);
      if (parsed.success)
        this.profileData = { ...this.profileData, nameStatus: parsed.data };
    }
    if (screen?.isOpen) screen.refresh();
  }
  /** The open Friends sheet, if any (UI remodel step 6). */
  private friendsScreen?: FriendsScreen;
  private friendsData: Pick<
    FriendsData,
    "list" | "problem" | "recent" | "recentProblem"
  > = { list: null, recent: null };
  get friendsOpen() {
    return !!this.friendsScreen?.isOpen;
  }
  /**
   * Friends: a sheet beside the Lobby (or, in a private room, where the
   * room's picker stands). It opens at once and fills in from the server.
   */
  async showFriends() {
    if (!this.ensurePlayer()) return;
    const accountId = this.account!.id;
    const host = this.hooks.friendsHost?.();
    if (!host) this.toLobbyScreen();
    if (this.friendsScreen?.isOpen) {
      await this.friendsScreen.reload();
      return;
    }
    // It opens on the list it showed last (Recent loads again when picked).
    this.friendsData = { ...this.friendsData, recent: null };
    const fresh = () => this.account?.id === accountId;
    const ok = (
      reply: { ok: boolean; error?: string; joined?: boolean } | undefined,
    ) => reply ?? { ok: false, error: t("welcome.invites.unavailable") };
    this.friendsScreen = openFriends({
      host,
      pins: readPinnedFriends(accountId),
      data: () => {
        const room = host ? this.hooks.friendsRoom?.() : undefined;
        const party = this.hooks.raidParty?.();
        return {
          ...this.friendsData,
          blocked: this.blocked,
          canMessage: !!this.hooks.messageFriend,
          canCard: !host,
          invited: this.hooks.invitedFriends?.(),
          room,
          party: {
            size: Math.max(1, party?.party.length ?? 1),
            ids: party?.party.map((s) => s.id) ?? [],
            leader: party?.leader ?? true,
          },
        };
      },
      reload: () => this.loadFriendList(accountId),
      loadRecent: async () => {
        this.friendsData = { ...this.friendsData, recentProblem: "" };
        try {
          const { players } = recentPlayersSchema.parse(
            await this.api("/api/friends/recent"),
          );
          if (fresh())
            this.friendsData = { ...this.friendsData, recent: players };
        } catch (error) {
          if (fresh())
            this.friendsData = {
              ...this.friendsData,
              recentProblem: problemLine(
                error,
                "loading recent players",
                t("welcome.friends.recentFailed"),
              ),
            };
        }
      },
      respond: async (playerId, accept) => {
        await this.api("/api/friends/respond", { playerId, accept });
        await this.afterFriendChange(
          accountId,
          playerId,
          accept ? "friend" : "none",
        );
      },
      remove: async (playerId) => {
        await this.api("/api/friends/remove", { playerId });
        await this.afterFriendChange(accountId, playerId, "none");
      },
      request: async (body) => {
        const text = await this.sendFriendRequest(body);
        if (body.playerId)
          await this.afterFriendChange(
            accountId,
            body.playerId,
            text === t("welcome.friends.sent") ? "sent" : "friend",
          );
        else await this.loadFriendList(accountId);
        return text;
      },
      block: (id, name) => this.block(id, name),
      reportPhoto: async (photo, name) => {
        const sure = await askConfirm({
          kicker: t("welcome.photoReport.kicker"),
          title: t("welcome.photoReport.title", { name }),
          art: identityPortrait({ avatar: `photo:${photo}` }),
          lines: [
            [t("welcome.photoReport.what"), t("welcome.photoReport.whatText")],
          ],
          confirm: t("welcome.photoReport.confirm"),
          cancel: t("welcome.cancel"),
          confirmIcon: "report",
        });
        if (!sure) return "";
        await this.reportPhoto(photo);
        return t("welcome.photoReport.done");
      },
      unblock: (id) => this.unblock(id),
      message: (id, name) => this.hooks.messageFriend?.(id, name),
      card: (id) => void this.showFriendCard(id, true),
      inviteToParty: async (id) => ok(await this.hooks.inviteToParty?.(id)),
      askToJoin: async (id) => ok(await this.hooks.askToJoin?.(id)),
      inviteToRoom: async (id) => ok(await this.hooks.inviteFriend?.(id)),
      join: (code) => this.hooks.joinRoom?.(code),
      watch: (code) => this.hooks.watchRoom?.(code),
      savePins: (pins) => savePinnedFriends(accountId, pins),
      onClose: () => {
        this.friendsScreen = undefined;
        this.hooks.onFriendsClosed?.();
      },
    });
    const screen = this.friendsScreen;
    const shown = this.friendsData;
    await this.loadFriendList(accountId, FRIENDS_MAX_AGE_MS);
    // The list it opened with was still fresh: nothing to redraw.
    if (this.friendsData !== shown && screen.isOpen) screen.refresh();
  }
  /** A page of match history: yours, or a friend's (docs/match-history.md). */
  private async matchHistory(q: HistoryQuery & { player?: string }) {
    const params = new URLSearchParams({ kind: q.kind });
    if (q.player) params.set("player", q.player);
    if (q.at) params.set("at", q.at);
    if (q.id) params.set("id", q.id);
    const path = `/api/matches/history?${params}`;
    // The first page is kept like the card's other records, so the card
    // opened again shows it at once without asking (until records change).
    return matchHistorySchema.parse(
      await (q.at ? this.api(path) : this.fetchCopy(path)),
    );
  }
  private isFriend(id: string) {
    return !!this.friendsData.list?.friends.some((f) => f.id === id);
  }
  /**
   * A friend's player card and matches. From Friends it has a way back
   * there; from a match board it opens on its own.
   */
  async showFriendCard(id: string, fromFriends: boolean) {
    if (!this.ensurePlayer()) return;
    const accountId = this.account!.id;
    if (!this.friendsData.list) await this.loadFriendList(accountId);
    const person = this.friendsData.list?.friends.find((f) => f.id === id);
    if (this.account?.id !== accountId) return;
    if (!person) {
      this.hooks.notify(t("welcome.friends.onlyFriends"));
      return;
    }
    this.toLobbyScreen();
    openFriendCard({
      person,
      history: (q) => {
        if (this.account?.id !== accountId)
          return Promise.reject(new Error(t("welcome.session.friendCard")));
        return this.matchHistory(q);
      },
      stamps: () => loadStamps((path) => this.fetchCopy(path), person.id),
      back: fromFriends ? () => void this.showFriends() : undefined,
      isFriend: (other) => this.isFriend(other),
      open: (other) => void this.showFriendCard(other, fromFriends),
    });
  }
  /**
   * A new guest pass, said plainly once, on their first Lobby: everything
   * plays, but it lives on this device only and can't be recovered once lost
   * (logging out, clearing the app's data, a new phone). Save my account
   * opens the player card, whose first block saves it with an email.
   */
  /**
   * A new guest's warning is due or showing: the Lobby tour waits for it
   * (settings/help.ts startTour), then starts once it is answered
   * ("guest-warning-done").
   */
  guestWarningPending = false;
  private async warnNewGuest() {
    const { id, guest } = this.account ?? {};
    if (!id || !guest || this.guestWarningPending || !guestWarningOwed(id))
      return;
    this.guestWarningPending = true;
    try {
      // Over the Lobby with nothing in front of it, and a breath after what
      // came before: the log-in's curtain, or the training match and the
      // fighter chosen after it.
      for (let clear = 0; clear < GUEST_WARNING_BREATH_MS; clear += 100) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        if (this.account?.id !== id || !this.account.guest) return;
        if (curtainCovers() || !this.hooks.lobbyClear()) clear = -100;
      }
      const save = await askConfirm(guestWarning());
      guestWarningAnswered();
      if (save && this.account?.guest) await this.saveAccount();
    } finally {
      this.guestWarningPending = false;
      window.dispatchEvent(new Event("guest-warning-done"));
    }
  }
  /** Where saving the account was asked from: back there once the player
   * closes the card, not when they go on to another screen. */
  private afterSaveAccount?: () => void | Promise<void>;
  /** The player card, straight on the email box that saves a guest's account
   * (its form is the card's first block). */
  private async saveAccount(back?: () => void | Promise<void>) {
    const shown = this.showProfile();
    this.afterSaveAccount = back;
    // In the tap itself, or an iPhone keeps its keyboard down.
    const email = document.querySelector<HTMLInputElement>(
      "[data-profile-save] input",
    );
    if (email) focusForTyping(email);
    await shown;
  }
  /** The server's answer `friendsData.list` was read from. */
  private friendsListRaw: unknown;
  /** Load your friends (or reuse a copy younger than `maxAge` ms). */
  private async loadFriendList(accountId: string, maxAge = 0) {
    try {
      const raw = await this.fetchCopy("/api/friends", maxAge);
      if (this.account?.id !== accountId) return;
      if (raw === this.friendsListRaw && !this.friendsData.problem) return;
      this.friendsListRaw = raw;
      const list = friendsSchema.parse(raw);
      this.friendsData = { ...this.friendsData, list, problem: "" };
    } catch (error) {
      if (this.account?.id !== accountId) return;
      this.friendsData = {
        ...this.friendsData,
        problem: problemLine(
          error,
          "loading friends",
          t("welcome.friends.failed"),
        ),
      };
    }
  }
  /** A request, answer or removal: the list and Recent show the new state. */
  private async afterFriendChange(
    accountId: string,
    id: string,
    relation: RecentPlayer["relation"],
  ) {
    const recent = this.friendsData.recent;
    if (recent)
      this.friendsData = {
        ...this.friendsData,
        recent: recent.map((p) => (p.id === id ? { ...p, relation } : p)),
      };
    await this.loadFriendList(accountId);
  }
  /** Your friends (the copy asked for in the last few seconds, if any). */
  async nearbyFriends() {
    return friendsSchema.parse(
      await this.fetchCopy("/api/friends", FRIENDS_MAX_AGE_MS),
    );
  }
  /** Send a friend request by code or player id; resolves with what happened. */
  private async sendFriendRequest(body: { code?: string; playerId?: string }) {
    try {
      const { result } = (await this.api("/api/friends/request", body)) as {
        result: string;
      };
      return result === "friends"
        ? t("welcome.friends.now")
        : result === "already"
          ? t("welcome.friends.already")
          : t("welcome.friends.sent");
    } catch (error) {
      throw new Error(
        problemLine(
          error,
          "sending a friend request",
          t("welcome.friends.sendFailed"),
        ),
      );
    }
  }
  /** Send a friend request from elsewhere (match results, the Plaza). */
  async friendRequest(body: { code?: string; playerId?: string }) {
    try {
      this.hooks.notify(await this.sendFriendRequest(body));
      if (this.friendsOpen) await this.loadFriends();
      return true;
    } catch (error) {
      this.hooks.notify((error as Error).message);
      return false;
    }
  }
  async loadFriends() {
    await this.friendsScreen?.reload();
  }
  /** Quick check after login: say if someone wants to be friends. */
  async checkFriendRequests() {
    try {
      const list = friendsSchema.parse(await this.api("/api/friends"));
      // Friends already shows them on top (and the toast would cover it).
      if (list.incoming.length && !this.friendsOpen)
        this.hooks.notify(
          list.incoming.length === 1
            ? t("welcome.friends.incoming.one", {
                name: list.incoming[0].name,
              })
            : t("welcome.friends.incoming.other", {
                count: list.incoming.length,
              }),
        );
      return list;
    } catch {
      return undefined;
    }
  }
  /** The open Ranks panel, if any (UI remodel step 6). */
  private ranksScreen?: RanksScreen;
  private ranksData: Omit<RanksData, "me"> = { board: null, friends: null };
  /** The server's answer `ranksData.board` was read from. */
  private ranksBoardRaw: unknown;
  /** The server's answer `ranksData.friends` was read from. */
  private friendsBoardRaw: unknown;
  /** The server's answer `ranksData.cup` was read from. */
  private cupBoardRaw: unknown;
  /**
   * Ranks: your rank and the leaderboard, a panel inside the Lobby. The
   * Friends board loads the first time it is picked.
   */
  async showLeaderboard(scope?: RanksScope) {
    if (!this.ensurePlayer()) return;
    this.toLobbyScreen();
    const accountId = this.account?.id;
    if (!this.ranksScreen?.isOpen) {
      // It opens on the boards it showed last, then asks again once old.
      this.ranksScreen = openRanks({
        data: () => ({
          ...this.ranksData,
          me: {
            name: this.account?.displayName ?? "You",
            avatar: this.avatar,
            // A tier reached once stays ticked on the road.
            titles: (this.account?.ownedTitles ?? []).map((t) => t.name),
            // The Cup frame's preview: your fighter, and whether it is yours.
            champion: this.hooks.selectedCharacter?.() ?? "voltkit",
            owned: this.economy?.owned ?? [],
          },
        }),
        // The Friends board is asked for again each time it is picked (it
        // shows the copy it has meanwhile): friends' ratings move between
        // matches, and it was never older than the pick before #681.
        load: (scope) =>
          this.loadRanks(
            scope,
            accountId,
            scope === "friends" || scope === "cup" ? 0 : undefined,
          ),
        reportPhoto: (photo, name) =>
          void this.hooks.reportPhoto?.(photo, name),
        friends: () => void this.showFriends(),
        scope,
        onClose: () => (this.ranksScreen = undefined),
      });
    }
    const shown = this.ranksData;
    await this.loadRanks("everyone", accountId);
    // Opened again on the board it already shows: nothing to redraw.
    if (this.ranksData !== shown) this.ranksScreen?.refresh();
  }
  private async loadRanks(
    scope: "everyone" | "friends" | "cup",
    accountId?: string,
    maxAge?: number,
  ) {
    const fresh = () => this.account?.id === accountId;
    if (scope === "cup") {
      // Ranks › Cup: the Weekend Cup's table (docs/weekend-cup.md).
      if (this.ranksData.cupProblem)
        this.ranksData = { ...this.ranksData, cupProblem: "" };
      try {
        const raw = await this.fetchCopy("/api/cup", maxAge);
        if (fresh() && raw !== this.cupBoardRaw) {
          this.cupBoardRaw = raw;
          const cup = weekendCupSchema.parse(raw);
          this.ranksData = { ...this.ranksData, cup };
        }
      } catch (error) {
        if (fresh())
          this.ranksData = {
            ...this.ranksData,
            cupProblem: problemLine(
              error,
              "loading the Cup",
              t("players.cup.failed"),
            ),
          };
      }
      return;
    }
    if (scope === "everyone") {
      if (this.ranksData.problem)
        this.ranksData = { ...this.ranksData, problem: "" };
      try {
        const raw = await this.fetchCopy("/api/leaderboard");
        // The copy the board was drawn from: keep the same data.
        if (fresh() && raw !== this.ranksBoardRaw) {
          this.ranksBoardRaw = raw;
          const board = leaderboardSchema.parse(raw);
          this.ranksData = { ...this.ranksData, board };
        }
      } catch (error) {
        if (fresh())
          this.ranksData = {
            ...this.ranksData,
            problem: problemLine(
              error,
              "loading the ranks",
              t("welcome.ranks.failed"),
            ),
          };
      }
    } else {
      if (this.ranksData.friendsProblem)
        this.ranksData = { ...this.ranksData, friendsProblem: "" };
      try {
        const raw = await this.fetchCopy("/api/leaderboard/friends", maxAge);
        if (fresh() && raw !== this.friendsBoardRaw) {
          this.friendsBoardRaw = raw;
          const friends = friendsBoardSchema.parse(raw);
          this.ranksData = { ...this.ranksData, friends };
        }
      } catch (error) {
        if (fresh())
          this.ranksData = {
            ...this.ranksData,
            friendsProblem: problemLine(
              error,
              "loading friends' ranks",
              t("welcome.ranks.friendsFailed"),
            ),
          };
      }
    }
  }
  /** Ask the admin team for help. `context` is attached automatically. */
  showReport(
    context: Record<string, string> = {},
    category?: keyof typeof REPORT_CATEGORIES,
  ) {
    if (!this.account) {
      this.hooks.notify(t("welcome.report.needLogin"));
      this.showAuth("login");
      return;
    }
    this.hooks.openDialog(
      `<div class="eyebrow">${t("welcome.report.kicker")}</div><h2>${context.playerName ? t("welcome.report.player", { name: escape(context.playerName) }) : t("welcome.report.title")}</h2><p>${reportIntro(context)}</p><form id="report-form" class="account-form" data-dialog-size="m"><label>${t("welcome.report.kind")}<select name="category" required>${Object.entries(
        REPORT_CATEGORIES,
      )
        .map(
          ([value, label]) =>
            `<option value="${value}"${value === category ? " selected" : ""}>${translated(`welcome.report.category.${value}`, label)}</option>`,
        )
        .join(
          "",
        )}</select></label><label>${t("welcome.report.what")}<textarea name="message" rows="5" minlength="5" maxlength="1000" required placeholder="${t("welcome.report.placeholder")}"></textarea></label><small class="report-count" id="report-count">0 / 1000</small><button class="primary" type="submit">${iconLabel("report", t("welcome.report.send"))}</button><p id="report-message" role="status"></p></form>`,
    );
    const form = element<HTMLFormElement>("report-form");
    const text = form.elements.namedItem("message") as HTMLTextAreaElement;
    text.oninput = () =>
      (element("report-count").textContent = `${text.value.length} / 1000`);
    form.onsubmit = async (event) => {
      event.preventDefault();
      const submit = formSubmitButton(form);
      const fields = new FormData(form);
      submit.disabled = true;
      try {
        await this.api("/api/reports", {
          category: String(fields.get("category")),
          message: String(fields.get("message") ?? "").trim(),
          context,
        });
        submit.remove();
        form.innerHTML = `<p class="report-thanks">${t("welcome.report.thanks")}</p>`;
      } catch (error) {
        element("report-message").textContent = problemLine(
          error,
          "sending a report",
          t("welcome.report.failed"),
        );
        submit.disabled = false;
      }
    };
  }
  private adminPanel?: AdminPanel;
  /** The Admin panel (admin-panel.ts). `changes` open it on a section. */
  async showAdmin(changes: Partial<AdminView> = {}) {
    if (!this.account?.isAdmin) return;
    if (!this.adminPanel) {
      let panel: typeof import("./admin-panel");
      try {
        panel = await import("./admin-panel");
      } catch {
        // Offline, or a new version was deployed since this page loaded.
        this.hooks.notify("Could not open Admin. Check your connection.");
        return;
      }
      this.adminPanel ??= new panel.AdminPanel({
        api: (path, body) => this.api(path, body),
        titlesChanged: () => void this.loadTitleTiers(),
        openDialog: (html) => this.hooks.openDialog(html),
        fighterName: (id) => CHARACTERS[id as CharacterId]?.name ?? id,
      });
    }
    await this.adminPanel.show(changes);
  }
}

/**
 * "+10 Void Shards · Voltkit 120/300" after a raid, a Spire floor or a match
 * (MYTHIC_SHARDS), or null when no fighter collected any. Compared with the
 * economy before, so a first load or a purchase says nothing. `listed`: a
 * story stage's results already say what they paid, so only a Mythical now
 * ready to unlock is news.
 */
export function shardsGained(
  before: Economy | undefined,
  after: Economy,
  listed = false,
): string | null {
  if (!before?.shards || !after.shards) return null;
  const lines = (Object.keys(after.shards) as CharacterId[])
    .map((c) => ({
      c,
      have: after.shards![c] ?? 0,
      got: (after.shards![c] ?? 0) - (before.shards![c] ?? 0),
    }))
    .filter((x) => x.got > 0 && CHARACTERS[x.c])
    .filter((x) => !listed || x.have >= MYTHIC_SHARDS.need);
  if (!lines.length) return null;
  return lines
    .map((x) =>
      t(
        x.have >= MYTHIC_SHARDS.need
          ? "welcome.shards.ready"
          : x.got === 1
            ? "welcome.shards.gainedOne"
            : "welcome.shards.gained",
        {
          got: x.got,
          fighter: CHARACTERS[x.c].name,
          have: Math.min(x.have, MYTHIC_SHARDS.need),
          need: MYTHIC_SHARDS.need,
        },
      ),
    )
    .join(" · ");
}

/**
 * A bounty collected, or a streak that just put one on you (BOUNTY), after
 * a match: null when neither (and on a first load).
 */
/**
 * After a match in Golden Hour: "+3 Cup points · 9 this weekend" (the
 * Weekend Cup, docs/weekend-cup.md). Null on a first load or a new weekend.
 */
export function cupNews(
  before: Economy | undefined,
  after: Economy,
): string | null {
  if (!before?.cup || !after.cup || before.cup.week !== after.cup.week)
    return null;
  const got = after.cup.points - before.cup.points;
  return got > 0
    ? t("welcome.cup.points", { got, points: after.cup.points })
    : null;
}
/**
 * Once per weekend and device: what your last Weekend Cup paid ("Weekend
 * Cup: 2nd place · +200 coins"). Remembered by its week in localStorage.
 */
export function cupPrizeNews(
  economy: Economy,
  account: string | undefined,
  store: Pick<Storage, "getItem" | "setItem"> | undefined = safeStorage(),
): string | null {
  const last = economy.cupLast;
  if (!last || !account || !store) return null;
  const key = `tt-cup-seen:${account}`;
  try {
    if ((store.getItem(key) ?? "") >= last.week) return null;
    store.setItem(key, last.week);
  } catch {
    return null;
  }
  // 1st: the title and the Cup frame too (docs/weekend-cup.md).
  const news =
    last.place === 1
      ? "welcome.cup.prizeChampion"
      : last.shards
        ? "welcome.cup.prizeShards"
        : "welcome.cup.prize";
  return t(news, {
    place: last.place,
    coins: last.coins,
    shards: last.shards,
  });
}
function safeStorage() {
  try {
    return typeof localStorage === "undefined" ? undefined : localStorage;
  } catch {
    return undefined;
  }
}
/** After a match: you beat a rival for the first time (RIVAL). */
export function rivalNews(
  before: Economy | undefined,
  after: Economy,
): string | null {
  if (!before) return null;
  const got = (after.rivalToday ?? 0) - (before.rivalToday ?? 0);
  return got > 0 ? t("welcome.rival.beat", { coins: got }) : null;
}
export function streakNews(
  before: Economy | undefined,
  after: Economy,
): string | null {
  if (!before?.pvpStreak || !after.pvpStreak) return null;
  const got = (after.bountyToday ?? 0) - (before.bountyToday ?? 0);
  if (got > 0) return t("welcome.bounty.claimed", { coins: got });
  const now = after.pvpStreak.now;
  if (now > before.pvpStreak.now && now >= BOUNTY.from) {
    const b = bountyFor(now);
    return t("welcome.bounty.onYou", { wins: now, coins: b.coins });
  }
  return null;
}
