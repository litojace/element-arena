/**
 * The modeled courts' pictures (painted/) downloaded before a fight needs
 * them, so its loading screen is short even on a slow connection: a room's
 * own ground as soon as the room is known, the duel courts from the hub.
 * Bytes only: the service worker keeps them (sw.ts, arena-courts), nothing is
 * decoded. One at a time and last in the browser's queue, never during a
 * fight, and not at all for a player who asked to save data.
 */
import type { Snapshot } from "../../../../packages/shared/src/index";
import { savesData } from "../net/save-data";
import { modelsOf } from "./model-ids";
import { modeledNames, modeledUrl } from "./modeled-pictures";

/** How long the hub has been up first: what it shows itself comes before (ms). */
export const COURTS_AHEAD_MS = 6_000;
/** Between two looks at whether a fight is over (ms). */
const LOOK_AGAIN_MS = 1_000;

/** The model a picture belongs to: `sandstorm-canyon-floor` → `sandstorm-canyon`. */
const modelOf = (picture: string) => picture.replace(/-[a-z]+$/, "");
const picturesOf = (model: string) =>
  modeledNames().filter((name) => modelOf(name) === model);
/** Every modeled court the queue can deal. */
const duelModels = () =>
  [...new Set(modeledNames().map(modelOf))].filter(
    (id) => !/^(raid|spire)-/.test(id),
  );

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const fighting = () => document.body.classList.contains("battle-active");

/** Pictures that came: asked for once a visit. */
const came = new Set<string>();
/** What is being fetched for; a new wish ends the last one's downloads. */
let wish = "";

/** From the hub (no room), or from a room: its ground first. */
export async function courtsAhead(room?: Pick<Snapshot, "arena" | "raid">) {
  if (savesData()) return;
  const pictures = [...(room ? modelsOf(room) : []), ...duelModels()].flatMap(
    picturesOf,
  );
  const mine = pictures.join(" ") + (room ? " for a room" : "");
  if (mine === wish) return;
  wish = mine;
  if (!room) await pause(COURTS_AHEAD_MS);
  for (const name of pictures) {
    while (mine === wish && fighting()) await pause(LOOK_AGAIN_MS);
    if (mine !== wish) return;
    if (came.has(name)) continue;
    try {
      const response = await fetch(modeledUrl(name), { priority: "low" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      await response.blob();
      came.add(name);
    } catch (error) {
      // Offline or a new version: the fight's own loading asks again.
      return console.warn(`court-ahead: "${name}" didn't come`, error);
    }
  }
}
