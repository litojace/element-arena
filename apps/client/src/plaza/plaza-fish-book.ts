/**
 * The Plaza's Fish book: every fish of the pond (one not caught yet is a
 * shadow), sorted by rarity on its rail, and the titles fishing earns, each
 * with how far along you are and a button to wear it. What is caught and
 * earned comes with the player's progress from the server; this only shows
 * it. A third tab is the fishing guide (fishing-guide/), to look at again.
 * plaza-scene.ts opens and closes it (the Book button, B) and hands on
 * its keys. Styled in themes/poster/fish-book.css.
 */
import {
  PLAZA_FISH,
  PLAZA_FISH_PRIZE,
  PLAZA_FISH_RARITY,
  PLAZA_FISH_TITLE,
  PLAZA_FISH_TITLES,
  PLAZA_FISHING,
  plazaFishGoalProgress,
  type PlazaFish,
  type PlazaFishRarity,
  type PlazaFishTitle,
  type PlazaProgress,
} from "../../../../packages/shared/src/plaza";
import { t } from "../i18n";
import { button, esc, number, tabs } from "../ui/components";
import { keepTabIn } from "../ui/keep-tab";
import { setInner } from "../ui/patch";
import { titleTag } from "../title-tag";
import { titleTierChip } from "../tier-chip";
import { fishArt } from "./plaza-fish-art";
import { createGuideView, type GuideView } from "./fishing-guide/guide-view";
import { fishElement, fishGoal, fishName, fishRarity } from "./plaza-words";

const TABS = ["fish", "titles", "guide"] as const;
type Tab = (typeof TABS)[number];
type Filter = "all" | PlazaFishRarity;
const RARITIES = Object.keys(PLAZA_FISH_RARITY) as PlazaFishRarity[];

/** The Fish book's titles a player holds, by name. A server from before
 * them says only whether the first book's is held. */
export const fishTitlesHeld = (p: PlazaProgress | null): readonly string[] =>
  p?.fishTitles ?? (p?.fishTitle ? [PLAZA_FISH_TITLE.name] : []);

const caught = (p: PlazaProgress | null, f: PlazaFish) =>
  p?.fishBook?.[f.id] !== undefined;
const shownIn = (filter: Filter) =>
  PLAZA_FISH.filter((f) => filter === "all" || f.rarity === filter);

/** One fish: in full once caught, else its shadow, when it bites and what
 * its first catch pays. */
function fishCard(p: PlazaProgress | null, f: PlazaFish) {
  const known = caught(p, f),
    r = PLAZA_FISH_RARITY[f.rarity],
    n = p?.fishBook?.[f.id];
  const line = known
    ? n
      ? t("plaza.fish.caughtTimes", { n: number(n) })
      : t("plaza.fish.caught")
    : f.time === "night"
      ? t("plaza.fish.nightOnly")
      : f.time === "day"
        ? t("plaza.fish.dayOnly")
        : t("plaza.fish.notCaught");
  return `<li class="pz-fish${known ? "" : " unknown"}" data-fish="${f.id}" data-rarity="${f.rarity}" style="--rar:${r.color}">${fishArt(f, known)}<b>${known ? esc(fishName(f)) : "???"}</b><small><span class="rar">${fishRarity(f.rarity)}</span></small>${known ? `<small>${esc(fishElement(f))}</small>` : ""}<small>${line}</small>${known ? "" : `<small class="first">${t("plaza.fish.firstCoins", { coins: r.firstCoins })}</small>`}</li>`;
}

/** The day's Void Shards from fish, of the most a day pays; nothing from a
 * database from before them. */
function shardsToday(p: PlazaProgress | null) {
  if (p?.fishShards === undefined) return "";
  const max = PLAZA_FISH_PRIZE.perDay.shard;
  return `<i class="ui-shard" aria-hidden="true"></i><span>${t("plaza.fish.shardsToday", { n: Math.min(p.fishShards, max), max })}</span>`;
}

/** The rail: all the fish or one rarity's, each with its caught of all. */
function filterRail(p: PlazaProgress | null, chosen: Filter) {
  return (["all", ...RARITIES] as Filter[])
    .map((id) => {
      const list = shownIn(id);
      return `<button type="button" data-fb-filter="${id}" aria-pressed="${id === chosen}"${id === "all" ? "" : ` data-rarity="${id}"`}><span class="rar">${id === "all" ? t("plaza.fish.filterAll") : fishRarity(id)}</span><i>${list.filter((f) => caught(p, f)).length}/${list.length}</i></button>`;
    })
    .join("");
}

/** One title: its look and tier, what earns it, and how far along, or the
 * button that wears it. */
function titleRow(
  p: PlazaProgress | null,
  x: PlazaFishTitle,
  worn: string | null,
  canWear: boolean,
) {
  const held = fishTitlesHeld(p).includes(x.name),
    { n, max } = plazaFishGoalProgress(x.goal, p?.fishBook ?? {}, held),
    on = held && worn === x.name;
  const end = !held
    ? `<span class="n">${number(n)}/${number(max)}</span>`
    : canWear
      ? button(t(on ? "plaza.fish.worn" : "plaza.fish.wear"), {
          attrs: { "data-fb-wear": x.id, "aria-pressed": String(on) },
        })
      : "";
  return `<li class="pz-fishtitle${held ? " held" : ""}" data-title="${x.id}"><div class="what"><span class="name">${titleTag(x.name, x.color, { fit: true, still: !held })}${titleTierChip(x.name)}</span><small>${esc(fishGoal(x, max))}</small></div>${end}${held ? "" : `<span class="bar" aria-hidden="true"><i style="width:${((n / max) * 100).toFixed(1)}%"></i></span>`}</li>`;
}

