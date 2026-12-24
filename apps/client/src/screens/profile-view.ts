/**
 * The player card and profile (UI remodel step 7, docs/ui-remodel/PLAN.md).
 * Markup and rules only (no DOM); screens/profile.ts wires it up.
 *
 * A panel: your card on the left (your Lobby fighter in the look you wear,
 * your title, name, level, rank and best mastery), and beside it your
 * matches, wins, win rate and raid clears as four tiles; your titles as
 * chips that equip on tap; mastery for every fighter; Journey and Ranked
 * summaries; raid trophies per boss; achievements; links to Ranks, Journey
 * and raid rewards. A guest saves their account here. Share card draws the
 * card as a picture (screens/profile.ts). Every number is the server's.
 */
import { founderState } from "../iap/founder-purchase";
import {
  CHARACTERS,
  FIGHTER_IDS,
  type CharacterId,
} from "../../../../packages/shared/src/index";
import {
  rankColor,
  NAME_CHANGE_DAYS,
  type NameStatus,
  type Progress,
  type Title,
} from "../../../../packages/shared/src/accounts";
import {
  playerLevel,
  type Journey,
} from "../../../../packages/shared/src/journey";
import { RIVAL } from "../../../../packages/shared/src/shop";
import {
  RAID_BOSSES,
  RAID_BOSS_ORDER,
  type RaidBossId,
} from "../../../../packages/shared/src/raid-roster";
import type {
  RaidLoadout,
  RaidProgress,
} from "../../../../packages/shared/src/raid";
import {
  AVATARS,
  AVATAR_STYLES,
  DEFAULT_AVATAR,
  photoIdOf,
  type AvatarStyle,
} from "../../../../packages/shared/src/avatars";
import { avatarImage, identityPortrait } from "../portraits";
import { fighterPortrait } from "../fighter-art";
import { sortTitles } from "../player-nameplate";
import { titleTag } from "../title-tag";
import { raidSplashImage } from "../raid-splash-art";
import { menuIcon } from "../menu-icons";
import {
  avatar,
  bar,
  button,
  emptyState,
  esc,
  panelHead,
  tabs,
  ring,
  tag,
} from "../ui/components";
import { mastery } from "./roster-view";
import { serverNow } from "../server-clock";
import { countdownText } from "../ui/countdown";
import { seasonState } from "./journey-view";
import { rankProgress, rankText } from "./ranks-view";
import { historyMarkup, type HistoryState } from "./match-history-view";
import { t, translated } from "../i18n";
import { itemMark, quietMark, type NewMarks } from "../new-marks/marks";
import { titleItem } from "../new-marks/item-place";

/** `fresh` and `led`: the titles' NEW marks (docs/new-marks.md). */
export interface ProfileData extends NewMarks {
  name: string;
  /** The equipped title's name and colour (the account's). */
  title: string | null;
  titleColor: string | null;
  titles: Title[];
  guest: boolean;
  /** "Administrator" / "Player" and the email, for the line under the tiles. */
  role: string;
  email?: string;
  /** Your Lobby fighter (the card's colour). */
  fighter: CharacterId;
  /** Your avatar (null: the default), framed as you wear it: a library
   * id or your picture ("photo:<id>"). */
  avatar: string | null;
  /** You may use your own picture (an account, 13 and over). */
  canUsePhoto?: boolean;
  look?: RaidLoadout;
  clears?: Partial<Record<RaidBossId, number>>;
  journey?: Journey;
  /** null while loading; problem when it couldn't load. */
  progress: Progress | null;
  progressProblem?: string;
  raids: RaidProgress | null;
  /** When you can next change your name (null until loaded, or unknown). */
  nameStatus: NameStatus | null;
  /** Players can delete their account here; administrators can't. */
  canDelete: boolean;
  /** Your match history (docs/match-history.md), when it can load. */
  history?: HistoryState;
  /** A player in a match whose card you can open (your friends). */
  canOpen?: (id: string) => boolean;
  /** An opened bot match offers to play that bot again. */
  replay?: boolean;
}
export interface ProfileView {
  /** The title being equipped ("" for no title), while the server answers. */
  equipping: string | null;
  /** The last answer ("Title on." or the server's reason). */
  status: string;
  /** The guest's save-account answer. */
  saveStatus: string;
  /** The name form is open. */
  renaming: boolean;
  /** A name change is on its way. */
  nameBusy: boolean;
  /** The last name answer ("Name changed." or the reason). */
  nameMessage: string;
  /** The delete-account form is open. */
  deleting: boolean;
  /** The account is being deleted. */
  deleteBusy: boolean;
  /** Why it wasn't deleted (or what to type). */
  deleteMessage: string;
  /** The tab open (every screen size: one part at a time, no long scroll). */
  tab: ProfileTab;
  /** The avatar library's style shown. */
  avatarStyle: AvatarStyle;
  /** The avatar being saved, while the server answers. */
  avatarBusy: string | null;
  /** The last avatar answer. */
  avatarStatus: string;
}
export type ProfileTab =
  "overview" | "matches" | "avatar" | "titles" | "mastery" | "trophies";
