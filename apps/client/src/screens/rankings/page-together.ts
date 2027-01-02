import type { Rankings } from "../../../../../packages/shared/src/rankings/api";
import type { LadderId } from "../../../../../packages/shared/src/rankings/ladders";
import { esc } from "../../ui/components";
import { t } from "../../i18n";
import { RANKING_NAME } from "./pages";
import { ladderRoad, scrolls } from "./parts";
import { countText } from "./words";

const part = (id: LadderId, title: string, count: number, note = "") =>
  `<section><h3><span>${esc(title)}</span><b class="ui-num">${esc(countText(id, count))}</b></h3>${note ? `<p>${esc(note)}</p>` : ""}${ladderRoad(id, count)}</section>`;

/** Together: days won with a friend, and the people who honored you. */
export const togetherPage = (me: Rankings["me"]) =>
  scrolls(
    "div",
    "rnk-together",
    part("together", t("rankings.together.days"), me.together) +
      part(
        "kindness",
        t(RANKING_NAME.kindness),
        me.kindness,
        t("rankings.kindness.note"),
      ),
  );
