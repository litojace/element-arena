/**
 * The Spire in the Raid Hub: its card (the last tile of the boss list) and
 * its page (Climb · Weekly · Floors · Blessings; the weekly challenge's tab is
 * spire/weekly/tab.ts). Markup only: spire-model.ts derives
 * floor data, raid-hall.ts handles interaction, and spire.css handles layout.
 *
 * The Spire's first floors are open to everyone; those above need a Cragmuff
 * clear (spire-gate.ts; the server checks it again before a climb starts).
 * One climb is one zone: you pick the zone on the Climb tab (zone 1 always, a
 * later zone once you reached its first floor), the climb starts at its first
 * floor and saves each floor as it is cleared.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  SPIRE_BLESSINGS,
  SPIRE_COMMON_IDS,
  SPIRE_BUILT_TOP,
  SPIRE_ROLES,
  SPIRE_SEATS,
  type SpireFloor,
  type SpireRole,
  type SpireZone,
} from "../../../../packages/shared/src/spire";
import { t } from "../i18n";
import {
  spireAscendantName,
  spireBlessingAmount,
  spireBlessingLine,
  spireBlessingName,
  spirePairName,
  spirePairText,
  spireBlessingTag,
  spireFloorName,
  spireRoleName,
  spireZoneName,
} from "../spire-words";
import { elementIcon } from "../element-icons";
import { fighterPortrait } from "../fighter-art";
import { menuIcon } from "../menu-icons";
import { blessingTile } from "../skill-tiles";
import { SPIRE_COLOR } from "../spire-art";
import { weeklyModel, weeklyStart, weeklyTab } from "../spire/weekly/tab";
import { nextPrizeButton } from "../spire/prize/next";
import {
  SPIRE_PAIRS,
  SPIRE_RARE_IDS,
} from "../../../../packages/shared/src/spire-rares";
import { raidMasthead } from "./raid-masthead";
import spirePoster from "../art/spire/tower-portrait.webp";
import { RAID_PORTRAIT } from "../raid-splash-art";
import type { ItemPreview } from "../item-preview";
import { titleTag } from "../title-tag";
import { titleColorOf } from "../title-colors";
import {
  actionBar,
  actions,
  avatar,
  button,
  elementName,
  esc,
  price,
  segmented,
  tabs,
  tag,
} from "../ui/components";

import {
  SPIRE_TABS,
  SPIRE_CATALOGUE,
  gateWords,
  pastGate,
  spireStanding,
  spireModel,
  type SpireCatalogue,
  type SpireModel,
  type SpireData,
  type SpireView,
} from "./spire-model";
export {
  SPIRE_TABS,
  pastGate,
  spireStanding,
  spireStartState,
  spirePreview,
  spireZoneChoice,
  floorRoster,
} from "./spire-model";
export type { SpireTab, SpireData, SpireView } from "./spire-model";

/** A floor's name, in its zone (a boss floor is the zone's Ascendant). */
const floorName = (f: SpireFloor, zone: SpireZone) => spireFloorName(f, zone);
const lockIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>`;
const chip = (c: CharacterId, size = 26) =>
  avatar(fighterPortrait(c), { element: CHARACTERS[c].element, size });
/**
 * The Spire's tile: the last card of the boss list. With `opensAt`, the
 * level it waits for, it is locked in the bosses' way and says PLAY's words.
 */
export function spireCard(d: SpireData, opensAt?: number) {
  const { highest, checkpoint } = spireStanding(d);
  const shut =
    opensAt === undefined ? "" : t("hub.modes.blocked.level", { n: opensAt });
  const corner = shut
    ? `<span class="ui-tag is-lock">${lockIcon}${esc(t("raid.card.locked"))}</span>`
    : highest
      ? tag(t("spire.card.floor", { floor: highest }), "ok")
      : tag(t("spire.card.new"), "new");
  const line = pastGate(d)
    ? t("spire.card.line", { floor: highest, checkpoint })
    : t("spire.card.lineGate", gateWords());
  const label = shut
    ? `${t("spire.name")}, ${t("raid.card.state.locked", { door: shut })}`
    : t("spire.card.label", { floor: highest, checkpoint });
  const about = shut
    ? `<small class="rh-card-door">${esc(shut)}</small>`
    : `<small class="ui-note rh-card-line">${esc(line)}</small><span class="rh-card-foot"><span class="ui-note">${t("spire.card.foot")}</span></span>`;
  return `<button type="button" class="rh-card rh-spire-card${shut ? " is-locked" : ""}" style="--boss:${SPIRE_COLOR}" data-raid-spire${shut ? '="locked"' : ""} aria-label="${esc(label)}"><span class="rh-card-art spire-card-art"><img src="${spirePoster}" alt="" width="900" height="1350" decoding="async" /></span><span class="rh-card-top">${corner}<span class="rh-stars spire-floors" aria-hidden="true">${t("spire.card.floors", { n: SPIRE_BUILT_TOP })}</span></span><span class="rh-card-text"><b class="rh-card-name">${t("spire.name")}</b>${about}</span></button>`;
}

/** The Spire's own prize on a floor, beside its coins and title. */
const prizeTag = (name: string | undefined) =>
  name
    ? `<span class="ui-tag sp-title-tag">${menuIcon("wardrobe")}${esc(name)}</span>`
    : "";
/** What is ahead, side by side: the next floor, and the next prize. */
const ahead = (model: SpireModel) =>
  `<div class="sp-ahead${model.prize ? " has-prize" : ""}">${floorPreview(model)}${nextPrizeButton(model.prize, "sp-page")}</div>`;

/* ------------------------------------------------------------- tabs */

/**
 * Solo or Party, as the footer's switch says (it opens on the PLAY tab you
 * came from): who climbs and the rules that differ, true to the server
 * (spire-ui.ts briefings). Friends are invited from PLAY's Party tab or
 * the Lobby, not here (owner, 6 Dec 2026).
 */
function playHow(play: "solo" | "party", d: SpireData) {
  if (play === "solo")
    return `<section class="rh-how is-solo" data-raid-how="solo"><span class="ui-kicker">${t("spire.solo")}</span><b class="rh-how-title">${t("spire.how.solo.title")}</b><ul class="rh-how-rules"><li>${t("spire.brief.reviveFloor")}</li><li class="is-warning">${t("spire.confirm.ascendant")}</li><li>${t("spire.brief.defeatEnds")}</li></ul></section>`;
  const me = d.party.find((s) => s.me) ?? {
    id: "me",
    name: d.me.name,
    character: d.me.character,
    leader: true,
    me: true,
  };
  const list = [
    { ...me, character: d.me.character },
    ...d.party.filter((s) => !s.me),
  ].slice(0, SPIRE_SEATS);
  const seats = `<div class="rh-seats" role="group" aria-label="${t("spire.seats.label")}">${list
    .map(
      (s) =>
        `<div class="rh-seat${s.me ? " is-me" : ""}">${chip(s.character, 52)}<b>${esc(s.name)}</b><small class="ui-note">${t(s.me ? "spire.seats.you" : s.leader ? "spire.seats.leader" : "spire.seats.inParty")}</small></div>`,
    )
    .join("")}</div>`;
  return `<section class="rh-how is-party" data-raid-how="party"><span class="ui-kicker">${t("spire.start.withParty")}</span><b class="rh-how-title">${t("spire.how.party.title", { n: list.length, seats: SPIRE_SEATS })}</b>${seats}<ul class="rh-how-rules"><li>${t("raid.playHow.party.leader")}</li><li>${t("spire.brief.reviveAlly")}</li><li>${t("spire.how.party.elite")}</li></ul></section>`;
}
/**
 * A floor's large preview (item-preview.ts), opened by a tap on a floor of
 * the ascent: who you fight, the encounter, its zone and its first-clear
 * reward, whole (the page's own preview card is cut short on a phone).
 */
export function spireFloorPreview(
  view: SpireView,
  d: SpireData,
  catalogue: SpireCatalogue = SPIRE_CATALOGUE,
  /** A floor of the Floors tab; else the floor picked on the ascent. */
  floor?: number,
): ItemPreview {
  const model = spireModel(view, d, catalogue);
  const {
    floor: f,
    zone,
    state,
    kind,
    roster,
    description,
    title,
    prize,
    coins,
    claimed,
  } = (floor !== undefined &&
    model.floors.find((m) => m.floor.floor === floor)) ||
  model.selected;
  const art = f.boss
    ? `<img class="ip-boss" src="${RAID_PORTRAIT[f.boss]}" alt="" width="600" height="900" decoding="async">`
    : `<span class="ip-enemies" data-count="${Math.min(roster.length, 4)}">${roster
        .slice(0, 4)
        .map((c) => chip(c, 96))
        .join("")}</span>`;
  // The reward as you get it: the coins, and the title as it is worn.
  const reward = [
    coins ? price(coins) : "",
    title ? titleTag(title, titleColorOf(title), { wrap: true }) : "",
    prizeTag(prize),
  ]
    .filter(Boolean)
    .join("");
  const name = floorName(f, zone);
  return {
    art: { html: art },
    kicker: t("spire.preview.zoneKicker", {
      floor: f.floor,
      zone: spireZoneName(zone),
    }),
    name,
    kind,
    facts: [
      { label: t("spire.preview.encounter"), text: description },
      {
        label: t(f.boss ? "spire.preview.boss" : "spire.preview.echoes"),
        text: f.boss
          ? name
          : roster.map((c) => CHARACTERS[c].name).join(t("spire.listSep")),
      },
      {
        label: t("spire.preview.zone"),
        text: t("spire.preview.zoneLine", {
          zone: spireZoneName(zone),
          element: elementName(zone.element),
        }),
      },
      {
        label: t(
          claimed ? "spire.preview.rewardClaimed" : "spire.preview.reward",
        ),
        text: reward ? " " : "",
        html: reward
          ? `<span class="ip-reward-row">${reward}</span>`
          : undefined,
      },
    ],
    state:
      state.key === "done"
        ? { key: "owned", text: state.label }
        : state.key === "next"
          ? { key: "claimable", text: t("spire.state.nextToClimb") }
          : { key: "locked", text: state.label },
    accent: SPIRE_COLOR,
  };
}
function floorPreview(model: SpireModel) {
  const { next, selected } = model;
  const {
    floor: f,
    zone,
    state,
    roster,
    description,
    title,
    prize,
    coins,
    claimed,
  } = selected;
  const name = floorName(f, zone);
  const enemies =
    f.kind === "boss"
      ? esc(name)
      : roster
          .map(
            (c) =>
              `<span class="sp-enemy">${chip(c, 24)}<span>${esc(CHARACTERS[c].name)}</span></span>`,
          )
          .join("");
  return `<article class="sp-preview is-${state.key}" aria-label="${esc(t("spire.preview.label", { floor: f.floor }))}"><div class="sp-preview-heading"><div><small class="ui-kicker">${esc(t(selected === next ? "spire.preview.nextKicker" : "spire.preview.kicker", { floor: f.floor }))}</small><h3 class="ui-h">${esc(name)}</h3></div>${tag(selected.kind)}</div><p class="ui-note">${esc(spireZoneName(zone))} · ${esc(elementName(zone.element))} · ${esc(state.label)}</p><p class="ui-note sp-encounter-description${f.description ? " is-specific" : ""}">${esc(description)}</p><div class="sp-enemies">${enemies}</div><div class="sp-preview-reward"><small class="ui-note">${t(claimed ? "spire.preview.claimed" : "spire.preview.reward")}</small>${price(coins)}${title ? `<span class="ui-tag sp-preview-title">${esc(title)}</span>` : ""}${prizeTag(prize)}</div></article>`;
}
/**
 * The zone picker: the zone a climb starts in (zone 1 always, a later zone
 * once its checkpoint is earned). The preview and milestones below follow
 * it. Shown once more than one zone is released.
 *
 * Phones first: one row of equal, finger-sized chips (the zone's number and
 * its element's glyph; a lock while it is closed), all of them in view
 * without scrolling for up to seven zones, and the picked zone's name,
 * element, floors and Ascendant said once beside the row. Where the row
 * leaves no room beside it (phones), the milestones' heading says the
 * zone's name and element instead (its floors are the milestones): no
 * extra line, so the milestones stay in view.
 */
function zonePicker(model: SpireModel) {
  const { groups, climbZone } = model;
  if (groups.length < 2) return "";
  const range = (g: SpireModel["groups"][number]) => ({
    from: g.floors[0].floor.floor,
    top: g.floors[g.floors.length - 1].floor.floor,
  });
  const items = groups
    .map((g) => {
      const { zone: z, open } = g;
      const on = open && z.id === climbZone;
      const { from, top } = range(g);
      // Its boss floor cleared: the zone is conquered (a gold edge).
      const won = g.floors[g.floors.length - 1]?.state.key === "done";
      const words = {
        zone: z.id,
        name: spireZoneName(z),
        element: elementName(z.element),
        from,
        top,
        ascendant: spireAscendantName(z),
        previous: z.id - 1,
      };
      const label = t(
        !open
          ? "spire.zones.locked"
          : won
            ? "spire.zones.openConquered"
            : "spire.zones.open",
        words,
      );
      const title = t(
        won
          ? "spire.zones.titleConquered"
          : open
            ? "spire.zones.title"
            : "spire.zones.titleLocked",
        words,
      );
      const glyph = open ? elementIcon(z.element) : lockIcon;
      return `<button type="button" class="sp-zone${on ? " is-on" : ""}${open ? "" : " is-locked"}${won ? " is-conquered" : ""}" data-ui-spire-zone="${z.id}" aria-pressed="${on}"${open ? "" : " disabled"} aria-label="${esc(label)}" title="${esc(title)}" style="--zone:var(--el-${esc(z.element.toLowerCase())}, var(--boss))"><span class="sp-zone-num ui-num" aria-hidden="true">${z.id}</span><span class="sp-zone-glyph" aria-hidden="true">${glyph}</span></button>`;
    })
    .join("");
  const picked =
    groups.find((g) => g.open && g.zone.id === climbZone) ?? groups[0];
  const { from, top } = range(picked);
  const z = picked.zone;
  // The picked zone, said once (the chips' labels carry it for screen readers).
  const info = `<p class="sp-zone-info" aria-hidden="true" style="--zone:var(--el-${esc(z.element.toLowerCase())}, var(--boss))"><b><span class="sp-zone-info-num">${t("spire.zones.zone", { zone: z.id })}</span> ${esc(spireZoneName(z))}</b><small class="ui-note">${elementIcon(z.element)}${esc(t("spire.zones.info", { element: elementName(z.element), from, top, ascendant: spireAscendantName(z) }))}</small></p>`;
  return `<div class="sp-zones" data-zones="${groups.length}"><div class="sp-zone-picker" role="group" aria-label="${t("spire.zones.label")}">${items}</div>${info}</div>`;
}
// Small decorative UI glyphs; encounter types and state still come from the model.
const milestoneCrest = (kind: "boss" | "elite" | "checkpoint") => {
  const path = {
    boss: '<path d="m3 6 4 4 5-7 5 7 4-4-2 13H5Z"/><path d="M6 15h12"/>',
    elite: '<path d="m12 2 8 10-8 10-8-10Z"/><path d="M12 7v10M8 12h8"/>',
    checkpoint: '<path d="M6 22V3m0 1c5-4 7 4 13 0v10c-6 4-8-4-13 0"/>',
  }[kind];
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
};
function floorRoute(model: SpireModel) {
  const { activeGroup, selected, checkpoint, groups } = model;
  const cleared = activeGroup.floors.filter(
    (f) => f.state.key === "done",
  ).length;
  const zone = activeGroup.zone;
  return `<div class="sp-route-wrap"><div class="sp-route-heading"><b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 20h6v-6h6V8h6M4 7l4-4 4 4M8 3v9"/></svg>${t("spire.route.title")}${groups.length > 1 ? ` · ${t("spire.route.zone", { zone: zone.id })}<span class="sp-route-zone">· ${esc(spireZoneName(zone))} · ${esc(elementName(zone.element))}</span>` : ""}</b><small class="ui-note">${t("spire.route.cleared", { n: `<strong>${cleared}</strong>`, total: activeGroup.floors.length })}</small></div><div class="sp-route" role="group" aria-label="${t("spire.route.label")}">${activeGroup.floors
    .map(({ floor: f, state, kind }) => {
      const camp = f.floor === checkpoint;
      const crest =
        f.kind === "boss" || f.kind === "elite"
          ? milestoneCrest(f.kind)
          : camp
            ? milestoneCrest("checkpoint")
            : state.key === "done"
              ? menuIcon("check")
              : state.key === "locked" || state.key === "soon"
                ? lockIcon
                : "";
      const caption =
        f.kind === "boss"
          ? t("spire.kind.boss")
          : f.kind === "elite"
            ? t("spire.kind.elite")
            : camp
              ? t("spire.route.camp")
              : state.key === "next"
                ? t("spire.state.next")
                : "";
      const label = t(
        camp ? "spire.route.floorCheckpoint" : "spire.route.floor",
        {
          floor: f.floor,
          kind,
          state: state.label,
        },
      );
      return `<button type="button" class="sp-milestone is-${f.kind} is-${state.key}${camp ? " is-checkpoint" : ""}" data-spire-preview="${f.floor}" aria-pressed="${selected.floor.floor === f.floor}" aria-haspopup="dialog" aria-label="${esc(label)}"><span class="sp-route-link" aria-hidden="true"></span><span class="sp-node" aria-hidden="true"><span class="sp-node-number">${f.floor}</span>${crest ? `<span class="sp-node-crest">${crest}</span>` : ""}</span><small class="sp-node-caption" aria-hidden="true">${caption || "&nbsp;"}</small></button>`;
    })
    .join("")}</div></div>`;
}
function climbTab(model: SpireModel, d: SpireData) {
  const play = model.start.play;
  const { checkpoint, attempts, complete, total } = model;
  const steps = (
    [
      ["spire.how.waves", "spire.how.wavesText"],
      ["spire.how.blessing", "spire.how.blessingText"],
      ["spire.how.saved", "spire.how.savedText"],
      ["spire.how.zone", "spire.how.zoneText"],
      ["spire.how.checkpoint", "spire.how.checkpointText"],
    ] as const
  )
    .map(([lead, text]) => `<li><b>${t(lead)}</b> ${t(text)}</li>`)
    .join("");
  const how = `<details class="sp-guide"><summary>${t("spire.how.title")}</summary><ul class="sp-how">${steps}</ul></details>`;
  const note = t(
    attempts === 1 ? "spire.climb.note.one" : "spire.climb.note.other",
    { n: attempts, checkpoint },
  );
  // Every floor of the Spire cleared, its summit too: the whole Spire is yours.
  return `${complete ? `<p class="sp-conquered" role="status"><b>${t("spire.climb.yours")}</b> ${t("spire.climb.yoursText", { zones: model.groups.length, floors: total })}</p>` : ""}${zonePicker(model)}${floorRoute(model)}${ahead(model)}<p class="ui-note sp-start-note">${note}</p>${playHow(play, d)}${how}`;
}
function floorsTab(model: SpireModel) {
  return `<p class="ui-note">${t("spire.floors.note")}</p>${model.groups
    .map(({ zone, floors }) => {
      const rows = floors
        .map((m) => {
          const {
            floor: f,
            state,
            kind,
            roster,
            description,
            title,
            coins,
          } = m;
          const name = floorName(f, zone);
          const who =
            f.kind === "boss"
              ? `<small class="ui-note">${esc(name)} · ${esc(description)}</small>`
              : `<span class="rh-tricks">${roster.map((c) => chip(c, 24)).join("")}</span>`;
          const reward = `<span class="sp-reward">${price(coins)}${title ? `<span class="ui-tag sp-title-tag">${menuIcon("leaderboard")}${esc(title)}</span>` : ""}${prizeTag(m.prize)}</span>`;
          const mark =
            state.key === "done"
              ? `<span class="sp-check" role="img" aria-label="${t("spire.state.cleared")}">${menuIcon("check")}</span>`
              : state.key === "locked" || state.key === "soon"
                ? `<span class="sp-lock" aria-hidden="true">${lockIcon}</span>`
                : "";
          // The row is a button: a tap opens the floor's large preview
          // (item-preview.ts). Its text sits inside it, so nothing covers
          // the words; the list item only holds it.
          return `<li class="sp-floor-item"><button type="button" class="sp-floor is-${state.key}" data-spire-floor="${f.floor}" data-spire-floor-open="${f.floor}" aria-haspopup="dialog" aria-label="${esc(t("spire.floors.row", { floor: f.floor, name, state: state.label }))}"><span class="sp-floor-num ui-num">${f.floor}</span><span class="sp-floor-main"><span class="sp-floor-name"><b>${esc(name)}</b>${tag(kind, f.kind === "elite" ? "sale" : f.kind === "boss" ? "lock" : undefined)}</span>${who}<small class="ui-note sp-floor-state">${esc(state.label)}</small></span>${reward}${mark}</button></li>`;
        })
        .join("");
      const from = floors[0].floor.floor,
        top = floors[floors.length - 1].floor.floor;
      const zoneName = spireZoneName(zone);
      return `<section class="sp-floor-zone" data-spire-zone-floors="${zone.id}" aria-label="${esc(t("spire.floors.zoneLabel", { zone: zone.id, name: zoneName }))}"><h3 class="ui-h sp-zone-head">${esc(t("spire.floors.zoneHead", { zone: zone.id, name: zoneName, element: elementName(zone.element) }))} <small class="ui-note">${t("spire.floors.range", { from, top })}</small></h3><ol class="sp-floors" start="${from}" aria-label="${esc(t("spire.floors.listLabel", { zone: zone.id }))}">${rows}</ol></section>`;
    })
    .join("")}`;
}
/** A codex row: a blessing's picture, name, what it does and how it stacks. */
const codexRow = (picture: string, name: string, text: string, foot: string) =>
  `<span class="sp-blessing-icon">${picture}</span><span class="sp-blessing-text"><b>${esc(name)}</b><small class="ui-note">${esc(text)}</small><small class="sp-stacks">${esc(foot)}</small></span>`;
function blessingsTab() {
  const cards = SPIRE_COMMON_IDS.map((id) => {
    const b = SPIRE_BLESSINGS[id];
    // Its steps stay on one line ("10% → 17% → 22%").
    const values = b.values
      .map((v) => spireBlessingAmount(id, v))
      .join(" → ")
      .replaceAll(" ", "\u00a0");
    const stacks = t("spire.blessings.stacks", {
      tag: spireBlessingTag(id),
      n: b.values.length,
      values,
    });
    return `<div class="sp-blessing" data-spire-blessing-info="${id}">${codexRow(blessingTile(id), spireBlessingName(id), spireBlessingLine(id), stacks)}</div>`;
  }).join("");
  const rares = SPIRE_RARE_IDS.map(
    (id) =>
      `<div class="sp-blessing is-rare" data-spire-blessing-info="${id}">${codexRow(blessingTile(id), spireBlessingName(id), spireBlessingLine(id), spireBlessingTag(id))}</div>`,
  ).join("");
  const pairs = SPIRE_PAIRS.map(
    (p) =>
      `<div class="sp-blessing is-pair" data-spire-pair="${p.id}">${codexRow(`${blessingTile(p.common)}${blessingTile(p.rare)}`, spirePairName(p.id), spirePairText(p.id), `${spireBlessingName(p.common)} + ${spireBlessingName(p.rare)}`)}</div>`,
  ).join("");
  const part = (title: string, note: string, rows: string) =>
    `<h3 class="ui-h sp-zone-head">${esc(title)}</h3><p class="ui-note">${esc(note)}</p><div class="sp-blessings">${rows}</div>`;
  return `<p class="ui-note">${t("spire.blessings.note")}</p><div class="sp-blessings">${cards}</div>${part(t("spire.blessings.rares"), t("spire.blessings.raresNote"), rares)}${part(t("spire.blessings.combos"), t("spire.blessings.combosNote"), pairs)}`;
}
function stage(model: SpireModel) {
  const { highest, checkpoint, cleared, next, total, activeGroup } = model;
  const zone = activeGroup.zone;
  const trail = activeGroup.floors
    .map(
      ({ floor: f }) =>
        `<span class="${f.floor <= highest ? "is-done" : ""}${f.floor === next?.floor.floor ? " is-next" : ""}${f.floor === checkpoint ? " is-checkpoint" : ""}"></span>`,
    )
    .reverse()
    .join("");
  const floorsCleared = t("spire.stage.floorsCleared");
  const ascent = next
    ? t("spire.stage.next", { floor: next.floor.floor, checkpoint })
    : t("spire.stage.conquered", { checkpoint });
  return `<section class="ui-split-stage rh-stage sp-stage" style="--el:${SPIRE_COLOR}" aria-label="${t("spire.name")}"><span class="sp-poster"><img src="${spirePoster}" alt="" width="900" height="1350" decoding="async" /></span><div class="sp-ascent"><span class="sp-stat"><b class="ui-num">${cleared}<small> / ${total}</small></b><small>${floorsCleared}</small></span><progress max="${total}" value="${cleared}" aria-label="${floorsCleared}"></progress><small>${ascent}</small></div><div class="sp-tower-trail" aria-hidden="true">${trail}</div><div class="rh-stage-info"><span class="rh-row">${tag(t("spire.stage.zone", { zone: zone.id, element: elementName(zone.element) }))}</span><b class="rh-stage-name">${t("spire.name")}</b><small class="ui-note rh-stage-line">${t("spire.stage.line")}</small><p class="rh-win"><span class="ui-kicker">${t("spire.stage.roles")}</span><b>${(
    Object.keys(SPIRE_ROLES) as SpireRole[]
  )
    .map((r) => esc(spireRoleName(r)))
    .join(" · ")}</b></p></div></section>`;
}

/** The Spire's page in the Raid Hub. */
export function spireMarkup(
  view: SpireView,
  d: SpireData,
  catalogue: SpireCatalogue = SPIRE_CATALOGUE,
) {
  const model = spireModel(view, d, catalogue);
  const tab = view.spireTab ?? "climb";
  const s = model.start;
  const tabRow = tabs(
    SPIRE_TABS.map(([id, label]) => ({
      id,
      label: t(label),
      selected: tab === id,
    })),
    t("spire.name"),
    "spire-tab",
  );
  // The weekly challenge has its own floors, line and button.
  const weekly =
    tab === "weekly" ? weeklyStart(s.play, d.party.length) : undefined;
  const body = weekly
    ? weeklyTab(weeklyModel(view, d))
    : tab === "floors"
      ? floorsTab(model)
      : tab === "blessings"
        ? blessingsTab()
        : climbTab(model, d);
  const mode = segmented(
    [
      {
        id: "solo",
        label: t("spire.solo"),
        selected: s.play === "solo",
        attrs: s.soloLocked
          ? { disabled: true, title: t("spire.start.leaveParty") }
          : {},
      },
      {
        id: "party",
        label: t("spire.start.withParty"),
        selected: s.play === "party",
      },
    ],
    t("spire.start.how"),
    "raid-play",
  );
  const foot = actionBar(
    s.ok
      ? `${mode}<small class="ui-note rh-foot-note${s.gated && !weekly ? " is-gate" : ""}">${esc(weekly?.note ?? s.note)}</small>`
      : `<small class="ui-note rh-foot-note is-reason" role="status">${esc(s.reason)}</small>`,
    actions(
      button(
        weekly?.button ??
          (s.play === "solo"
            ? t("spire.start.climbFrom", { floor: s.from })
            : t("spire.start.party")),
        {
          kind: "primary",
          icon: "battle",
          disabled: !s.ok,
          attrs: { "data-raid-start": s.play },
        },
      ),
    ),
  );
  const loading =
    d.loading && !d.spire
      ? `<p class="ui-note" role="status">${t("spire.page.loading")}</p>`
      : "";
  const head = raidMasthead(
    { mode: "spire", hallSeen: view.hallSeen, leave: view.leave },
    { title: t("spire.name"), middle: tabRow },
  );
  return `<section class="ui-panel is-split rh-room sp-room" role="dialog" aria-label="${t("spire.name")}" data-raid-mode="spire" style="--boss:${SPIRE_COLOR};--rs:var(--mode-spire)">${head}${stage(model)}<div class="ui-split-main"><div class="ui-panel-body rh-body sp-body" data-raid-region="body" data-tab="${tab}">${loading}${body}<p class="ui-note rh-status" role="status">${esc(view.status)}</p></div>${foot}</div></section>`;
}