const PROFILE_TABS: ProfileTab[] = [
  "overview",
  "matches",
  "avatar",
  "titles",
  "mastery",
  "trophies",
];
export const profileView = (): ProfileView => ({
  equipping: null,
  status: "",
  saveStatus: "",
  renaming: false,
  nameBusy: false,
  nameMessage: "",
  deleting: false,
  deleteBusy: false,
  deleteMessage: "",
  tab: "overview",
  avatarStyle: "soft-3d",
  avatarBusy: null,
  avatarStatus: "",
});

/** What a player types to delete their account. */
export const DELETE_WORD = "DELETE";

/**
 * When you can next change your name: null when you can now (or before the
 * status loads: the server decides either way). Counted on the server's
 * clock.
 */
export function nameLockedFor(s: NameStatus | null, now = serverNow()) {
  if (!s?.nextAt) return null;
  const left = Date.parse(s.nextAt) - now;
  return left > 0 ? left : null;
}

const num = (n: number) => n.toLocaleString("en-US");
const safeColor = (c: string | null | undefined, fallback = "#a9b4c9") =>
  c && /^#[0-9a-f]{6}$/i.test(c) ? c : fallback;
const elVar = (c: CharacterId) =>
  `var(--el-${CHARACTERS[c].element.toLowerCase()})`;

/** The four headline numbers. */
export function profileTiles(p: Progress | null, raids: RaidProgress | null) {
  const rate = p && p.matches ? Math.round((100 * p.wins) / p.matches) : 0;
  const clears = raids ? (raids.totalClears ?? raids.clears) : null;
  return [
    { value: p ? num(p.matches) : "–", label: t("players.tile.matches") },
    { value: p ? num(p.wins) : "–", label: t("players.tile.wins") },
    { value: p ? `${rate}%` : "–", label: t("players.tile.winRate") },
    {
      value: clears === null ? "–" : num(clears),
      label: t("players.tile.raidClears"),
    },
  ];
}
/** Your best mastery: the tier and the fighter you've played most. */
export function bestMastery(p: Progress | null) {
  if (!p) return null;
  let best: { id: CharacterId; matches: number } | null = null;
  for (const id of FIGHTER_IDS) {
    // The matches that count for mastery (MASTERY_RULE).
    const f = p.fighters[id];
    const matches = f?.mastery ?? f?.matches ?? 0;
    if (matches > 0 && (!best || matches > best.matches))
      best = { id, matches };
  }
  if (!best) return null;
  const tier = mastery(best.matches).tier;
  return tier
    ? {
        id: best.id,
        text: t("players.mastery.best", {
          tier: masteryName(tier.name),
          fighter: CHARACTERS[best.id].name,
        }),
      }
    : null;
}
/** A mastery tier's name (Bronze…Crystal) in the player's language. */
export const masteryName = (name: string) =>
  translated(`players.mastery.tier.${name}`, name);
