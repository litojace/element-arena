/**
 * How to play: the game's reference screen, for any time after the first
 * minutes (the Lobby tour and Getting started do the first minutes).
 *
 * Built like the help screens of big games (docs/onboarding.md): topics in
 * tabs, one idea per card, a picture where it helps, a sentence or two, and
 * a Go button that opens the feature the card is about. The Controls tab
 * starts on the device being used (touch, keyboard or controller), with the
 * player's own key bindings.
 *
 * Everything here is data: a new mode or system is a card in HELP_TOPICS,
 * not a new screen. Numbers come from the shared rules so the text cannot
 * drift from the game. Markup only; main.ts opens it and runs the Go buttons.
 */
import { CHARACTERS, EX, RING, RULES } from "@arena/shared";
import {
  RAID_RITE_OFFER,
  RAID_RITE_PICKS,
} from "../../../packages/shared/src/raid";
import { ORB_SHOWER, PLAZA_GIFT } from "../../../packages/shared/src/plaza";
import { esc } from "./ui/components";
import { menuIcon, type IconName } from "./menu-icons";
import { helpArt, type HelpArt } from "./illustrated-help";
import { t } from "./i18n";
import "./how-to-play.css";

/** What a card's Go button opens (main.ts runs these). */
export type HelpGo =
  | "play"
  | "training"
  | "practice"
  | "fighters"
  | "raids"
  | "spire"
  | "missions"
  | "journey"
  | "shop"
  | "wardrobe"
  | "ranks"
  | "friends"
  | "plaza"
  | "controls";
export type HelpTopicId =
  "basics" | "battle" | "controls" | "modes" | "progress" | "social";
export interface HelpCard {
  title: string;
  text: string;
  icon?: IconName;
  art?: HelpArt;
  go?: { to: HelpGo; label: string };
}
export interface HelpTopic {
  id: HelpTopicId;
  label: string;
  /** One line under the tabs: what this topic is for. */
  lead: string;
  cards: HelpCard[];
}

