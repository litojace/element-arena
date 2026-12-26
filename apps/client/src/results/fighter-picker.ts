import { myId, setMenuOpen, setSelected, state } from "../app/app-state";
import { fighterPickerMarkup } from "../fighter-picker";
import { type CharacterId } from "../../../../packages/shared/src/index";
import { t } from "../i18n";
import { rememberHomeFighter } from "../home-screen";
import { dialog } from "../app/dialog";
import { $ } from "../app/dom";
import { request } from "../net/request";
import { toast } from "../app/toast";

/*
 * The result screen's Change fighter (docs/code-health-plan.md, step D6),
 * moved out of main.ts as it was.
 */

/** Result screen → Change fighter: a pick is the rematch, with that fighter. */
export function showFighterPicker() {
  const me = state?.players.find((p) => p.id === myId);
  if (!me) return;
  dialog(fighterPickerMarkup(me.character));
  for (const b of Array.from(
    document.querySelectorAll<HTMLButtonElement>("#dialog [data-fp-pick]"),
  ))
    b.onclick = async () => {
      const id = b.dataset.fpPick as CharacterId;
      $<HTMLDialogElement>("dialog").close();
      setMenuOpen(false);
      const reply = await request("rematch", { character: id });
      if (!reply.ok)
        return toast(reply.error ?? t("hub.toast.tryAgain"), "error");
      // It is your fighter from now on, in the Lobby too.
      setSelected(id);
      rememberHomeFighter(id);
    };
}