/** "Spark II · 1,040", or Unranked with placement matches left. */
export function rankLine(p: Progress | null) {
  const r = p?.rating;
  if (!r) return null;
  const placing = (r.placementLeft ?? 0) > 0;
  return {
    text: placing
      ? `${t("players.rank.unranked")} · ${num(r.rating)}`
      : `${rankText(r.rank)} · ${num(r.rating)}`,
    color: placing ? rankColor(undefined) : rankColor(r.rank),
    note: placing
      ? t(
          r.placementLeft === 1
            ? "players.rank.placementLeft.one"
            : "players.rank.placementLeft.other",
          { n: r.placementLeft ?? 0 },
        )
      : r.next
        ? t("players.rank.moreFor", {
            points: num(r.next.at - r.rating),
            rank: r.next.name,
          })
        : t("players.rank.top"),
  };
}

/**
 * Honors received after matches (a GG in the room's quick chat; migration
 * 20261202130000), on the card once there is one: who gave them stays
 * private, only the count shows.
 */
export function honorTag(p: Progress | null) {
  const n = p?.rating?.honors ?? 0;
  if (n <= 0) return "";
  const one = n === 1;
  const words = t(one ? "players.honors.one" : "players.honors.other", {
    n: num(n),
  });
  const from = t(
    one ? "players.honors.from.one" : "players.honors.from.other",
    { n: num(n) },
  );
  // Short, beside the mastery tag: a third row of tags shrank the avatar on
  // phones. The words are its label and tooltip; the toast that brings one
  // shows the same 👏 (main.ts, "honored").
  return `<span class="ui-tag pf-honor-tag" role="img" aria-label="${esc(words)}" title="${esc(from)}">👏 ${esc(num(n))}</span>`;
}

/**
 * Your rivals (migration 20261202150000): whoever has beaten you RIVAL.from
 * times, with your record against them as the result sheet words it (you
 * first). Beat one and it says so; before that, beating them pays coins.
 * Nothing shows until you have a rival.
 */
export function rivalsMarkup(p: Progress | null) {
  const rivals = p?.rivals ?? [];
  if (!rivals.length) return "";
  const rows = rivals
    .map((r) => {
      const record = `${num(r.myWins)}–${num(r.theirWins)}`;
      const label = r.beaten
        ? t("players.rivals.beaten", { name: r.name, record })
        : t("players.rivals.open", {
            name: r.name,
            record,
            coins: RIVAL.coins,
          });
      return `<li class="pf-rival${r.beaten ? " is-beaten" : ""}" title="${esc(label)}" aria-label="${esc(label)}"><span class="pf-rival-face" aria-hidden="true">${avatarImage(r.avatar)}</span><b class="pf-rival-name">${esc(r.name)}</b><span class="ui-num pf-rival-score" aria-hidden="true">${record}</span>${r.beaten ? '<span class="pf-rival-mark" aria-hidden="true">✓</span>' : ""}</li>`;
    })
    .join("");
  return `<section class="pf-rivals" aria-labelledby="pf-rivals-h"><span class="ui-kicker" id="pf-rivals-h">${t("players.rivals.title")}</span><ul class="pf-rival-list">${rows}</ul></section>`;
}

/* ------------------------------------------------------------- pieces */

/**
 * The avatar library: every avatar of one style (Soft 3D or Anime 2D), a
 * tap wears it, saved at once (as titles are).
 */
function avatarPicker(d: ProfileData, view: ProfileView) {
  const current = d.avatar ?? DEFAULT_AVATAR;
  const styles = `<div class="ui-seg pf-avatar-styles" role="group" aria-label="${t("players.avatar.style")}">${AVATAR_STYLES.map(
    (s) =>
      `<button type="button" aria-pressed="${view.avatarStyle === s.id}" data-profile-avatar-style="${s.id}">${esc(translated(`players.avatar.style.${s.id}`, s.name))}</button>`,
  ).join("")}</div>`;
  const tiles = AVATARS.filter((a) => a.style === view.avatarStyle)
    .map((a) => {
      const on = a.id === current;
      const busy = view.avatarBusy === a.id;
      return `<button type="button" class="pf-avatar${on ? " is-on" : ""}" aria-pressed="${on}" aria-label="${esc(a.name)}" title="${esc(a.name)}" data-profile-avatar="${a.id}"${view.avatarBusy !== null ? " disabled" : ""}${busy ? ' aria-busy="true"' : ""}>${avatarImage(a.id)}</button>`;
    })
    .join("");
  return `${photoRow(d, view)}${styles}<div class="pf-avatars" role="group" aria-labelledby="pf-avatar-h">${tiles}</div><p class="ui-note pf-avatar-status" role="status">${esc(view.avatarStatus)}</p>`;
}

