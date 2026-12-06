/**
 * The pick room's stylesheet (themes/poster/pick-room.css), loaded on
 * demand rather than with the rest of Poster (theme.css): 35 KB of the
 * startup script, which has a budget (scripts/verify-pwa.mjs), for a screen
 * a player sees only before a PvP match. It loads at idle with the battle
 * renderer's warm-up (main.ts warmPhaser) and again on the way into a room,
 * so it is there before the room is drawn; renderPickRoom waits for it.
 *
 * It goes right after Poster's own sheet, where theme.css imported it, so
 * its rules weigh what they weighed there (the few of vietnamese.css's that
 * came after it are at its end).
 */
let ready = false;
let loading: Promise<void> | undefined;

/** The sheet is on the page. */
export const pickRoomSheetReady = () => ready;

/** Put the sheet on the page (once; a failed load can be asked again). */
export function loadPickRoomSheet(): Promise<void> {
  if (ready) return Promise.resolve();
  loading ??= import("./themes/poster/pick-room.css?inline")
    .then(({ default: css }) => {
      if (ready || typeof document === "undefined") return;
      const sheet = document.createElement("style");
      sheet.id = "ui-pick-room-css";
      sheet.textContent = css;
      const theme = document.getElementById("ui-theme-css");
      if (theme) theme.after(sheet);
      else document.head.append(sheet);
      ready = true;
    })
    .catch((error: unknown) => {
      loading = undefined;
      throw error;
    });
  return loading;
}
