/**
 * Pressing a briefing's ready button, and telling the room about a tap that
 * was kept while this device loaded (kept-ready.ts).
 */
import { pressGuard } from "../story/press-guard";
import { dropKeptReady, keepReady, keptTap, markKeptTold } from "./kept-ready";
import { sayReady } from "./say-ready";

/** The second tap of a quick double one doesn't take the first back. */
const counts = pressGuard();

/**
 * Each time a briefing is drawn: a kept tap is told to the room once nothing
 * holds the button any more. `held`: the arena still loads (or, in the
 * Reveal, its cards still turn over).
 */
export function tellKeptReady(held: boolean) {
  const mine = keptTap();
  if (!mine || mine.told || held) return;
  markKeptTold();
  void sayReady().then((taken) => {
    // Not taken: the button can be pressed again.
    if (!taken && keptTap() === mine) dropKeptReady();
  });
}

/** The ready button is pressed: told now, or kept (or taken back) while held. */
export function pressReady(held: boolean) {
  if (!held) {
    if (keptTap()) tellKeptReady(false);
    else void sayReady();
    return;
  }
  const kept = keptTap();
  if (kept?.told || !counts()) return;
  if (kept) dropKeptReady();
  else keepReady();
}