const FIGHTERS = Object.keys(CHARACTERS).length;
const ROUND_MINUTES = Math.round(RULES.roundSeconds / 60);
const BEST_OF = RULES.roundsToWin * 2 - 1;

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: "basics",
    label: t("welcome.help.basics"),
    lead: t("welcome.help.basics.lead"),
    cards: [
      {
        title: t("welcome.help.win.title"),
        icon: "battle",
        text: t("welcome.help.win.text", {
          bestOf: BEST_OF,
          rounds: RULES.roundsToWin,
          minutes: ROUND_MINUTES,
        }),
        go: { to: "training", label: t("training.help") },
      },
      {
        title: t("welcome.help.play.title"),
        icon: "enter",
        text: t("welcome.help.play.text"),
        go: { to: "play", label: t("welcome.help.go.mode") },
      },
      {
        title: t("welcome.help.fighter.title"),
        icon: "user",
        text: t("welcome.help.fighter.text", { count: FIGHTERS }),
        go: { to: "fighters", label: t("welcome.help.go.fighters") },
      },
      {
        title: t("welcome.help.practise.title"),
        icon: "target",
        text: t("welcome.help.practise.text"),
        go: { to: "practice", label: t("welcome.help.go.practice") },
      },
    ],
  },
  {
    id: "battle",
    label: t("welcome.help.battle"),
    lead: t("welcome.help.battle.lead"),
    cards: [
      {
        title: t("welcome.help.attack.title"),
        art: "attack",
        text: t("welcome.help.attack.text", {
          seconds: RULES.basicHitCooldownCut,
        }),
      },
      {
        title: t("welcome.help.ultimate.title"),
        art: "ultimate",
        text: t("welcome.help.ultimate.text"),
      },
      {
        title: t("welcome.help.ex.title"),
        art: "ex",
        text: t("welcome.help.ex.text", {
          cost: EX.cost,
          damage: Math.round((EX.damage - 1) * 100),
          radius: Math.round((EX.radius - 1) * 100),
        }),
      },
      {
        title: t("welcome.help.jump.title"),
        art: "jump",
        text: t("welcome.help.jump.text", { seconds: RULES.dashCooldown }),
      },
      {
        title: t("welcome.help.cover.title"),
        art: "cover",
        text: t("welcome.help.cover.text"),
      },
      {
        title: t("welcome.help.orbs.title"),
        art: "orbs",
        text: t("welcome.help.orbs.text", {
          heal: Math.round(RULES.orbHeal * 100),
          energy: RULES.orbEnergy,
        }),
      },
      {
        title: t("welcome.help.ring.title"),
        art: "ring",
        text: t("welcome.help.ring.text", { seconds: RING.startsBefore }),
      },
      {
        title: t("welcome.help.time.title"),
        icon: "info",
        text: t("welcome.help.time.text"),
      },
    ],
  },
  {
    id: "controls",
    label: t("welcome.help.controls"),
    lead: "", // Filled per device (controlsTopic).
    cards: [],
  },
  {
    id: "modes",
    label: t("welcome.help.modes"),
    lead: t("welcome.help.modes.lead"),
    cards: [
      {
        title: t("welcome.help.quick.title"),
        icon: "battle",
        text: t("welcome.help.quick.text"),
        go: { to: "play", label: t("welcome.help.go.mode") },
      },
      {
        title: t("welcome.help.bots.title"),
        icon: "bot",
        text: t("welcome.help.bots.text"),
        go: { to: "play", label: t("welcome.help.go.mode") },
      },
      {
        title: t("welcome.help.rooms.title"),
        icon: "friends",
        text: t("welcome.help.rooms.text"),
        go: { to: "play", label: t("welcome.help.go.mode") },
      },
      {
        title: t("welcome.help.raids.title"),
        icon: "bestiary",
        text: t("welcome.help.raids.text", {
          picks: RAID_RITE_PICKS,
          offer: RAID_RITE_OFFER,
        }),
        go: { to: "raids", label: t("welcome.help.go.raids") },
      },
      {
        title: t("welcome.help.spire.title"),
        icon: "spire",
        text: t("welcome.help.spire.text"),
        go: { to: "spire", label: t("welcome.help.go.spire") },
      },
    ],
  },
  {
    id: "progress",
    label: t("welcome.help.progress"),
    lead: t("welcome.help.progress.lead"),
    cards: [
      {
        title: t("welcome.help.level.title"),
        icon: "sparkle",
        text: t("welcome.help.level.text"),
      },
      {
        title: t("welcome.help.missions.title"),
        icon: "missions",
        text: t("welcome.help.missions.text"),
        go: { to: "missions", label: t("welcome.help.go.missions") },
      },
      {
        title: t("welcome.help.journey.title"),
        icon: "leaderboard",
        text: t("welcome.help.journey.text"),
        go: { to: "journey", label: t("welcome.help.go.journey") },
      },
      {
        title: t("welcome.help.ranks.title"),
        art: "ranks",
        text: t("welcome.help.ranks.text"),
        go: { to: "ranks", label: t("welcome.help.go.ranks") },
      },
      {
        title: t("welcome.help.shop.title"),
        icon: "shop",
        text: t("welcome.help.shop.text"),
        go: { to: "shop", label: t("welcome.help.go.shop") },
      },
    ],
  },
  {
    id: "social",
    label: t("welcome.help.social"),
    lead: t("welcome.help.social.lead"),
    cards: [
      {
        title: t("welcome.help.plaza.title"),
        icon: "home",
        text: t("welcome.help.plaza.text"),
        go: { to: "plaza", label: t("welcome.help.go.plaza") },
      },
      {
        title: t("welcome.help.gifts.title"),
        icon: "sparkle",
        text: t("welcome.help.gifts.text", {
          every: PLAZA_GIFT.thanksEvery,
          coins: PLAZA_GIFT.thanksCoins,
          daily: PLAZA_GIFT.thanksCoinsDaily,
          free: PLAZA_GIFT.freeDaily,
        }),
      },
      {
        title: t("welcome.help.catch.title"),
        icon: "coin",
        text: t("welcome.help.catch.text", {
          coins: PLAZA_GIFT.luckyCoins,
          daily: PLAZA_GIFT.luckyDaily,
          orbs: ORB_SHOWER.perShower,
        }),
      },
      {
        title: t("welcome.help.friends.title"),
        icon: "friends",
        text: t("welcome.help.friends.text"),
        go: { to: "friends", label: t("welcome.help.go.friends") },
      },
      {
        title: t("welcome.help.chat.title"),
        icon: "chat",
        text: t("welcome.help.chat.text"),
      },
    ],
  },
];

/* ------------------------------------------------------------ controls */

