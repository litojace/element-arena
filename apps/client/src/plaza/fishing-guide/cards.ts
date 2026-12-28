/**
 * What the fishing guide says, card by card: its picture, its words and what
 * is laid live over the picture. Every number is read from the pond's own
 * rules (PLAZA_FISHING), so the guide can't fall behind them. Shown by
 * guide-view.ts in both of the guide's places.
 */
import { PLAZA_FISHING } from "../../../../../packages/shared/src/plaza";
import { t } from "../../i18n";
import type { GuidePicture } from "./guide-pictures";

export type GuideCardId = "cast" | "bite" | "fight" | "day";
export interface GuideCard {
  id: GuideCardId;
  picture: GuidePicture;
  /** With its key words marked for their color (colored-words.ts). */
  title: string;
  text: string;
}

export const guideCards = (): readonly GuideCard[] => {
  const max = PLAZA_FISHING.perDay;
  return [
    {
      id: "cast",
      picture: "cast",
      title: t("plaza.fish.guide.cast.title"),
      text: t("plaza.fish.guide.cast.text", {
        cast: t("plaza.fish.btn.cast"),
      }),
    },
    {
      id: "bite",
      picture: "bite",
      title: t("plaza.fish.guide.bite.title"),
      text: t("plaza.fish.guide.bite.text", {
        seconds: PLAZA_FISHING.windowMs / 1000,
      }),
    },
    {
      id: "fight",
      picture: "fight",
      title: t("plaza.fish.guide.fight.title"),
      text: t("plaza.fish.guide.fight.text"),
    },
    {
      id: "day",
      picture: "catch",
      title: t("plaza.fish.guide.day.title", { max }),
      text: t("plaza.fish.guide.day.text", { max }),
    },
  ];
};
