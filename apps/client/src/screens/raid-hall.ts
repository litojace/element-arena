import { savesData } from "../net/save-data";
import type {
  RaidAttack,
  RaidBossId,
} from "../../../../packages/shared/src/raid";
import { askConfirm, openHubPanel, type HubPanel } from "../ui/hub-panel";
import {
  raidSoloConfirm,
  spireSoloConfirm,
  weeklySoloConfirm,
} from "./solo-start";
import type { SpireSetDifficulty } from "../../../../packages/shared/src/spire-floor-set";
import { weeklyModel } from "../spire/weekly/tab";
import { parse, patch } from "../ui/patch";
import { sayNo } from "../ui/say-no";
import { enter, markTabs, playTabSwitch, whenSettled } from "../ui/motion";
import {
  raidMarkup,
  raidPictures,
  raidRewardPreview,
  raidView,
  startState,
  type RaidData,
  type RaidFilter,
  type RaidTab,
  type RaidView,
} from "./raid-hall-view";
import "./raid-hall.css";
import { t as line } from "../i18n";
import "./spire.css";
import { spireModel, spireStartState, type SpireTab } from "./spire-model";
import { spireFloorPreview } from "./spire-view";
import { openNextPrize } from "../spire/prize/preview";
import { openItemPreview, type ItemPreviewHandle } from "../item-preview";
import { reducedMotion } from "../reduced-motion";
import { storyOutOfTheWay } from "../story/story-in-front";
import { raidBackTo, type RaidLeave } from "./raid-masthead";
import { RAID_BOSSES } from "../../../../packages/shared/src/raid";

/**
 * Raids' behaviour (UI remodel step 5). Markup comes from raid-hall-view.ts.
 * A screen of its own over the Lobby, as PLAY's mode screen is (owner, 10
 * Dec 2026; themes/poster/raid-screen.css): a full-screen layer with the
 * mode screen's backdrop, the page (a hub panel, openHubPanel) mounted in
 * it: the boss list, a boss's page with its art on the stage, the Spire's
 * page. Start raid goes through the game's
 * own room calls (hooks.start); solo asks first, with the boss's tips
 * (solo-start.ts). Friends are invited from PLAY's Party tab, not here.
 */
export interface RaidHooks {
  data(): RaidData;
  start(boss: RaidBossId, o: { solo?: boolean; returnTab: RaidTab }): void;
  /** Start a Spire climb (a raid room the party follows you into). */
  startSpire?(o: {
    solo?: boolean;
    returnTab: SpireTab;
    zone: number;
    /** The week's challenge at this difficulty, instead of a climb. */
    weekly?: SpireSetDifficulty;
  }): void;
  /** Friends (to invite from somewhere else), the Wardrobe (to wear rewards). */
  friends(): void;
  wardrobe(): void;
  /** To the story's stage that opens a locked boss. */
  story?(stage: string): void;
  /** The Spire's page is showing (the Lobby's Spire card is then seen). */
  onSpire?(): void;
  /** Back out of the screen: to PLAY's mode screen, or the Lobby. */
  onLeave?(to: RaidLeave): void;
  onClose?(): void;
}
export interface RaidScreen {
  refresh(): void;
  /** Show a boss's page (or the hall) on a tab. */
  show(boss?: RaidBossId, tab?: RaidTab): void;
  /** Show the Spire's page on a tab. */
  showSpire(tab?: SpireTab): void;
  close(): void;
  readonly isOpen: boolean;
  readonly view: RaidView;
}

const FOCUS_KEYS = [
  "data-raid-card",
  "data-raid-spire",
  "data-ui-spire-tab",
  "data-spire-preview",
  "data-ui-spire-zone",
  "data-ui-weekly-level",
  "data-ui-raid-filter",
  "data-ui-raid-tab",
  "data-ui-raid-play",
  "data-raid-attack",
  "data-raid-back",
  "data-raid-start",
  "data-raid-story",
];

