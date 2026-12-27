/**
 * The two small signs in the world, each shown once: a line your fighter
 * says in the Lobby, and one on the results of a match.
 */
import { speakDemo, say } from "./words";
import * as quips from "../../apps/client/src/i18n/areas/quips/en";

/** From now on whatever your fighter says when tapped is the strange note. */
export function hearsTheNote() {
  speakDemo();
  const line = say("demo.quip");
  const keys = Object.values(quips).flatMap((words) =>
    Object.keys(words as object),
  );
  speakDemo(Object.fromEntries(keys.map((key) => [key, line])));
}

/** The line under what a match paid, in the results' own note. */
export function resultsLine() {
  const paid = document.querySelector<HTMLElement>(".rx .rx-paid")!;
  paid.querySelector(".rx-note")?.remove();
  const [story, ...rest] = say("demo.results").split(":");
  const note = document.createElement("div");
  note.className = "rx-note si-results";
  note.innerHTML = `<p><b style="color:var(--mode-story)"></b><span></span></p>`;
  note.querySelector("b")!.textContent = `${story}:`;
  note.querySelector("span")!.textContent = rest.join(":");
  paid.append(note);
}