/**
 * Your own picture: a photo from your device (up to 10 MB, made small on
 * it), worn at once and seen by everyone, so the rules are said here.
 */
function photoRow(d: ProfileData, view: ProfileView) {
  const mine = photoIdOf(d.avatar);
  if (!d.canUsePhoto)
    return `<p class="ui-note pf-photo-note">${t("players.photo.needAccount")}</p>`;
  const busy = view.avatarBusy === "photo";
  return `<div class="pf-photo">${mine ? `<span class="pf-avatar is-on pf-photo-now" aria-label="${t("players.photo.worn")}">${avatarImage(d.avatar)}</span>` : ""}<span class="pf-photo-text"><b>${t("players.photo.title")}</b><small class="ui-note">${t("players.photo.note")}</small></span>${button(mine ? t("players.photo.change") : t("players.photo.use"), { size: "s", icon: "add-friend", disabled: view.avatarBusy !== null, attrs: { "data-profile-photo": true, "aria-busy": busy ? "true" : undefined } })}<input type="file" accept="image/*" hidden data-profile-photo-input aria-label="${t("players.photo.choose")}"></div>`;
}

/** The card other players see: your avatar, title, name and tags. */
export function playerCard(d: ProfileData, label = t("players.card.yours")) {
  const level = d.journey ? playerLevel(d.journey.xp).level : null;
  const rank = rankLine(d.progress);
  const best = bestMastery(d.progress);
  const tags = [
    level !== null ? tag(t("players.card.lv", { level }), "mark") : "",
    rank
      ? `<span class="ui-tag pf-rank-tag" style="color:${rank.color}">${esc(rank.text)}</span>`
      : "",
    best ? tag(best.text) : "",
    honorTag(d.progress),
  ].join("");
  return `<aside class="pf-card" style="--el:${elVar(d.fighter)}" aria-label="${esc(label)}"><span class="pf-card-art pf-card-avatar" aria-hidden="true">${identityPortrait({ avatar: d.avatar, raidLook: d.look, raidClears: d.clears })}</span><span class="pf-card-text">${d.title ? `<small class="pf-card-title">${titleTag(d.title, d.titleColor, { fit: true })}</small>` : ""}<b class="pf-card-name">${esc(d.name)}</b><span class="pf-card-tags">${tags}</span></span></aside>`;
}

function tiles(d: ProfileData) {
  return `<div class="pf-tiles">${profileTiles(d.progress, d.raids)
    .map(
      (t) =>
        `<div class="pf-tile"><b class="ui-num">${esc(t.value)}</b><small>${esc(t.label)}</small></div>`,
    )
    .join("")}</div>`;
}

const section = (title: string, note: string, id: string) =>
  `<div class="pf-section"><h3 class="ui-h" id="${id}">${esc(title)}</h3><small class="ui-note">${esc(note)}</small></div>`;

/** Titles as chips: a tap wears it, saved at once. */
function titleChips(d: ProfileData, view: ProfileView) {
  const sorted = sortTitles(d.titles);
  const current = sorted.find((t) => t.name === d.title)?.id ?? "";
  const noTitle = t("players.titles.none");
  const chip = (t: Title | null) => {
    const id = t?.id ?? "";
    const on = id === current;
    const busy = view.equipping === id;
    const color = t ? safeColor(t.color) : "var(--ui-dim)";
    return `<button type="button" class="pf-title-chip${on ? " is-on" : ""}" style="--title:${color}" aria-pressed="${on}" data-profile-title="${esc(id)}"${t?.description ? ` title="${esc(t.description)}"` : ""}${view.equipping !== null ? " disabled" : ""}${busy ? ' aria-busy="true"' : ""}>${t ? titleTag(t.name, t.color, { fit: true, still: true }) : `<span>${noTitle}</span>`}${id ? itemMark(d, titleItem(id)) : ""}</button>`;
  };
  return `<div class="pf-titles" role="group" aria-labelledby="pf-titles-h">${chip(null)}${sorted.map(chip).join("")}</div>${sorted.length ? "" : `<p class="ui-note">${t("players.titles.empty")}</p>`}<p class="ui-note pf-status" role="status">${esc(view.status)}</p>`;
}