/**
 * Download, ahead, every picture Raids shows (raidPictures: the hall's
 * first, about 1 MB, then a boss's page, a room and the trophies, about
 * 2.3 MB), so a tap anywhere in Raids opens on its pictures (owner, 5 Dec:
 * the game is light, load what a tap would wait for). The raid art is not
 * installed with the game (vite.config.ts precached): without this, a first
 * start (or one after the art changed) opened each picture blank on a slow
 * connection, and the service worker keeps each once fetched (sw.ts).
 * Bytes only: nothing is decoded or kept in memory here (the hall's cards
 * alone would hold about 25 MB decoded); each decodes as a screen shows it.
 * Low priority, after the story where that is waited for, the second wave
 * only once no battle is on, and not at all when the player asked to save
 * data.
 */
export async function warmRaidPictures() {
  if (savesData()) return;
  const download = (urls: string[]) =>
    Promise.allSettled(
      urls.map((url) =>
        fetch(url, { priority: "low" } as RequestInit).then((r) => r.blob()),
      ),
    );
  const { hall, more } = raidPictures();
  await storyOutOfTheWay();
  await download(hall);
  while (document.body.classList.contains("battle-active"))
    await new Promise((resolve) => setTimeout(resolve, 1000));
  await storyOutOfTheWay();
  await download(more);
}

