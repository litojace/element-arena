import { avatarImage } from "../../apps/client/src/portraits";
import { esc } from "../../apps/client/src/ui/components";
import { menuIcon } from "../../apps/client/src/menu-icons";
import { badge } from "./badges";
import { LADDERS, rankAt } from "./ladders";
import { personRow, placesOf, rankName, tell } from "./parts";
import { FRIENDS_WEEK } from "./player";
import { tile, tiles, type DraftView } from "./view-a";
import { PAGES, UI } from "./words";

/** Direction B: a wall of every badge; a tap opens its board over it. */
export function wallDraft(v: DraftView) {
  // Your place among friends, said in the upper half only.
  const place = [3, 2, 1, null, 2, 1, 3, 2];
  return `<div class="rd-wall" data-list>${tiles(v.lang)
    .map((t, i) =>
      tile(
        t,
        v.lang,
        place[i]
          ? `<small class="rd-among">${menuIcon("friends")}#${place[i]}</small>`
          : "",
      ),
    )
    .join("")}</div>`;
}
/** A board of B: the first three stand on a podium, the rest in a list. */
export function podiumDraft(v: DraftView) {
  const { lang } = v,
    rows = FRIENDS_WEEK,
    places = placesOf(rows);
  const step = (i: number) => {
    const p = rows[i];
    return `<li class="is-${i + 1}${p.me ? " is-me" : ""}"><span class="rk-avatar rd-avatar">${avatarImage(p.avatar)}</span><b>${esc(p.name)}</b><span class="rd-block"><i class="rk-medal is-${places[i]}">${places[i]}</i><b class="ui-num">${p.n}</b></span></li>`;
  };
  const row = (i: number) => {
    const rank = rankAt("week", rows[i].n) ?? LADDERS.week[0];
    return personRow(rows[i], {
      lang,
      badge: badge("week", rank.tier),
      place: null,
      value: String(rows[i].n),
      sub: rankName(rank.name, lang),
    });
  };
  return `<div class="rd-b"><header class="rd-b-head"><button type="button" class="ui-btn rd-back">${menuIcon("back")}<span>${UI.back[lang]}</span></button><span class="rd-b-art">${badge("week", "rare")}</span><span class="rd-head-text"><b class="rd-name">${PAGES.week[lang]}</b><small>${esc(tell(UI.catch, lang, { n: 2, name: rows[1].name }))}</small></span></header><div class="rd-b-body"><ol class="rd-podium">${step(1)}${step(0)}${step(2)}</ol><ol class="rd-list" data-list>${row(3)}${row(4)}</ol></div></div>`;
}