function masteryGrid(d: ProfileData) {
  return `<ul class="pf-mastery">${FIGHTER_IDS.map((id) => {
    const f = d.progress?.fighters[id];
    const matches = f?.matches ?? 0;
    const wins = f?.wins ?? 0;
    // The tier counts the matches MASTERY_RULE counts (Easy bots don't).
    const m = mastery(f?.mastery ?? matches);
    const which = m.tier
      ? t("players.mastery.of", { tier: masteryName(m.tier.name) })
      : t("players.mastery.none");
    const facts = {
      fighter: CHARACTERS[id].name,
      mastery: which,
      played: matches,
      won: wins,
    };
    const label = m.next
      ? t("players.mastery.labelNext", {
          ...facts,
          left: m.next.left,
          next: masteryName(m.next.name),
        })
      : t("players.mastery.label", facts);
    const letter = m.tier
      ? translated(`players.mastery.letter.${m.tier.name}`, m.tier.name[0])
      : "–";
    const ringLabel = m.tier ? which : t("players.mastery.noneRing");
    return `<li class="pf-mastery-chip${m.tier ? "" : " is-none"}" style="--el:${elVar(id)}" title="${esc(label)}" aria-label="${esc(label)}">${avatar(fighterPortrait(id), { element: CHARACTERS[id].element, size: 36 })}${ring(m.progress, 100, `<b class="ui-num">${esc(letter)}</b>`, { label: ringLabel, color: m.tier?.color ?? "var(--ui-faint)", size: 26 })}</li>`;
  }).join("")}</ul>`;
}

function summaries(d: ProfileData) {
  const lvl = d.journey ? playerLevel(d.journey.xp) : null;
  const s = d.journey ? seasonState(d.journey) : null;
  const journey = `<button type="button" class="pf-mini" data-profile-go="journey"><span class="ui-kicker">${t("players.journey")}</span><span class="pf-mini-row"><b>${lvl ? t("players.level", { level: lvl.level }) : t("players.journey")}</b><span class="ui-note">${s ? t("players.journey.tier", { tier: s.tier, tiers: s.rules.tiers, theme: esc(s.theme.name) }) : t("players.journey.note")}</span></span>${bar(lvl ? lvl.percent : 0, 100, { label: t("players.journey.progress") })}</button>`;
  const r = d.progress?.rating;
  const rank = rankLine(d.progress);
  const p = r ? rankProgress(r) : null;
  const ranked = `<button type="button" class="pf-mini" data-profile-go="ranks"><span class="ui-kicker">${t("players.ranked")}</span><span class="pf-mini-row"><b style="color:${rank?.color ?? "var(--ui-text)"}">${esc(rank?.text ?? t("players.ranks"))}</b><span class="ui-note">${esc(p?.text ?? (d.progress ? t("players.ranked.none") : t("players.loading")))}</span></span>${bar(p?.value ?? 0, p?.max ?? 1, { label: t("players.rank.progress"), color: rank?.color })}</button>`;
  return `<div class="pf-minis">${journey}${ranked}</div>`;
}

function trophies(d: ProfileData) {
  return `<ul class="pf-trophies">${RAID_BOSS_ORDER.map((b: RaidBossId) => {
    const clears = d.raids?.bosses?.[b]?.clears ?? 0;
    return `<li><button type="button" class="pf-trophy${clears ? "" : " is-none"}" style="--boss:${RAID_BOSSES[b].color}" data-profile-boss="${b}" aria-label="${esc(t(clears === 1 ? "players.trophy.label.one" : "players.trophy.label.other", { boss: RAID_BOSSES[b].name, n: clears }))}">${raidSplashImage(b)}<span class="pf-trophy-name">${esc(RAID_BOSSES[b].name)}</span><b class="ui-num">${num(clears)}</b></button></li>`;
  }).join("")}</ul>`;
}

