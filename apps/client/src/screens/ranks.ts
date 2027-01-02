import { openHubPanel, type HubPanel } from "../ui/hub-panel";
import { parse, patch } from "../ui/patch";
import {
  cupFramePreview,
  rankTierPreview,
  type RanksData,
  type RanksScope,
} from "./ranks-view";
import type { CharacterId } from "@arena/shared";
import type { RankingPage, RankingView } from "./rankings/pages";
import {
  rankingsMarkup,
  rankingsView,
  type RankingsView,
} from "./rankings/shell";
import type { RanksSource } from "./rankings/store";
import "./ranks.css";
import { openItemPreview, type ItemPreviewHandle } from "../item-preview";

/**
 * The Ranks panel's behavior (UI remodel step 6, docs/rankings-2-0.md).
 * Markup comes from rankings/shell.ts. The list on the left picks the kind
 * of ranking, the masthead's switch what it shows (PvP: Road / Everyone /
 * Friends / Season / Cup; the others: Ranks / Friends); the season's
 * countdown is redrawn every 30 s on the server's clock.
 */
export interface RanksHooks {
  data(): RanksData;
  /** Load (or reload) a part; resolves once data() has it. */
  load(source: RanksSource): Promise<void>;
  friends(): void;
  /** Report another player's own picture (asks first). */
  reportPhoto?(photo: string, name: string): void;
  /** The PvP tab it opens on ("My ranks" otherwise). */
  scope?: RanksScope;
  onClose?(): void;
}
export interface RanksScreen {
  refresh(): void;
  close(): void;
  readonly isOpen: boolean;
  readonly view: RankingsView;
}

const TICK_MS = 30_000;

export function openRanks(hooks: RanksHooks): RanksScreen {
  const view = rankingsView();
  let template: HTMLElement;
  let panel: HubPanel;
  let closed = false;
  /** A tier's reward preview, while it is open. */
  let preview: ItemPreviewHandle | undefined;
  const root = () => panel.root;

  function render() {
    if (closed) return;
    const next = parse(rankingsMarkup(view, hooks.data()));
    patch(root(), template, next);
    template = next;
  }
  async function load(source: RanksSource) {
    await hooks.load(source);
    render();
  }
  /** A page just picked starts at its top, or with your own rank in sight. */
  function showStart() {
    const list = root().querySelector<HTMLElement>(
      "[data-rankings-list], [data-ranks-list], [data-ranks-road], [data-ranks-season], [data-ranks-cup]",
    );
    if (!list) return;
    const mine = list.querySelector<HTMLElement>(
      ".rnk-rank.is-now, .rk-tier.is-cur",
    );
    const room = list.getBoundingClientRect(),
      row = mine?.getBoundingClientRect();
    list.scrollTop = row
      ? list.scrollTop + row.top - room.top - (room.height - row.height) / 2
      : 0;
    root()
      .querySelector<HTMLElement>('.rnk-rail [aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }
  function pickPage(page: RankingPage) {
    if (view.page === page) return;
    view.page = page;
    view.view = "ladder";
    view.champion = null;
    render();
    showStart();
  }
  function pickView(next: RankingView, champion = view.champion) {
    if (view.view === next && view.champion === champion) return;
    view.view = next;
    view.champion = champion;
    render();
    showStart();
    // Friends move between matches: asked for again behind the copy shown.
    if (next === "friends") void load("rankings");
  }
  function pick(scope: RanksScope) {
    if (view.page === "pvp" && view.scope === scope) return;
    view.page = "pvp";
    view.scope = scope;
    render();
    showStart();
    // Shown at once on the copy it has (warmed at startup), and asked for
    // again behind it; redrawn only where the answer changed.
    if (scope === "friends") void load("friends");
    // The Weekend Cup's table: asked for each time it is picked.
    if (scope === "cup") void load("cup");
  }

  /** What the page shown couldn't load. */
  const retrySource = (): RanksSource =>
    view.page !== "pvp"
      ? "rankings"
      : view.scope === "friends" || view.scope === "cup"
        ? view.scope
        : "everyone";

  const onClick = (event: MouseEvent) => {
    const t = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!t || !root().contains(t) || t.disabled) return;
    const d = t.dataset;
    if (d.uiScope) pick(d.uiScope as RanksScope);
    else if (d.rankingPage) pickPage(d.rankingPage as RankingPage);
    else if (d.uiRankingView) pickView(d.uiRankingView as RankingView);
    else if (d.rankingChampion)
      pickView("friends", d.rankingChampion as CharacterId);
    else if (d.ranksRetry !== undefined) void load(retrySource());
    else if (d.ranksReportPhoto)
      hooks.reportPhoto?.(d.ranksReportPhoto, d.ranksReportName ?? "");
    else if (d.rankTier) {
      // A tier's reward in its large preview (item-preview.ts).
      const data = hooks.data();
      const p = rankTierPreview(
        Number(d.rankTier),
        data.board?.rating,
        data.me,
      );
      if (p) preview = openItemPreview(p);
    } else if (d.cupFrame !== undefined) {
      // The Weekend Cup frame, 1st place's prize, in its large preview.
      preview = openItemPreview(cupFramePreview(hooks.data().me));
    } else if (d.ranksFriends !== undefined) {
      panel.close();
      hooks.friends();
    }
  };
  // Left / right move along the masthead's views and pick.
  const onKey = (event: KeyboardEvent) => {
    const t = event.target as HTMLElement;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (!t.matches(".ui-seg > button")) return;
    const items = Array.from(
      t.parentElement!.querySelectorAll<HTMLButtonElement>(":scope > button"),
    );
    const next =
      items[
        items.indexOf(t as HTMLButtonElement) +
          (event.key === "ArrowRight" ? 1 : -1)
      ];
    if (!next) return;
    event.preventDefault();
    next.focus();
    next.click();
  };

  const html = rankingsMarkup(view, hooks.data());
  template = parse(html);
  const tick = setInterval(render, TICK_MS);
  panel = openHubPanel(html, {
    rail: "ranks",
    onClose: () => {
      closed = true;
      clearInterval(tick);
      preview?.close();
      hooks.onClose?.();
    },
  });
  root().addEventListener("click", onClick);
  root().addEventListener("keydown", onKey);
  if (hooks.scope) pick(hooks.scope);
  root()
    .querySelector<HTMLElement>('.rnk-rail > [aria-pressed="true"]')
    ?.focus({ preventScroll: true });
  return {
    refresh: render,
    close: () => panel.close(),
    get isOpen() {
      return !closed;
    },
    get view() {
      return view;
    },
  };
}