export interface FishBookDeps {
  /** The dialog (plaza-markup.ts, #pz-fishbook). */
  root: HTMLElement;
  progress(): PlazaProgress | null;
  /** The title worn now, by name. */
  wornTitle?(): string | null;
  /** Wear a held title, by name; without it the book only lists them. */
  wearTitle?(name: string): Promise<void>;
  toast(message: string): void;
  /** Put away: the Plaza takes the keys back. */
  closed(): void;
}

export function createFishBook(deps: FishBookDeps) {
  const part = <T extends HTMLElement = HTMLElement>(sel: string): T => {
    const el = deps.root.querySelector<T>(sel);
    if (!el) throw new Error(`the Fish book has no ${sel} inside its markup`);
    return el;
  };
  const head = part(".pz-fishbook-tabs"),
    shards = part("#pz-fishbook-shards"),
    rail = part("#pz-fishbook-rail"),
    list = part("#pz-fishbook-list"),
    guideRoot = part("#pz-fishbook-guide");
  let tab: Tab = "fish",
    filter: Filter = "all",
    /** A title on its way to being worn: one ask at a time. */
    wearing = false,
    /** Built the first time its tab opens. */
    guide: GuideView | null = null;

  /** `fresh`: another tab or filter, so its list starts at the top. */
  function render(fresh = false) {
    if (deps.root.hidden) return;
    const p = deps.progress(),
      held = fishTitlesHeld(p);
    setInner(
      head,
      tabs(
        [
          {
            id: "fish",
            label: t("plaza.fish.tabFish"),
            selected: tab === "fish",
            count: `${PLAZA_FISH.filter((f) => caught(p, f)).length}/${PLAZA_FISH.length}`,
          },
          {
            id: "titles",
            label: t("players.tab.titles"),
            selected: tab === "titles",
            count: `${PLAZA_FISH_TITLES.filter((x) => held.includes(x.name)).length}/${PLAZA_FISH_TITLES.length}`,
          },
          {
            id: "guide",
            label: t("plaza.fish.guide.tab"),
            selected: tab === "guide",
          },
        ],
        t("plaza.fish.book"),
        "fishbook",
      ),
    );
    setInner(shards, shardsToday(p));
    deps.root.dataset.tab = tab;
    rail.hidden = tab !== "fish";
    list.hidden = tab === "guide";
    guideRoot.hidden = tab !== "guide";
    if (tab === "guide") {
      // Drawn once; new progress changes nothing in it.
      if (fresh) (guide ??= createGuideView(guideRoot)).open();
      return;
    }
    if (tab === "fish") setInner(rail, filterRail(p, filter));
    const worn = deps.wornTitle?.() ?? null;
    setInner(
      list,
      tab === "fish"
        ? shownIn(filter)
            .map((f) => fishCard(p, f))
            .join("") +
            `<li class="note">${t("plaza.fish.note", {
              n: Math.min(p?.fishToday ?? 0, PLAZA_FISHING.perDay),
              max: PLAZA_FISHING.perDay,
            })}</li>`
        : PLAZA_FISH_TITLES.map((x) =>
            titleRow(p, x, worn, !!deps.wearTitle),
          ).join(""),
      fresh,
    );
    if (fresh) list.scrollTop = 0;
  }
  function openTab(next: Tab, focus = false) {
    if (tab !== next) {
      if (tab === "guide") guide?.close();
      tab = next;
      render(true);
    }
    if (focus) part(`[data-ui-fishbook="${tab}"]`).focus();
  }
  async function wear(id: string) {
    const x = PLAZA_FISH_TITLES.find((x) => x.id === id);
    if (!x || wearing || !deps.wearTitle || deps.wornTitle?.() === x.name)
      return;
    wearing = true;
    try {
      await deps.wearTitle(x.name);
      deps.toast(t("players.titles.on"));
    } catch (error) {
      console.warn(`Fish book: couldn't wear the title "${x.name}"`, error);
      deps.toast(t("plaza.fish.wearFailed"));
    } finally {
      wearing = false;
      render();
    }
  }
  function show() {
    deps.root.hidden = false;
    render(true);
    part('[data-fb="close"]').focus();
  }
  function hide() {
    deps.root.hidden = true;
    guide?.close();
    // Its pictures go with it: a catch's card draws the same fish, and a
    // page shouldn't hold two copies of one gradient's id.
    setInner(list, "", true);
    deps.closed();
  }
  deps.root.addEventListener("click", (e) => {
    const on = (sel: string) =>
      (e.target as Element).closest<HTMLElement>(`[${sel}]`)?.getAttribute(sel);
    const toTab = on("data-ui-fishbook"),
      toFilter = on("data-fb-filter"),
      toWear = on("data-fb-wear");
    if (on("data-fb") === "close") hide();
    else if (toTab) openTab(toTab as Tab);
    else if (toFilter && toFilter !== filter) {
      filter = toFilter as Filter;
      render(true);
    } else if (toWear) void wear(toWear);
  });
  return {
    get open() {
      return !deps.root.hidden;
    },
    show,
    hide,
    /** The progress or the title worn changed: drawn again if it is open. */
    render: () => render(),
    /** A key while it is open: Escape closes it, Tab stays in it, the arrows
     * go between its tabs, and elsewhere in the guide between its cards. */
    key(e: KeyboardEvent) {
      const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (e.key === "Escape") hide();
      else if (e.key === "Tab") keepTabIn(deps.root, e);
      else if (by && document.activeElement?.matches("[data-ui-fishbook]"))
        openTab(
          TABS[(TABS.indexOf(tab) + by + TABS.length) % TABS.length],
          true,
        );
      else if (by && tab === "guide") guide?.turn(by);
    },
  };
}