export function openRaids(
  hooks: RaidHooks,
  o: {
    boss?: RaidBossId;
    tab?: RaidTab;
    spire?: SpireTab;
    /** Solo or Party to start with: the PLAY tab it was opened from. */
    play?: RaidView["play"];
    /** Back from a fight: already in place, no slide in. */
    instant?: boolean;
    /** Where leaving goes: PLAY, when the screen was opened from there. */
    leave?: RaidLeave;
  } = {},
): RaidScreen {
  const mode = o.spire ? "spire" : o.boss ? "boss" : "hall";
  const view = raidView(o.boss ?? "grumblecrag", {
    mode,
    tab: o.tab ?? "party",
    spireTab: o.spire,
    play: o.play ?? "solo",
    hallSeen: mode === "hall",
    leave: o.leave ?? "lobby",
  });
  let template: HTMLElement;
  let panel: HubPanel;
  let closed = false;
  let navigation: Animation[] = [];
  let hallScroll = 0;
  let shownSpireFloor: string | undefined;
  /** A reward's or a Spire floor's large preview, while it is open. */
  let rewardPreview: ItemPreviewHandle | undefined;
  const root = () => panel.root;
  const q = <T extends HTMLElement>(s: string) => root().querySelector<T>(s);

  const focusKey = () => {
    const el = document.activeElement;
    if (!el || !root().contains(el)) return "";
    const target = el.closest(FOCUS_KEYS.map((k) => `[${k}]`).join(","));
    if (!target) return "";
    const key = FOCUS_KEYS.find((k) => target.hasAttribute(k))!;
    return `[${key}="${CSS.escape(target.getAttribute(key)!)}"]`;
  };
  /**
   * `swap`: another page (hall ⇄ boss page, another boss), swapped whole
   * and glided in from `direction`. `"tab"`: another tab of the same page,
   * patched in (the head, the tab row and the boss's art stay as they are;
   * the hub panel plays the tab switch) with its list back at the top.
   */
  function render(swap: boolean | "tab" = false, direction = 1) {
    if (closed) return;
    const key = focusKey();
    const next = parse(raidMarkup(view, hooks.data()));
    const tab =
      swap === "tab" && next.dataset.raidMode === template.dataset.raidMode;
    if (tab) {
      // Scrolled down the last tab: the next one starts at the top. (Read
      // before the change, while the layout is still up to date.)
      const body = q<HTMLElement>("[data-raid-region=body]");
      const scrolled = !!body && body.scrollTop > 0;
      patch(root(), template, next);
      if (scrolled && body.isConnected) body.scrollTop = 0;
    } else if (swap || next.dataset.raidMode !== template.dataset.raidMode) {
      for (const animation of navigation) animation.cancel();
      navigation = [];
      // Hall ⇄ boss page or another boss: swap the insides whole.
      for (const a of Array.from(root().attributes))
        if (!["tabindex", "data-graphics"].includes(a.name))
          root().removeAttribute(a.name);
      for (const a of Array.from(next.attributes))
        root().setAttribute(a.name, a.value);
      root().replaceChildren(...Array.from(next.cloneNode(true).childNodes));
      q<HTMLElement>("[data-raid-region=body]")?.scrollTo({ top: 0 });
      // Apply navigation immediately; only its presentation glides. Back
      // travels in the opposite direction. Shared motion respects reduced
      // motion and Low graphics, with no delayed clicks or snapshot overlays.
      for (const child of Array.from(root().children)) {
        const animation = enter(
          child,
          {
            opacity: 0,
            transform: `translateX(${direction * 24}px)`,
          },
          { duration: 260 },
        );
        if (animation) navigation.push(animation);
      }
    } else patch(root(), template, next);
    template = next;
    paint();
    const selectedFloor = q<HTMLElement>('.sp-milestone[aria-pressed="true"]');
    const floor = selectedFloor?.dataset.spirePreview;
    if (selectedFloor && (swap || floor !== shownSpireFloor)) {
      // Scroll only this zone's milestone strip; never move the page or artwork.
      const route = selectedFloor.parentElement!;
      route.scrollLeft =
        selectedFloor.offsetLeft -
        route.offsetLeft -
        (route.clientWidth - selectedFloor.offsetWidth) / 2;
    }
    shownSpireFloor = floor;
    const active = document.activeElement as HTMLButtonElement | null;
    if (key && (!active?.matches(key) || active.disabled))
      (
        q<HTMLElement>(`${key}:not([disabled])`) ??
        q<HTMLElement>('[role="tab"][aria-selected="true"]') ??
        q<HTMLElement>(".ui-chip[aria-pressed=true]") ??
        root()
      ).focus({ preventScroll: true });
  }
  const openBoss = (boss: RaidBossId, tab: RaidTab = "party") => {
    if (view.mode === "hall")
      hallScroll = q<HTMLElement>(".rh-grid")?.scrollLeft ?? 0;
    view.mode = "boss";
    view.boss = boss;
    view.tab = tab;
    view.attack = null;
    view.status = "";
    render(true);
    q<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({
      preventScroll: true,
    });
  };
  const openSpire = (tab: SpireTab = "climb") => {
    if (view.mode === "hall")
      hallScroll = q<HTMLElement>(".rh-grid")?.scrollLeft ?? 0;
    view.mode = "spire";
    view.spireTab = tab;
    view.spireFloor = undefined;
    view.status = "";
    render(true);
    hooks.onSpire?.();
    q<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({
      preventScroll: true,
    });
  };
  const toHall = () => {
    const from = view.mode === "spire" ? "spire" : view.boss;
    view.mode = "hall";
    view.hallSeen = true;
    view.status = "";
    render(true, -1);
    q<HTMLElement>(".rh-grid")?.scrollTo({ left: hallScroll });
    // Back on the card you came from, scrolled into view.
    const card = q<HTMLElement>(
      from === "spire" ? "[data-raid-spire]" : `[data-raid-card="${from}"]`,
    );
    card?.scrollIntoView({ block: "nearest" });
    card?.focus({ preventScroll: true });
  };
  /** Start: solo asks once, with the tips (solo-start.ts); a party goes. */
  const start = async (solo: boolean) => {
    if (view.mode === "spire") {
      const s = spireStartState(view, hooks.data());
      if (!s.ok || !hooks.startSpire) return;
      const weekly =
        view.spireTab === "weekly"
          ? weeklyModel(view, hooks.data()).level
          : undefined;
      const tips = weekly
        ? weeklySoloConfirm(weekly)
        : spireSoloConfirm(s.from);
      if (solo && !(await askConfirm(tips))) return;
      if (closed) return;
      panel.close();
      hooks.startSpire({
        solo,
        returnTab: view.spireTab ?? "climb",
        zone: s.zone,
        weekly,
      });
      return;
    }
    const s = startState(view, hooks.data());
    if (!s.ok) return;
    if (solo && !(await askConfirm(raidSoloConfirm(view.boss)))) return;
    if (closed) return;
    panel.close();
    hooks.start(view.boss, { solo, returnTab: view.tab });
  };
  const onClick = (event: MouseEvent) => {
    const t = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!t || !root().contains(t) || t.disabled) return;
    const d = t.dataset;
    if (d.raidCard) openBoss(d.raidCard as RaidBossId);
    else if (d.raidSpire === "locked") sayNo(t);
    else if (d.raidSpire !== undefined) openSpire();
    else if (d.spirePreview) {
      // The page's preview follows the floor, and its large preview opens.
      view.spireFloor = Number(d.spirePreview);
      render();
      q<HTMLElement>(`[data-spire-preview="${view.spireFloor}"]`)?.focus({
        preventScroll: true,
      });
      rewardPreview = openItemPreview(spireFloorPreview(view, hooks.data()));
    } else if (d.spirePrize !== undefined) {
      const { prize } = spireModel(view, hooks.data());
      if (prize)
        rewardPreview = openNextPrize(prize, hooks.data().me.character);
    } else if (d.spireFloorOpen) {
      // A row of the Floors tab: that floor's large preview, the ascent's
      // pick unchanged.
      rewardPreview = openItemPreview(
        spireFloorPreview(
          view,
          hooks.data(),
          undefined,
          Number(d.spireFloorOpen),
        ),
      );
    } else if (d.uiSpireTab) {
      view.spireTab = d.uiSpireTab as SpireTab;
      // Only the tab's contents change: patched in; the hub panel glides
      // the tab's underline and the new contents (ui/motion.ts).
      render("tab");
      q<HTMLElement>(`[data-ui-spire-tab="${view.spireTab}"]`)?.focus({
        preventScroll: true,
      });
    } else if (d.uiSpireZone) {
      // The zone to climb (Climb tab): only an open one is enabled. The
      // preview and milestones follow it, from its next floor.
      view.spireZone = Number(d.uiSpireZone);
      view.spireFloor = undefined;
      render();
      q<HTMLElement>(`[data-ui-spire-zone="${view.spireZone}"]`)?.focus({
        preventScroll: true,
      });
    } else if (d.uiWeeklyLevel) {
      view.weeklyLevel = d.uiWeeklyLevel as SpireSetDifficulty;
      render();
    } else if (d.uiRaidFilter) {
      view.filter = d.uiRaidFilter as RaidFilter;
      render();
    } else if (d.raidFilter) {
      view.filter = d.raidFilter as RaidFilter;
      render();
    } else if (d.raidBack !== undefined) toHall();
    else if (d.raidLeave) leaveTo(d.raidLeave as RaidLeave);
    else if (d.uiRaidTab) {
      view.tab = d.uiRaidTab as RaidTab;
      view.status = "";
      render("tab");
      q<HTMLElement>(`[data-ui-raid-tab="${view.tab}"]`)?.focus({
        preventScroll: true,
      });
    } else if (d.uiRaidPlay) {
      view.play = d.uiRaidPlay as RaidView["play"];
      render();
    } else if (d.raidAttackGo) {
      // The Party tab's attack strip: to the Attacks tab, that attack picked.
      view.tab = "attacks";
      view.attack = d.raidAttackGo as RaidAttack;
      // Played like a tap on the Attacks tab.
      const marks = markTabs(root());
      render("tab");
      playTabSwitch(root(), marks);
      q<HTMLElement>(`[data-raid-attack="${view.attack}"]`)?.focus({
        preventScroll: true,
      });
    } else if (d.raidAttack) {
      view.attack = d.raidAttack as RaidAttack;
      render();
    } else if (d.raidStart) void start(d.raidStart === "solo");
    else if (d.raidStory && hooks.story) {
      panel.close();
      hooks.story(d.raidStory);
    } else if (d.raidFriends !== undefined) {
      panel.close();
      hooks.friends();
    } else if (d.raidWardrobe !== undefined) {
      panel.close();
      hooks.wardrobe();
    } else if (d.raidReward) {
      // A reward opens its large preview: the item playing, the whole rule.
      const preview = raidRewardPreview(view.boss, d.raidReward, hooks.data());
      if (!preview) return;
      if (preview.state?.key === "owned" && d.rewardKind !== "title")
        preview.action = {
          label: line("raid.rewards.wardrobe"),
          icon: "wardrobe",
          run: () => {
            rewardPreview?.close();
            panel.close();
            hooks.wardrobe();
          },
        };
      rewardPreview = openItemPreview(preview);
    }
  };
  // Arrows: across the boss cards (a grid), the filters, the tabs and the
  // attacks. Tabs follow focus; cards open with Enter or a click.
  const onKey = (event: KeyboardEvent) => {
    const t = event.target as HTMLElement;
    const step = (
      {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      } as Record<string, [number, number]>
    )[event.key];
    if (!step) return;
    const group = t.closest<HTMLElement>(
      ".ui-tabs, .ui-seg, .ui-chips, .rh-grid, .rh-attacks, .rh-strip, .sp-zone-picker",
    );
    if (!group || !root().contains(group)) return;
    const items = Array.from(
      group.querySelectorAll<HTMLElement>(":scope > button"),
    ).filter((b) => !(b as HTMLButtonElement).disabled);
    const i = items.indexOf(t.closest(":scope > button") ?? t);
    if (i < 0) return;
    let cols = items.length;
    if (group.classList.contains("rh-grid"))
      cols = getComputedStyle(group).gridTemplateColumns.split(" ").length;
    else if (
      group.classList.contains("rh-attacks") ||
      group.classList.contains("rh-strip")
    )
      cols = getComputedStyle(group).gridTemplateColumns.split(" ").length;
    else if (step[1]) return;
    const next = items[i + step[0] + step[1] * cols];
    if (!next) return;
    event.preventDefault();
    next.focus();
    next.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (next.matches('[role="tab"], [data-raid-attack]')) next.click();
  };

  /** Out of the screen (Back on the list, or on a page opened alone). */
  const leaveTo = (to: RaidLeave) => {
    if (closed) return;
    panel.close();
    hooks.onLeave?.(to);
  };
  /** Back, or Escape: one step, where the masthead's Back says. */
  const back = () => {
    const to = raidBackTo(view);
    if (to === "hall") toHall();
    else leaveTo(to);
  };

  // The screen: a layer over the whole game, as PLAY's mode screen.
  const layer = document.createElement("div");
  layer.className = "raid-screen";
  if (o.instant) layer.classList.add("is-instant");
  const host = document.createElement("div");
  host.className = "raid-screen-host";
  layer.append(host);
  document.body.append(layer);
  // The Lobby leaves the page (a match, a raid your party starts): the
  // screen goes with it, as it did when it lived inside the Lobby.
  const lobby = document.querySelector(".lobby-layer");
  const gone = lobby?.parentNode
    ? new MutationObserver(() => {
        if (!lobby.isConnected) panel.close();
      })
    : undefined;
  if (gone && lobby?.parentNode)
    gone.observe(lobby.parentNode, { childList: true });
  const removeLayer = () => {
    gone?.disconnect();
    // Leaving from this frame on: the Lobby under it moves again at once
    // (lobby-screen.ts watches data-ui-leaving), not once it is removed.
    layer.dataset.uiLeaving = "";
    if (reducedMotion()) return layer.remove();
    layer.classList.add("is-leaving");
    setTimeout(() => layer.remove(), 160);
  };

  /** The rays take the page's colour: the Raids', a boss's, the Spire's. */
  function paint() {
    layer.dataset.raidMode = view.mode;
    layer.style.setProperty(
      "--rs",
      view.mode === "boss"
        ? RAID_BOSSES[view.boss].color
        : view.mode === "spire"
          ? "var(--mode-spire)"
          : "var(--mode-raids)",
    );
  }
  paint();
  const html = raidMarkup(view, hooks.data());
  template = parse(html);
  panel = openHubPanel(html, {
    host,
    instant: o.instant,
    escape: back,
    onClose: () => {
      closed = true;
      for (const animation of navigation) animation.cancel();
      rewardPreview?.close();
      removeLayer();
      hooks.onClose?.();
    },
  });
  root().addEventListener("click", onClick);
  root().addEventListener("keydown", onKey);
  (o.boss
    ? q<HTMLElement>('[role="tab"][aria-selected="true"]')
    : q<HTMLElement>("[data-raid-card]")
  )?.focus({ preventScroll: true });
  let refreshing = false;
  return {
    // Fresh data that lands while the panel slides in waits for it to
    // settle (one redraw, not one per answer).
    refresh: () => {
      if (refreshing) return;
      refreshing = true;
      whenSettled(panel.root, () => {
        refreshing = false;
        render();
      });
    },
    show: (boss, tab) => {
      if (boss) openBoss(boss, tab ?? "party");
      else toHall();
    },
    showSpire: (tab) => openSpire(tab ?? "climb"),
    close: () => panel.close(),
    get isOpen() {
      return !closed;
    },
    get view() {
      return view;
    },
  };
}