function achievements(d: ProfileData) {
  const list = d.progress?.achievements ?? [];
  if (!list.length) return "";
  const earned = list.filter((a) => a.earnedAt).length;
  return `${section(t("players.achievements"), t("players.achievements.note", { earned, total: list.length }), "pf-ach-h")}<ul class="pf-achievements" aria-labelledby="pf-ach-h">${list
    .map(
      (a) =>
        `<li class="${a.earnedAt ? "is-earned" : ""}"><b>${esc(a.name)}</b><small>${esc(a.description)}</small></li>`,
    )
    .join("")}</ul>`;
}

/** Guests keep their progress by adding an email (Supabase sends a link). */
function saveAccount(view: ProfileView) {
  return `<form class="pf-save" data-profile-save><span class="pf-save-text"><b>${t("players.save.title")}</b><small class="ui-note">${t("players.save.note")}</small></span><span class="pf-save-row"><input name="email" type="email" required autocomplete="email" placeholder="you@example.com" aria-label="${t("players.save.email")}"><button type="submit" class="ui-btn is-s is-primary">${menuIcon("save")}<span>${t("players.save")}</span></button></span><small class="ui-note pf-save-status" role="status">${esc(view.saveStatus)}</small></form>`;
}

/** Your name: change it once every 14 days (the server keeps the count). */
function nameRow(d: ProfileData, view: ProfileView) {
  const locked = nameLockedFor(d.nameStatus);
  const note = locked
    ? t("players.name.lockedFor", { time: countdownText(locked) })
    : t("players.name.every", { days: NAME_CHANGE_DAYS });
  // The form is always in the markup (hidden when closed), so opening it
  // changes attributes and focus and the typed text stay put.
  const form = `<form class="pf-name-form" data-profile-name-form${view.renaming ? "" : " hidden"}><input name="name" maxlength="20" required autocomplete="nickname" spellcheck="false" aria-label="${t("players.name.new")}" value="${esc(d.name)}"${view.nameBusy ? " disabled" : ""}>${button(t("players.cancel"), { icon: "cancel", size: "s", disabled: view.nameBusy, attrs: { "data-profile-name-cancel": true } })}<button type="submit" class="ui-btn is-s is-primary"${view.nameBusy ? ' disabled aria-busy="true"' : ""}>${menuIcon("save")}<span>${t("players.save")}</span></button></form>`;
  return `${section(t("players.name"), note, "pf-name-h")}<div class="pf-name" aria-labelledby="pf-name-h"><div class="pf-name-row"${view.renaming ? " hidden" : ""}><b class="pf-name-now">${esc(d.name)}</b><small class="ui-note pf-name-note" aria-hidden="true">${esc(note)}</small>${button(t("players.name.change"), { icon: "edit", size: "s", disabled: !!locked, attrs: { "data-profile-rename": true, title: locked ? note : undefined } })}</div>${form}<p class="ui-note pf-name-message" role="status">${esc(view.nameMessage)}</p></div>`;
}

/**
 * Delete your account (App Store 5.1.1(v)): a quiet row at the end of the
 * card; the form asks you to type DELETE, since it can't be undone.
 */
function deleteRow(d: ProfileData, view: ProfileView) {
  if (!d.canDelete) return "";
  const what = d.guest
    ? t("players.delete.guest")
    : t("players.delete.account");
  // A store purchase goes with the account: said before it is typed away.
  const lost = founderState().status?.owned
    ? `<p class="ui-note pf-delete-purchases" role="alert">${esc(t("players.delete.purchases"))}</p>`
    : "";
  const form = `<form class="pf-delete-form" data-profile-delete-form${view.deleting ? "" : " hidden"}><p class="ui-note">${esc(what)}</p>${lost}<label class="pf-delete-label"><span>${t("players.delete.type", { word: `<b>${DELETE_WORD}</b>` })}</span><input name="confirm" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${t("players.delete.type", { word: DELETE_WORD })}"${view.deleteBusy ? " disabled" : ""}></label><span class="pf-delete-actions">${button(t("players.cancel"), { icon: "cancel", size: "s", disabled: view.deleteBusy, attrs: { "data-profile-delete-cancel": true } })}<button type="submit" class="ui-btn is-s is-danger"${view.deleteBusy ? ' disabled aria-busy="true"' : ""}>${menuIcon("trash")}<span>${t("players.delete.forever")}</span></button></span></form>`;
  return `${section(t("players.delete"), t("players.delete.note"), "pf-delete-h")}<div class="pf-delete" aria-labelledby="pf-delete-h">${view.deleting ? "" : button(t("players.delete"), { icon: "trash", size: "s", kind: "danger", attrs: { "data-profile-delete": true } })}${form}<p class="ui-note pf-delete-message" role="status">${esc(view.deleteMessage)}</p></div>`;
}

