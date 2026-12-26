import { setMenuOpen, setSettingsOpen } from "./app-state";
import { setScrollLock } from "../scroll-lock";
import { setDialogContent } from "../dialog";
import { $ } from "./dom";

/*
 * The one dialog the screens open (docs/code-health-plan.md, step D6), moved
 * out of main.ts as it was.
 */

export function dialog(html: string) {
  setMenuOpen(true);
  // Pin the page before showModal moves focus, rather than after its mutation.
  setScrollLock(true);
  setDialogContent($<HTMLDialogElement>("dialog"), html);
  // Switching screens inside an open dialog (Settings → Controls) keeps it open.
  if (!$<HTMLDialogElement>("dialog").open)
    $<HTMLDialogElement>("dialog").showModal();
  $("close-dialog").onclick = () => {
    $<HTMLDialogElement>("dialog").close();
    setSettingsOpen(false);
    setMenuOpen(false);
  };
}
