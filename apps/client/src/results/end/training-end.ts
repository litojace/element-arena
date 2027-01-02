/** The end of the training match: a new player's first win, and its coins. */
import type { Snapshot } from "@arena/shared";
import { t } from "../../i18n";
import { seatTeam } from "../../room/pick-room-data";
import { sideCast } from "./cast";
import { meIn } from "./party";
import { coinsProgress } from "./progress";
import type { EndView } from "./view";

export function trainingEnd(s: Snapshot, myId: string): EndView {
  const lesson = s.training;
  if (!lesson) throw new Error(`trainingEnd: room ${s.code} is no training`);
  const me = meIn(s, myId, "trainingEnd"),
    // Not known until the account has saved it; a replay pays nothing.
    saving = !lesson.replay && lesson.coins === undefined,
    again = { id: "training-again", label: t("training.end.again") };
  return {
    mood: "win",
    mode: { token: "bots", word: t("training.loading"), place: "" },
    title: t("training.end.title"),
    line: t("training.end.line"),
    cast: sideCast(s, seatTeam(s, me), me.id, "win"),
    moments: [],
    rewards: lesson.coins
      ? [coinsProgress(lesson.coins, t("training.end.coins"))]
      : [],
    status: saving
      ? { tone: "busy", text: t("story.result.saving") }
      : undefined,
    main: lesson.replay
      ? { id: "training-leave", icon: "enter", label: t("training.end.lobby") }
      : { id: "training-pick", icon: "enter", label: t("training.end.pick") },
    second: again,
    details: { facts: [], progress: [], lines: [], buttons: [] },
  };
}