function main(d: ProfileData, view: ProfileView) {
  if (!d.progress && d.progressProblem)
    return `${tiles(d)}${emptyState(t("players.records.problem"), d.progressProblem, button(t("players.retry"), { icon: "again", size: "s", attrs: { "data-profile-retry": true } }))}${deleteRow(d, view)}`;
  const titles = `${section(t("players.titles.title"), t("players.titles.note"), "pf-titles-h")}${titleChips(d, view)}`;
  const avatars = `${section(t("players.avatar"), t("players.avatar.note"), "pf-avatar-h")}${avatarPicker(d, view)}`;
  const mastery = `${section(t("players.mastery"), t("players.mastery.note"), "pf-mastery-h")}${masteryGrid(d)}`;
  const trophy = `${section(t("players.trophies"), t("players.trophies.note"), "pf-trophy-h")}${trophies(d)}${achievements(d)}`;
  const who = `<p class="ui-note pf-who">${esc(d.role)}${d.email ? ` · ${esc(d.email)}` : ""}</p>`;
  const overview = `${tiles(d)}${d.guest ? saveAccount(view) : ""}${nameRow(d, view)}`;
  const matches = d.history
    ? historyMarkup(d.history, {
        canOpen: d.canOpen,
        replay: d.replay,
      })
    : "";
  // One tab at a time on every screen (its tabs sit in the head): the
  // column used to hold everything on a desktop, a long scroll.
  return {
    // Who you are and Delete account share one line.
    overview: `${overview}${summaries(d)}${rivalsMarkup(d.progress)}<div class="pf-account">${who}${deleteRow(d, view)}</div>`,
    matches,
    avatar: avatars,
    titles,
    mastery,
    trophies: trophy,
  }[view.tab];
}

export function profileMarkup(view: ProfileView, d: ProfileData) {
  const share = t("players.card.share");
  const tools = button(share, {
    size: "s",
    icon: "share",
    attrs: { "data-profile-share": true, "aria-label": share },
  });
  const tabRow =
    d.progress || !d.progressProblem
      ? tabs(
          PROFILE_TABS.filter((id) => id !== "matches" || d.history).map(
            (id) => ({
              id,
              label: t(`players.tab.${id}`),
              selected: view.tab === id,
              mark:
                id === "titles"
                  ? quietMark(d, (p) => p.picker === "titles")
                  : undefined,
            }),
          ),
          t("players.card"),
          "profile-tab",
        )
      : "";
  const body = main(d, view);
  // A class, not `.pf-main:has(> .pf-account)`: that rule (with its `> *`)
  // made Chrome re-check it on every style change anywhere in the page,
  // battles included, where the Profile screen sits closed. It cost about
  // 40% of all style recalculation in a duel (25 Nov 2026,
  // docs/network-performance.md "Style recalculation and :has()").
  const account = body.includes('class="pf-account"') ? " has-account" : "";
  return `<section class="ui-panel profile-panel${tabRow ? " has-tabs" : ""}" role="dialog" aria-label="${t("players.card")}">${panelHead(d.name, t("players.card"), tabRow + tools)}<div class="ui-panel-body pf-body">${playerCard(d)}<div class="pf-main${account}" data-profile-main${tabRow ? ` role="tabpanel" data-tab="${view.tab}"` : ""}>${body}</div></div></section>`;
}