export type HelpDevice = "touch" | "keys" | "pad";
export interface HelpKeys {
  move: string;
  basic: string;
  skills: string;
  dash: string;
  jump: string;
}
export interface HelpControls {
  /** The device in use: its tab opens first. */
  device: HelpDevice;
  /** Keyboard bindings (the player's own). */
  keys: HelpKeys;
  /** Controller button names. */
  pad: HelpKeys;
  /** Skills are previewed while held and cast on release. */
  preview: boolean;
}
type Row = [key: string, what: string];
export function controlRows(device: HelpDevice, c: HelpControls): Row[] {
  if (device === "touch")
    return [
      [t("welcome.help.touch.move"), t("welcome.help.touch.moveWhat")],
      [t("welcome.help.touch.attack"), t("welcome.help.touch.attackWhat")],
      [t("welcome.help.touch.skills"), t("welcome.help.touch.skillsWhat")],
      [t("welcome.help.touch.dash"), t("welcome.help.touch.dashWhat")],
      [t("welcome.help.touch.target"), t("welcome.help.touch.targetWhat")],
      [t("welcome.help.touch.settings"), t("welcome.help.touch.settingsWhat")],
    ];
  const k = device === "pad" ? c.pad : c.keys;
  return [
    [
      k.move,
      t(
        device === "pad"
          ? "welcome.help.keys.movePad"
          : "welcome.help.keys.move",
      ),
    ],
    [k.basic, t("welcome.help.keys.basic")],
    [
      k.skills,
      t(
        c.preview
          ? "welcome.help.keys.skillsPreview"
          : "welcome.help.keys.skills",
      ),
    ],
    [k.dash, t("welcome.help.keys.dash")],
    [k.jump, t("welcome.help.keys.jump")],
    [device === "pad" ? "MENU" : "ESC", t("welcome.help.keys.settings")],
  ];
}
const DEVICES: [HelpDevice, string][] = [
  ["touch", t("welcome.help.device.touch")],
  ["keys", t("welcome.help.device.keys")],
  ["pad", t("welcome.help.device.pad")],
];

function controlsBody(c: HelpControls, device: HelpDevice) {
  const seg = `<div class="htp-devices" role="group" aria-label="${t("welcome.help.device")}">${DEVICES.map(([d, label]) => `<button type="button" aria-pressed="${d === device}" data-htp-device="${d}">${label}</button>`).join("")}</div>`;
  const rows = controlRows(device, c)
    .map(
      ([key, what]) =>
        `<li><kbd>${esc(key)}</kbd><span>${esc(what)}</span></li>`,
    )
    .join("");
  return `${seg}<ul class="htp-keys">${rows}</ul>${device === "touch" ? "" : `<div class="htp-actions">${goButton({ to: "controls", label: t("welcome.help.go.keys") })}</div>`}`;
}

/* -------------------------------------------------------------- markup */

const goButton = (go: NonNullable<HelpCard["go"]>) =>
  `<button type="button" class="htp-go" data-htp-go="${go.to}">${esc(go.label)}${menuIcon("enter")}</button>`;

function cardMarkup(c: HelpCard, canGo: boolean) {
  const picture = c.art
    ? helpArt(c.art)
    : `<span class="htp-icon" aria-hidden="true">${menuIcon(c.icon ?? "info")}</span>`;
  return `<article class="htp-card${c.art ? " has-art" : ""}">${picture}<div class="htp-card-text"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>${c.go && canGo ? goButton(c.go) : ""}</div></article>`;
}

export interface HelpState {
  topic: HelpTopicId;
  device: HelpDevice;
  /** Offer "Replay the Lobby tour" (only in the hub). */
  canTour: boolean;
  /** Go buttons that leave for another screen (not from inside a room). */
  canGo: boolean;
}

/** The topic's body (the tabs stay; only this part changes on a tab). */
export function helpTopicMarkup(s: HelpState, c: HelpControls) {
  const topic =
    HELP_TOPICS.find((topic) => topic.id === s.topic) ?? HELP_TOPICS[0];
  if (topic.id === "controls")
    return `<p class="htp-lead">${t("welcome.help.controls.lead")}</p>${controlsBody(c, s.device)}`;
  return `<p class="htp-lead">${esc(topic.lead)}</p><div class="htp-cards">${topic.cards.map((card) => cardMarkup(card, s.canGo)).join("")}</div>`;
}

/** The whole screen, for the game's dialog (main.ts). */
export function howToPlayMarkup(s: HelpState, c: HelpControls) {
  const tabs = `<div class="htp-tabs" role="tablist" aria-label="${t("welcome.help.topics")}">${HELP_TOPICS.map((topic) => `<button type="button" role="tab" id="htp-tab-${topic.id}" aria-controls="htp-body" aria-selected="${topic.id === s.topic}" tabindex="${topic.id === s.topic ? 0 : -1}" data-htp-topic="${topic.id}">${esc(topic.label)}</button>`).join("")}</div>`;
  const foot = `<div class="htp-foot dialog-actions">${s.canTour ? `<button type="button" class="htp-foot-btn" data-htp-tour>${menuIcon("again")}<span>${t("welcome.help.replayTour")}</span></button>` : ""}${s.canGo ? `<button type="button" class="htp-foot-btn" data-htp-guide>${menuIcon("sparkle")}<span>${t("welcome.help.guide")}</span></button>` : ""}</div>`;
  return `<div class="help-screen htp" data-topic="${s.topic}"><h2>${t("welcome.help.title")}</h2>${tabs}<div class="htp-body" id="htp-body" role="tabpanel" aria-labelledby="htp-tab-${s.topic}" tabindex="0">${helpTopicMarkup(s, c)}</div>${s.canTour || s.canGo ? foot : ""}</div>`;
}
